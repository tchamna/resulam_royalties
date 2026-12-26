import pandas as pd

from src.config import ROYALTY_EXCLUDED_TRANSLATORS
from src.data.processor import DataLoader, load_and_process_all_data


def test_royalty_pipeline_excludes_translators_before_splitting(monkeypatch, tmp_path):
    books = pd.DataFrame([
        {
            "Title": "Shared book",
            "authors": (
                "Shck Tchamna, Charles  PALAN, Sylvanus Mwamba Bulobo, "
                "Jelium Kamphandira, ISAA ADARI, Thiouba Tall (Translator), "
                "Charles Palanque"
            ),
            "book_nick_name": "shared_book",
            "language_name": "Other",
        },
        {
            "Title": "Publisher work",
            "authors": "Thiouba Tall",
            "book_nick_name": "publisher_work",
            "language_name": "Other",
        },
        {
            "Title": "Le Grenier du Nguemba",
            "authors": "Shck Tchamna",
            "book_nick_name": "ngemba_attic",
            "language_name": "Ngemba",
        },
    ])
    sales = pd.DataFrame([
        {"Title": "Shared book", "ASIN/ISBN": "B000000001"},
        {"Title": "Publisher work", "ASIN/ISBN": "B000000002"},
        {"Title": "Le Grenier du Nguemba", "ASIN/ISBN": "B09691SZ4X"},
    ]).assign(**{
        "Royalty Date": "2026-12-01",
        "Author Name": "Shck Tchamna",
        "Units Sold": 2,
        "Units Refunded": 0,
        "Net Units Sold": 2,
        "Marketplace": "Amazon.com",
        "Royalty Type": "Standard",
        "Transaction Type": "Sale",
        "Royalty": 12.0,
        "Currency": "USD",
    })
    monkeypatch.setattr(DataLoader, "load_books_database", lambda path: books.copy())
    monkeypatch.setattr(DataLoader, "load_royalties_data", lambda path: (
        sales.copy(),
        pd.DataFrame({"ASIN": sales["ASIN/ISBN"]}),
        pd.DataFrame({"ISBN": []}),
        pd.DataFrame({"ISBN": []}),
    ))

    result = load_and_process_all_data(tmp_path / "books.csv", tmp_path / "orders.xlsx", {"USD": 1.0})
    history = result["royalties_history"].set_index("Title")
    authors = result["royalties_exploded"]
    assert list(history["Authors"]) == [
        "Shck Tchamna, Charles Palanque", "Resulam", "Shck Tchamna, Deeh Segallo"
    ]
    assert list(history["Authors Count"]) == [3, 1, 3]
    assert list(history["Royalty per Author (USD)"]) == [4.0, 12.0, 4.0]
    assert history["Royalty USD"].sum() == 36.0
    assert history["Net Units Sold"].sum() == 6
    assert ROYALTY_EXCLUDED_TRANSLATORS.isdisjoint(authors["Authors_Exploded"])
    assert result["books"]["authors"].tolist() == books["authors"].tolist()
