# Annual KDP royalty report

In [KDP Orders](https://kdpreports.amazon.com/orders), select **Lifetime** and leave the filters unrestricted. Save the original workbook with the export date recorded. The monthly Dashboard export is useful for a spot check. The Orders export supplies Combined Sales and the three format-specific Royalty sheets used by the dashboard and the annual report.

From the repository root, run the following with the project's Python environment. Use the actual KDP export cutoff and the catalog file used for author attribution.

```powershell
python -m scripts.data.export_royalty_report --orders PATH_TO_ORDERS.xlsx --books PATH_TO_CATALOG.csv --rates PATH_TO_SAVED_RATES.json --through YYYY-MM-DD --output-dir PATH_TO_PRIVATE_REPORTS
node scripts/data/build_royalty_deck.mjs PATH_TO_REPORT.json PATH_TO_REPORT.pptx
```

The rates JSON accepts a currency-to-USD mapping, or a mapping under `rates_to_usd` or `rates`. Preserve the input and rate snapshot with the report. To include earlier sales years when testing with a period-only workbook, pass `--history PATH_TO_LIFETIME_HISTORY.xlsx`. The PowerPoint builder uses `@oai/artifact-tool` from Node's module path. In Codex, set `RESULAM_ARTIFACT_TOOL` to the bundled package's `dist/artifact_tool.mjs` when the package is outside the project. An optional third argument is a folder for slide previews. Add --external for the external edition with title sales by volume, without the internal allocation summary or the row for Shck Tchamna. The cover uses the original Poo Nufi artwork from the adjacent `poo-nufi/web/home-hero.jpg` checkout. Set `RESULAM_COVER_IMAGE` to the location of that JPEG when the project is elsewhere.

The exporter follows the dashboard CSV calculation: the configured net revenue factor and equal shares, with the existing publisher share rule. It shows the calculated author amount and the separate $5 minimum adjustment using 655 FCFA per USD, rounded up to the next multiple of five. The review CSV lists titles assigned to Resulam and Shck Tchamna, which includes explicit assignments and the processor's fallback. Check those assignments against the catalog before approving the payout.

The shared royalty processor excludes the translation-only credits confirmed by Resulam in the December 2026 review. Edit the maintained list in `src/config.py` if Resulam confirms a change. The exclusion happens before the author split and applies to dashboard royalties and future CSV and PowerPoint reports. Verified edition credits are stored alongside the exclusion list. The catalog retains its publishing credits.

## Library refresh

### Automatic inbox update

Save an unfiltered Lifetime Orders XLSX in **KDP Inbox** under the mounted RoyaltiesResulam Drive folder. Leave Amazon's download filename in place to use the file's local modification date as the cutoff. If the cutoff differs from the download date, use the name **KDP_Orders_Lifetime_YYYY-MM-DD.xlsx** with the actual cutoff.

The **Resulam KDP Inbox** Windows task checks every five minutes while the account is signed in and Drive is mounted. The job validates lifetime coverage, prepares the files, conditionally uploads the workbook to the private production bucket, and verifies the workbook fingerprint on the public site. It uses the existing GitHub deployment if the running dashboard has not picked up the upload. A processed workbook is recognized by checksum. Existing shared reports are never overwritten by a different workbook.

After the live site refreshes, a dated folder appears in **KDP Reports** with the WhatsApp message, external PowerPoint, one-page payment PNG, and searchable HTML sales history. The history shows monthly and yearly sales by language and book and can export the displayed series. Review the package before sharing it to the WhatsApp group. The job does not send messages. Failures and private rollback copies are recorded in **data/kdp-inbox**.

For installation on another Windows workstation, run **scripts/data/install_kdp_inbox_task.ps1** with the local Drive folder, Python interpreter with the project dependencies plus Pillow, Node and bundled Artifact Tool paths, Charis SIL font folder, and the review group name. To test without publishing, run the Python inbox module with **--preview**, a local catalog, and separate state and report directories.

A public refresh needs a complete lifetime Orders export. Check that historical years remain present, the expected current year and cutoff are covered, and the units and royalties reconcile. Deploy the updated S3 sync code before refreshing the public numbers. Upload the validated workbook to the configured private S3 bucket under the current-year name, such as `KDP_OrdersResulamBookSales2015_2026RoyaltiesReportsHistory.xlsx`. The sync looks for that object first and downloads the prior year's history if the new object is missing. While using the prior year, it also watches for the first current-year upload. Restart the dashboard after publication so it reloads its in-memory data. Verify the loaded workbook, year and sales totals on the public site.
