from datetime import date
from hashlib import sha256
from io import BytesIO
from unittest.mock import Mock

from openpyxl import Workbook
import pytest

from scripts.data.refresh_from_kdp_inbox import (
    REQUIRED_SHEETS,
    publish_book,
    release_bundle,
    workbook_years,
)


def workbook_bytes(sheets):
    workbook = Workbook()
    workbook.remove(workbook.active)
    for name in sorted(sheets):
        workbook.create_sheet(name)
    if "Combined Sales" in sheets:
        combined = workbook["Combined Sales"]
        combined.append(["Royalty Date"])
        for year in range(2015, 2027):
            combined.append([date(year, 1, 1)])
    buffer = BytesIO()
    workbook.save(buffer)
    return buffer.getvalue()


def test_lifetime_workbook_required():
    assert workbook_years(workbook_bytes(REQUIRED_SHEETS), date(2026, 12, 26)) == set(range(2015, 2027))
    with pytest.raises(ValueError, match="Missing KDP Orders sheets"):
        workbook_years(workbook_bytes({"Summary"}), date(2026, 12, 26))


def test_same_cutoff_cannot_replace_a_newer_export(tmp_path, monkeypatch):
    s3 = Mock()
    s3.head_object.return_value = {"Metadata": {"kdp-through": "2026-12-26", "source-mtime-ns": "200"}}
    from scripts.data import refresh_from_kdp_inbox

    class CurrentDate(date):
        @classmethod
        def today(cls):
            return cls(2026, 12, 26)

    monkeypatch.setattr(refresh_from_kdp_inbox, "date", CurrentDate)
    source = workbook_bytes(REQUIRED_SHEETS)
    with pytest.raises(ValueError, match="newer export for the same cutoff"):
        publish_book(s3, tmp_path, date(2026, 12, 26), source, sha256(source).hexdigest(),
                     set(range(2015, 2027)), 100)
    s3.put_object.assert_not_called()


def test_release_is_idempotent_and_preserves_prior_dated_bundle(tmp_path):
    bundle = tmp_path / "bundle"
    bundle.mkdir()
    (bundle / "Message-WhatsApp.txt").write_text("First")
    reports = tmp_path / "reports"
    cutoff = date(2026, 12, 26)
    first = release_bundle(bundle, reports, cutoff, "1" * 64)
    assert release_bundle(bundle, reports, cutoff, "1" * 64) == first
    (bundle / "Message-WhatsApp.txt").write_text("Corrected")
    corrected = release_bundle(bundle, reports, cutoff, "2" * 64)
    assert corrected != first
    assert (first / "Message-WhatsApp.txt").read_text() == "First"
    assert (corrected / "Message-WhatsApp.txt").read_text() == "Corrected"
