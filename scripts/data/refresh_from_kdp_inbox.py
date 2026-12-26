"""Prepare a WhatsApp bundle and refresh the library from a dropped Lifetime Orders file."""

import argparse
import base64
from calendar import monthrange
from datetime import date, datetime
from hashlib import sha256
from io import BytesIO
import json
import logging
import os
from pathlib import Path
import re
import shutil
import subprocess
from tempfile import TemporaryDirectory
import time
from zipfile import BadZipFile, ZipFile

import boto3
from botocore.exceptions import ClientError
import pandas as pd
import requests

# This local job supplies its own catalog path and never needs to mount production data.
os.environ.setdefault("USE_S3_DATA", "true")
from scripts.data.author_payment_image import write_payment_image
from scripts.data.export_royalty_report import report_orders
from src.config import EXCHANGE_RATES_HARDCODED, ROYALTY_EXCLUDED_TRANSLATORS
from src.utils.exchange_rates import get_exchange_rates

ROOT = Path(__file__).resolve().parents[2]
CATALOG = "Resulam_books_database_Amazon_base_de_donnee_livres.csv"
SITE = "https://africanlanguagelibrary.tchamna.com"
REPO = "tchamna/resulam_royalties"
BUCKET = "resulam-royalties"
MEDIA_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
MONTHS = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split()
REQUIRED_SHEETS = {"Combined Sales", "eBook Royalty", "Paperback Royalty", "Hardcover Royalty", "Orders Processed"}
EXTERNAL_EXCLUSIONS = ROYALTY_EXCLUDED_TRANSLATORS | {"Shck Tchamna", "Resulam"}
LOGGER = logging.getLogger(__name__)


def cutoff_for(path):
    match = re.search(r"(?<!\d)\d{4}-\d{2}-\d{2}(?!\d)", path.stem)
    return date.fromisoformat(match[0]) if match else datetime.fromtimestamp(path.stat().st_mtime).date()


def workbook_years(contents, cutoff=None):
    try:
        with pd.ExcelFile(BytesIO(contents), engine="openpyxl") as book:
            if missing := REQUIRED_SHEETS.difference(book.sheet_names):
                raise ValueError(f"Missing KDP Orders sheets: {', '.join(sorted(missing))}")
            dates = pd.to_datetime(book.parse("Combined Sales", usecols=["Royalty Date"])["Royalty Date"],
                                   errors="raise").dropna()
    except BadZipFile as error:
        raise ValueError("The input is not a complete XLSX workbook") from error
    years = set(dates.dt.year)
    if not years:
        raise ValueError("The KDP workbook has no combined sales")
    if cutoff:
        if cutoff > date.today() or dates.max().date().replace(day=1) > cutoff:
            raise ValueError("The filename or file date does not match the report period")
        if min(years) != 2015 or years != set(range(2015, cutoff.year + 1)):
            raise ValueError("Use the Resulam Lifetime Orders export with sales in the report year")
    return years


def save_json(path, value):
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temp.replace(path)


def period_label(cutoff):
    return f"Du 1er janvier au {cutoff.day} {MONTHS[cutoff.month - 1]} {cutoff.year}"


def whatsapp_message(report, cutoff):
    trend = ""
    month = report["comparison_through_month"]
    previous = (report["year_units_matched_period"] or {}).get(cutoff.year - 1)
    latest = (report["year_units_matched_period"] or {}).get(cutoff.year)
    if month and previous and latest is not None:
        change = (latest / previous - 1) * 100
        rate = f"{abs(change):.1f}".replace(".", ",")
        wording = f"un recul de {rate} %" if change < 0 else f"une hausse de {rate} %" if change > 0 else "un niveau stable"
        window = "En janvier" if month == 1 else f"De janvier à {MONTHS[month - 1]}"
        trend = (
            f"\n{window} {cutoff.year}, {latest} exemplaires nets ont été vendus, contre {previous} "
            f"sur la même période en {cutoff.year - 1}, soit {wording}.\n"
        )
    greeting = ""
    if cutoff.month in (1, 12):
        greeting = f" Bonne année {cutoff.year + int(cutoff.month == 12)} à toutes et à tous !"
    return (
        "Bonjour à toutes et à tous,\n\n"
        f"Je vous partage le bilan des ventes de livres Resulam sur Amazon KDP "
        f"jusqu’au {cutoff.day} {MONTHS[cutoff.month - 1]} {cutoff.year}. "
        "L’image récapitule les ventes nettes et les redevances de chaque auteur. "
        "La présentation détaille aussi les ventes de chacun de vos livres.\n"
        f"{trend}\nMerci pour votre travail et votre engagement en faveur de nos langues.{greeting}\n\n"
        "Shck Tchamna\nResulam\n"
    )


def stage_bundle(args, cutoff, raw, catalog, directory):
    directory.mkdir(exist_ok=True)
    bundle = directory / "bundle"
    bundle.mkdir(exist_ok=True)
    inputs = directory / "KDP-Orders.xlsx"
    inputs.write_bytes(raw)
    book_path = directory / "catalog.csv"
    book_path.write_bytes(catalog)
    rates_path = directory / "exchange-rates.json"
    if not rates_path.exists():
        if args.rates:
            shutil.copyfile(args.rates, rates_path)
        else:
            save_json(rates_path, get_exchange_rates(use_live=True, hardcoded_fallback=EXCHANGE_RATES_HARDCODED))
    _, _, report = report_orders(argparse.Namespace(
        orders=inputs, books=book_path, rates=rates_path, through=cutoff, history=None,
    ))
    if ROYALTY_EXCLUDED_TRANSLATORS.intersection(row["author"] for row in report["authors"]):
        raise ValueError("A confirmed translator is still present in the royalty allocation")
    report["authors"] = [row for row in report["authors"] if row["author"] not in EXTERNAL_EXCLUSIONS]
    report["author_title_sales"] = [
        row for row in report["author_title_sales"] if row["author"] not in EXTERNAL_EXCLUSIONS
    ]
    if {row["author"]: row["net_units"] for row in report["authors"]} != {
        row["author"]: sum(book["net_units"] for book in row["titles"]) for row in report["author_title_sales"]
    }:
        raise ValueError("Author and title counts do not reconcile")
    external_data = directory / "report-data.json"
    save_json(external_data, report)
    prefix = f"Resulam-KDP-{cutoff}"
    pptx = directory / f"{prefix}-Externe.pptx"
    image = bundle / f"{prefix}-Paiements-Auteurs.png"
    write_payment_image(report["authors"], period_label(cutoff), image, args.font_dir)
    subprocess.run([str(args.node), str(ROOT / "scripts/data/build_royalty_deck.mjs"),
                    str(external_data), str(pptx), "--external"], check=True, timeout=240,
                   env={**os.environ, "RESULAM_ARTIFACT_TOOL": str(args.artifact_tool)})
    with ZipFile(pptx) as archive:
        if archive.testzip() or not any(name.startswith("ppt/slides/slide") for name in archive.namelist()):
            raise ValueError("The external PowerPoint did not validate")
        text = b" ".join(archive.read(name) for name in archive.namelist() if name.endswith(".xml")).decode().casefold()
        if any(name.casefold() in text for name in EXTERNAL_EXCLUSIONS - {"Resulam"}):
            raise ValueError("An excluded person appears in the external PowerPoint")
    shutil.copyfile(pptx, bundle / pptx.name)
    (bundle / "Message-WhatsApp.txt").write_text(whatsapp_message(report, cutoff), encoding="utf-8")
    rows = report["sales_by_book_month"]
    if sum(row["net_units"] for row in rows) != sum(report["year_units"].values()):
        raise ValueError("Historical sales totals by title do not reconcile")
    graph_data = json.dumps({"through": report["through"], "rows": rows}, ensure_ascii=False).replace("<", "\\u003c")
    template = (ROOT / "scripts/data/kdp_sales_explorer.html").read_text(encoding="utf-8")
    (bundle / f"{prefix}-Historique-Ventes.html").write_text(
        template.replace("__RESULAM_DATA__", graph_data), encoding="utf-8",
    )
    return bundle


def head(s3, key):
    try:
        return s3.head_object(Bucket=BUCKET, Key=key)
    except ClientError as error:
        if error.response["Error"]["Code"] not in {"404", "NotFound", "NoSuchKey"}:
            raise
        return None


def book_key(year):
    return f"KDP_OrdersResulamBookSales2015_{year}RoyaltiesReportsHistory.xlsx"


def read_object(s3, key, **kwargs):
    with s3.get_object(Bucket=BUCKET, Key=key, **kwargs)["Body"] as stream:
        return stream.read()


def publish_book(s3, state_dir, cutoff, raw, digest, years, source_mtime):
    key = book_key(cutoff.year)
    if cutoff.year < date.today().year and head(s3, book_key(date.today().year)):
        raise ValueError("The site already has a newer reporting year")
    current = head(s3, key)
    previous_key = key if current else book_key(cutoff.year - 1)
    previous = current or head(s3, previous_key)
    if previous:
        records = previous.get("Metadata", {})
        if records.get("kdp-through", "") > cutoff.isoformat():
            raise ValueError("The site already has a newer KDP cutoff")
        if (records.get("kdp-through") == cutoff.isoformat()
                and int(records.get("source-mtime-ns", "0")) > source_mtime):
            raise ValueError("The site already has a newer export for the same cutoff")
        preceding = read_object(s3, previous_key, IfMatch=previous["ETag"])
        if not workbook_years(preceding).issubset(years):
            raise ValueError("The new workbook omits years already present on the site")
        if current and sha256(preceding).hexdigest() == digest:
            return
        if current:
            prior_hash = sha256(preceding).hexdigest()
            backup = state_dir / "backups" / f"{key.removesuffix('.xlsx')}-{prior_hash}.xlsx"
            backup.parent.mkdir(exist_ok=True)
            if not backup.exists():
                backup.write_bytes(preceding)
            if sha256(backup.read_bytes()).hexdigest() != prior_hash:
                raise OSError("The private rollback copy failed verification")
    checksum = base64.b64encode(bytes.fromhex(digest)).decode()
    condition = {"IfMatch": current["ETag"]} if current else {"IfNoneMatch": "*"}
    metadata = {"kdp-through": cutoff.isoformat(), "sha256": digest, "source-mtime-ns": str(source_mtime)}
    s3.put_object(Bucket=BUCKET, Key=key, Body=raw, ContentType=MEDIA_TYPE,
                  ServerSideEncryption="AES256", ChecksumSHA256=checksum,
                  Metadata=metadata, **condition)
    stored = s3.head_object(Bucket=BUCKET, Key=key, ChecksumMode="ENABLED")
    if stored.get("ChecksumSHA256") != checksum:
        raise OSError("The S3 workbook checksum did not verify")


def live_digest():
    try:
        response = requests.get(f"{SITE}/api/sales-data-status", timeout=15)
        response.raise_for_status()
        return response.json().get("workbook_sha256")
    except (requests.RequestException, ValueError):
        return None


def refresh_if_needed(directory, digest):
    if live_digest() == digest:
        return True
    dispatch = directory / "deployment.json"
    last = json.loads(dispatch.read_text(encoding="utf-8"))["at"] if dispatch.exists() else 0
    if time.time() - last < 15 * 60:
        return False
    command = ["gh", "run", "list", "--repo", REPO, "--workflow", "deploy.yml",
               "--limit", "8", "--json", "status"]
    runs = json.loads(subprocess.check_output(command, text=True, timeout=45))
    if any(run["status"] != "completed" for run in runs):
        return False
    subprocess.run(["gh", "workflow", "run", "deploy.yml", "--repo", REPO, "--ref", "main",
                    "--field", "environment=production"], check=True, timeout=45)
    save_json(dispatch, {"at": time.time()})
    LOGGER.info("Requested library refresh for workbook %s", digest[:12])
    return False


def release_bundle(bundle, reports, cutoff, digest):
    reports.mkdir(parents=True, exist_ok=True)
    target = reports / f"{cutoff}"
    if target.exists():
        if all((target / entry.name).is_file() and (target / entry.name).read_bytes() == entry.read_bytes()
               for entry in bundle.iterdir()):
            return target
        target = reports / f"{cutoff}-{digest[:8]}"
        if target.exists():
            if all((target / entry.name).is_file() and (target / entry.name).read_bytes() == entry.read_bytes()
                   for entry in bundle.iterdir()):
                return target
            raise FileExistsError(f"Report folder was already edited: {target}")
    with TemporaryDirectory(dir=reports, prefix=".staging-") as temporary:
        staging = Path(temporary) / "bundle"
        shutil.copytree(bundle, staging)
        staging.rename(target)
    return target


def run(args):
    args.state.mkdir(parents=True, exist_ok=True)
    logging.basicConfig(filename=args.state / "refresh.log", level=logging.INFO, encoding="utf-8",
                        format="%(asctime)s %(levelname)s %(message)s")
    paths = [args.preview] if args.preview else [
        path for path in args.inbox.glob("*.xlsx")
        if not path.name.startswith("~$") and time.time() - path.stat().st_mtime >= 60
    ]
    for path in sorted(paths, key=lambda source: (cutoff_for(source), source.stat().st_mtime), reverse=True):
        before = path.stat()
        raw = path.read_bytes()
        after = path.stat()
        if (before.st_size, before.st_mtime_ns) != (after.st_size, after.st_mtime_ns):
            continue
        digest = sha256(raw).hexdigest()
        directory = args.state / digest
        prepared = directory / "prepared.json"
        marker = directory / "result.json"
        if marker.exists() and not args.preview:
            continue
        cutoff = cutoff_for(path)
        try:
            years = workbook_years(raw, cutoff)
            s3 = boto3.client("s3", region_name="us-east-1") if not args.preview else None
            if prepared.exists() and not args.preview:
                cutoff = date.fromisoformat(json.loads(prepared.read_text(encoding="utf-8"))["through"])
                bundle = directory / "bundle"
            else:
                catalog = args.catalog.read_bytes() if args.catalog else read_object(s3, CATALOG)
                bundle = stage_bundle(args, cutoff, raw, catalog, directory)
                save_json(prepared, {"through": cutoff.isoformat()})
            if not args.preview:
                publish_book(s3, args.state, cutoff, raw, digest, years, after.st_mtime_ns)
                if not refresh_if_needed(directory, digest):
                    return
            target = release_bundle(bundle, args.reports, cutoff, digest)
            save_json(marker, {"bundle": str(target), "sha256": digest, "preview": bool(args.preview),
                               "whatsapp_group": args.whatsapp_group})
            LOGGER.info("Ready for review and sending to %s: %s", args.whatsapp_group, target)
            print(f"Bundle ready: {target}")
            return
        except (BadZipFile, ValueError) as error:
            if args.preview:
                raise
            directory.mkdir(exist_ok=True)
            save_json(marker, {"rejected": str(error), "through": cutoff.isoformat()})
            LOGGER.warning("Rejected workbook %s: %s", digest[:12], error)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for field in ("inbox", "reports", "state", "node", "artifact-tool", "font-dir"):
        parser.add_argument(f"--{field}", type=Path, required=True)
    for field in ("preview", "catalog", "rates"):
        parser.add_argument(f"--{field}", type=Path)
    parser.add_argument("--whatsapp-group", required=True)
    args = parser.parse_args()
    if args.preview and not args.catalog:
        parser.error("--preview requires a local --catalog")
    try:
        run(args)
    except Exception:
        LOGGER.exception("KDP inbox processing failed")
        raise


if __name__ == "__main__":
    main()
