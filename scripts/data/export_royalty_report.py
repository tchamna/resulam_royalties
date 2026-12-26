"""Build the private Resulam annual royalty report from a KDP Orders export."""

import argparse
import json
from calendar import monthrange
from datetime import date
from hashlib import sha256
from math import isclose
from pathlib import Path

import pandas as pd

from src.config import BOOKS_DATABASE_PATH, NET_REVENUE_PERCENTAGE
from src.data.processor import DataLoader, load_and_process_all_data


def report_orders(args):
    rates_file = json.loads(args.rates.read_text(encoding="utf-8"))
    rates = rates_file.get("rates_to_usd", rates_file.get("rates", rates_file))
    data = load_and_process_all_data(args.books, args.orders, rates)
    history = data["royalties_history"]
    year = args.through.year
    sales = history.loc[history["Year Sold"].eq(year)]
    if sales.empty:
        raise ValueError(f"The Orders workbook contains no sales for {year}")
    if pd.to_datetime(sales["Royalty Date"]).max().to_period("M") > pd.Period(args.through, freq="M"):
        raise ValueError("The Orders workbook contains months after the reporting cutoff")

    currencies = set(sales["Currency"])
    missing_rates = currencies.difference(rates)
    if missing_rates:
        raise ValueError(f"Missing USD exchange rates for {sorted(map(str, missing_rates))}")

    author_rows = data["royalties_exploded"]
    author_rows = author_rows.loc[
        author_rows["Year Sold"].eq(year) & author_rows["Authors_Exploded"].str.casefold().ne("resulam")
    ]
    authors = author_rows.groupby("Authors_Exploded").agg(
        net_units=("Net Units Sold", "sum"),
        share_usd=("Royalty per Author (USD)", "sum"),
    )
    authors.index.name = "author"
    raw_shares = authors["share_usd"] * NET_REVENUE_PERCENTAGE
    authors["share_usd"] = raw_shares.round(2)
    authors["adjusted_usd"] = authors["share_usd"].clip(lower=5)
    # Dashboard CSV rule: 655 FCFA/USD, rounded up to a multiple of five.
    cents = (100 * authors["adjusted_usd"]).round().astype("int64")
    authors["adjusted_fcfa"] = ((cents * 655 + 499) // 500) * 5
    authors = authors.sort_values("share_usd", ascending=False).reset_index()

    title_names = (
        author_rows.groupby(["Authors_Exploded", "Title"])["Net Units Sold"]
        .sum().rename("net_units").reset_index()
    )
    author_title_sales = []
    for row in authors.itertuples(index=False):
        books = title_names.loc[title_names["Authors_Exploded"].eq(row.author)]
        books = books.sort_values(["net_units", "Title"], ascending=[False, True])
        author_title_sales.append({
            "author": row.author,
            "net_units": int(row.net_units),
            "titles": [
                {"title": book.Title, "net_units": int(book.net_units)}
                for book in books.itertuples(index=False)
            ],
        })

    dates = pd.to_datetime(history["Royalty Date"])
    completed_month = args.through.month
    if args.through.day < monthrange(year, completed_month)[1]:
        completed_month -= 1
    monthly_sales = (
        history.assign(month=dates.dt.strftime("%Y-%m"))
        .groupby(["month", "Language", "Title"], dropna=False)["Net Units Sold"].sum()
        .reset_index().rename(columns={"Language": "language", "Title": "title", "Net Units Sold": "net_units"})
    )

    gross = float(sales["Royalty USD"].sum())
    net = gross * NET_REVENUE_PERCENTAGE
    years = history.groupby("Year Sold")["Net Units Sold"].sum().astype(int)
    if args.history:
        archive = DataLoader.load_royalties_data(args.history)[0]
        archive_year = pd.to_datetime(archive["Royalty Date"]).dt.year
        earlier = archive.loc[archive_year.lt(year)].groupby(archive_year)["Net Units Sold"].sum().astype(int)
        years = pd.concat([earlier, years.loc[years.index >= year]])

    title_groups = ["book_nick_name", "Language"]
    editions = sales.groupby([*title_groups, "Title"], dropna=False)["Net Units Sold"].sum()
    label = editions.sort_values(ascending=False).reset_index().drop_duplicates(title_groups)
    titles = sales.groupby(title_groups, dropna=False).agg(
        net_units=("Net Units Sold", "sum"), royalties_usd=("Royalty USD", "sum")
    ).reset_index().merge(label[[*title_groups, "Title"]], on=title_groups, validate="one_to_one")
    titles = titles.sort_values("royalties_usd", ascending=False)
    if not isclose(titles["royalties_usd"].sum(), gross, abs_tol=0.005):
        raise ValueError("Title royalties do not reconcile to the report total")

    review = sales.loc[sales["Authors"].eq("Resulam, Shck Tchamna"), ["Title", "ASIN/ISBN", "Authors"]]
    review = review.drop_duplicates().sort_values("Title")
    return authors, review, {
        "through": args.through.isoformat(),
        "workbook": args.orders.name,
        "history_workbook": args.history.name if args.history else None,
        "orders_sha256": sha256(args.orders.read_bytes()).hexdigest(),
        "books_sha256": sha256(args.books.read_bytes()).hexdigest(),
        "rates_source": args.rates.name,
        "rates_to_usd": {currency: rates[currency] for currency in sorted(currencies)},
        "net_factor": NET_REVENUE_PERCENTAGE,
        "net_units": int(sales["Net Units Sold"].sum()),
        "gross_usd": gross,
        "net_usd": net,
        "author_total_usd": float(raw_shares.sum()),
        "publisher_usd": net - float(raw_shares.sum()),
        "adjusted_author_total_usd": float(authors["adjusted_usd"].sum()),
        "adjusted_author_total_fcfa": int(authors["adjusted_fcfa"].sum()),
        "format_units": sales.groupby("BookType")["Net Units Sold"].sum().astype(int).to_dict(),
        "market_units": sales.groupby("Marketplace")["Net Units Sold"].sum().astype(int).sort_values(ascending=False).to_dict(),
        "year_units": years.sort_index().to_dict(),
        "authors": authors.to_dict(orient="records"),
        "author_title_sales": author_title_sales,
        "sales_by_book_month": monthly_sales.to_dict(orient="records"),
        "comparison_through_month": completed_month,
        "year_units_matched_period": (
            history.loc[dates.dt.month.le(completed_month)]
            .groupby("Year Sold")["Net Units Sold"].sum()
            .reindex(years.index, fill_value=0).astype(int).sort_index().to_dict()
            if completed_month and args.history is None else None
        ),
        "titles": titles.to_dict(orient="records"),
        "author_review_title_count": int(review["Title"].nunique()),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--orders", type=Path, required=True)
    parser.add_argument("--books", type=Path, default=BOOKS_DATABASE_PATH)
    parser.add_argument("--rates", type=Path, required=True, help="Saved rates-to-USD JSON")
    parser.add_argument("--through", type=date.fromisoformat, required=True)
    parser.add_argument("--history", type=Path, help="Optional workbook for earlier years")
    parser.add_argument("--output-dir", type=Path, required=True)
    args = parser.parse_args()
    authors, review, report = report_orders(args)
    args.output_dir.mkdir(parents=True, exist_ok=True)
    stem = f"resulam-{args.through.isoformat()}"
    authors.to_csv(args.output_dir / f"{stem}-authors.csv", index=False, encoding="utf-8-sig", float_format="%.2f")
    review.to_csv(args.output_dir / f"{stem}-author-mapping-review.csv", index=False, encoding="utf-8-sig")
    (args.output_dir / f"{stem}-report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2, allow_nan=False) + "\n", encoding="utf-8"
    )


if __name__ == "__main__":
    main()
