"""Build the public sales view from the same unit counts used in reports."""

import json
from pathlib import Path

import pandas as pd

TEMPLATES = Path(__file__).resolve().parents[2] / "scripts" / "data"


def monthly_book_sales(history):
    dates = pd.to_datetime(history["Royalty Date"])
    return (
        history.assign(month=dates.dt.strftime("%Y-%m"))
        .groupby(["month", "Language", "Title"], dropna=False)["Net Units Sold"]
        .sum().reset_index()
        .rename(columns={"Language": "language", "Title": "title", "Net Units Sold": "net_units"})
        .to_dict(orient="records")
    )


def sales_history_page(rows, through=None):
    payload = {
        "rows": rows,
        "through": through,
        "online": through is None,
    }
    safe_json = json.dumps(payload, ensure_ascii=False, allow_nan=False).replace("<", "\\u003c")
    template = (TEMPLATES / "kdp_sales_explorer.html").read_text(encoding="utf-8")
    clafrica = (TEMPLATES / "clafrica.js").read_text(encoding="utf-8")
    return template.replace("__RESULAM_CLAFRICA__", clafrica).replace("__RESULAM_DATA__", safe_json)
