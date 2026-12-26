import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const external = args.includes("--external");
const [reportPath, deckPath, previewDir] = args.filter((arg) => arg !== "--external");
const artifactModule = process.env.RESULAM_ARTIFACT_TOOL;
const { Presentation, PresentationFile } = await import(
  artifactModule ? pathToFileURL(artifactModule).href : "@oai/artifact-tool"
);
const report = JSON.parse(await fs.readFile(reportPath, "utf8"));
const deck = Presentation.create({ slideSize: { width: 1280, height: 720 } });

const font = "Charis SIL";
deck.theme.defaultFont = font;
const ink = "#152943";
const paper = "#FFFFFF";
const blue = "#244D76";
const terracotta = "#9D3B23";
const secondary = "#4E5F72";
const invisible = { style: "solid", fill: "none", width: 0 };
const number = new Intl.NumberFormat("fr-FR");
const money = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const units = (value) => number.format(value);
const usd = (value) => `${money.format(value)} $`;
const date = new Date(`${report.through}T00:00:00Z`);
const year = date.getUTCFullYear();
const closingDate = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "UTC", day: "numeric", month: "long", year: "numeric",
}).format(date);
const period = `Du 1ᵉʳ janvier au ${closingDate}`;
const sources = `Amazon KDP Orders, Combined Sales et onglets Royalty. Export ${report.workbook}.`;

function text(slide, name, value, left, top, width, height, size, options = {}) {
  const shape = slide.shapes.add({
    name, geometry: "textbox", position: { left, top, width, height }, fill: "none", line: invisible,
  });
  shape.text = value;
  shape.text.style = {
    typeface: font, fontSize: `${size}pt`, color: ink, ...options,
    insets: { left: 0, right: 0, top: 0, bottom: 0 },
  };
}

function slide(title, subtitle, notes = "") {
  const page = deck.slides.add();
  page.background.fill = paper;
  text(page, "title", title, 76, 52, 1128, 69, 37, { bold: true });
  text(page, "subtitle", subtitle.replace(/\.$/, ""), 76, 132, 1128, 55, 17, { color: secondary });
  text(page, "footer", `Resulam  /  KDP  /  ${year}  /  Provisoire`, 76, 671, 990, 24, 11, { color: secondary });
  text(page, "page number", String(deck.slides.items.length), 1154, 671, 50, 24, 11, { alignment: "right", color: secondary });
  page.speakerNotes.text = `${sources}\n${notes}`;
  return page;
}

function table(page, header, data, widths, { top = 195, rowHeight = 35, size = 15, left = 76, textColumns = 1, padding = 10 } = {}) {
  const values = [header, ...data];
  const width = widths.reduce((total, value) => total + value, 0);
  const grid = page.tables.add({
    rows: values.length, columns: header.length, left, top, width, height: rowHeight * values.length,
    columnWidths: widths, values,
  });
  grid.cells.block({ row: 0, column: 0, rowCount: values.length, columnCount: header.length }).assign({
    margins: { top: 3, bottom: 3, left: padding, right: padding },
  });
  for (const [rowIndex, row] of values.entries()) {
    grid.rows[rowIndex].height = rowHeight;
    for (const [columnIndex] of row.entries()) {
      const cell = grid.getCell(rowIndex, columnIndex);
      cell.fill = rowIndex === 0 ? blue : rowIndex % 2 === 0 ? "#F0F4F9" : paper;
      cell.text.style = {
        typeface: font, fontSize: `${size}pt`, bold: rowIndex === 0,
        color: rowIndex === 0 ? "#FFFFFF" : ink,
        alignment: columnIndex < textColumns ? "left" : "right", verticalAlignment: "middle",
      };
    }
  }
  grid.borders.assign({ style: "solid", fill: paper, width: 0.5 });
}

function foot(page, value) {
  text(page, "method note", value, 76, 615, 1128, 43, 12, { color: secondary });
}

const cover = deck.slides.add();
cover.background.fill = paper;
const coverSource = process.env.RESULAM_COVER_IMAGE
  ?? new URL("../../../poo-nufi/web/home-hero.jpg", import.meta.url);
const coverArt = await fs.readFile(coverSource);
cover.images.add({
  blob: coverArt.buffer.slice(coverArt.byteOffset, coverArt.byteOffset + coverArt.byteLength),
  contentType: "image/jpeg",
  alt: "Deux enfants discutent dans une cour d’école, illustration Poo Nufi.",
  fit: "contain",
  position: { left: 634, top: 163, width: 590, height: 329 },
});
text(cover, "publisher", "RESULAM", 76, 87, 500, 44, 21, { bold: true, color: terracotta });
text(cover, "title", "Bilan des ventes\net des redevances", 76, 181, 555, 163, 45, { bold: true });
text(cover, "subtitle", external ? "Rapport aux auteurs sur les ventes Amazon KDP" : "Rapport interne sur les ventes Amazon KDP",
  76, 360, 555, 70, 19, { color: blue });
text(cover, "period", period, 76, 455, 555, 48, 19, { color: secondary });
text(cover, "status", "Données provisoires",
  76, 638, 555, 34, 14, { color: terracotta });
text(cover, "illustration credit", "Illustration Poo Nufi", 634, 504, 590, 28, 12, { color: secondary });
cover.speakerNotes.text = `${sources}\nIllustration de couverture : projet Poo Nufi de Resulam, web/home-hero.jpg.`;

const summary = slide(`${units(report.net_units)} exemplaires vendus`, `${period}. Les chiffres tiennent compte des remboursements.`);
const formats = { Paper: "Broché", Ebook: "Livre numérique", HardCover: "Relié", Unknown: "Format non identifié" };
const formatRows = Object.entries(report.format_units).sort((a, b) => b[1] - a[1]);
table(summary, ["Format", "Exemplaires nets"], formatRows.map(([label, count]) => [formats[label] ?? label, units(count)]),
  [330, 205], { rowHeight: 55, size: 19 });
if (external) {
  const [leadingFormat] = formatRows[0];
  text(summary, "leading format", formats[leadingFormat] ?? leadingFormat,
    714, 240, 470, 78, 32, { bold: true, color: blue });
  text(summary, "leading format label", "Format le plus vendu", 714, 333, 470, 90, 21);
} else {
  text(summary, "gross royalties", usd(report.gross_usd), 714, 231, 470, 100, 50, { bold: true, color: blue });
  text(summary, "gross royalties label", "Redevances KDP converties en USD", 714, 335, 470, 90, 21);
}
foot(summary, "Les données KDP restent provisoires à la date d’extraction.");

const comparable = report.year_units_matched_period;
const comparisonMonth = comparable
  ? new Intl.DateTimeFormat("fr-FR", { month: "long", timeZone: "UTC" })
    .format(new Date(Date.UTC(year, report.comparison_through_month - 1, 1))) : null;
const previousComparable = comparable?.[year - 1];
const recentComparable = comparable?.[year];
const change = previousComparable > 0 ? recentComparable / previousComparable - 1 : null;
const percent = new Intl.NumberFormat("fr-FR", { style: "percent", maximumFractionDigits: 1 });
const matchedPeriod = comparisonMonth === "janvier" ? "en janvier" : `de janvier à ${comparisonMonth}`;
const historyNotes = comparable
  ? "Exemplaires nets Amazon KDP sur les mêmes mois complets pour chaque année."
  : report.history_workbook ? `Historique antérieur, ${report.history_workbook}, Combined Sales.` : "";
const historical = slide(
  change < 0 ? `Recul des ventes en ${year}` : "Évolution annuelle des ventes",
  change !== null
    ? `${units(recentComparable)} exemplaires nets ${matchedPeriod} ${year}, contre ${units(previousComparable)} en ${year - 1} (${percent.format(change)})`
    : "Exemplaires nets par année dans les exports disponibles",
  historyNotes,
);
const annual = Object.entries(comparable ?? report.year_units);
const upper = Math.ceil(Math.max(...annual.map(([, value]) => value)) / 100) * 100;
historical.charts.add("bar", {
  position: { left: 76, top: 198, width: 1128, height: 400 },
  categories: annual.map(([label]) => !comparable && label === String(year) ? `${label}*` : label),
  series: [{
    name: "Exemplaires nets",
    values: annual.map(([, value]) => value), fill: blue,
    points: [{ idx: annual.findIndex(([label]) => label === String(year)), fill: terracotta }],
  }],
  hasLegend: false,
  dataLabels: { showValue: true, position: "outEnd", textStyle: { typeface: font, fontSize: "12pt", fill: ink } },
  xAxis: { textStyle: { typeface: font, fontSize: "13pt", fill: ink } },
  yAxis: { minimumScale: 0, maximumScale: upper, textStyle: { typeface: font, fontSize: "12pt", fill: ink } },
});
foot(historical, comparable
  ? `Chaque barre représente les ventes ${matchedPeriod} de l’année indiquée.`
  : `* ${year} au ${closingDate}. Les années précédentes reflètent la couverture des archives disponibles.`);

if (external && report.sales_by_book_month?.length) {
  const totals = new Map();
  const completedMonth = report.comparison_through_month || 12;
  for (const entry of report.sales_by_book_month) {
    const [salesYear, month] = entry.month.split("-");
    if (Number(month) > completedMonth) continue;
    const series = totals.get(entry.language) ?? new Map();
    series.set(salesYear, (series.get(salesYear) ?? 0) + entry.net_units);
    totals.set(entry.language, series);
  }
  const recentYears = Object.keys(report.year_units).slice(-6);
  const palette = [blue, terracotta, "#497A9B", "#795E86", "#526151"];
  const sum = (counts) => [...counts.values()].reduce((a, b) => a + b, 0);
  const leaders = [...totals.entries()].sort((a, b) => sum(b[1]) - sum(a[1])).slice(0, palette.length);
  const page = slide("Évolution des ventes par langue",
    comparable ? `Exemplaires nets ${matchedPeriod} de chaque année`
      : "Exemplaires nets par année dans les exports disponibles");
  page.charts.add("line", {
    position: { left: 76, top: 192, width: 1128, height: 408 },
    categories: recentYears.map((label) => !comparable && label === String(year) ? label + "*" : label),
    series: leaders.map(([name, values], index) => ({
      name, values: recentYears.map((label) => values.get(label) ?? 0),
      fill: palette[index], line: { style: "solid", fill: palette[index], width: 2.5 },
    })),
    hasLegend: true,
    legend: { position: "bottom", textStyle: { typeface: font, fontSize: "12pt" } },
    xAxis: { textStyle: { typeface: font, fontSize: "13pt" } },
    yAxis: { minimumScale: 0, textStyle: { typeface: font, fontSize: "12pt" } },
  });
  foot(page, comparable
    ? "Les cinq langues ou catégories ayant enregistré le plus de ventes sur la période historique comparée."
    : `Les cinq premières langues ou catégories de l’historique. * ${year} au ${closingDate}.`);

}

const marketplaces = {
  "Amazon.com": "États-Unis", "Amazon.fr": "France", "Amazon.ca": "Canada", "Amazon.de": "Allemagne",
  "Amazon.it": "Italie", "Amazon.com.be": "Belgique", "Amazon.co.uk": "Royaume-Uni", "Amazon.es": "Espagne",
  "Amazon.com.au": "Australie", "Amazon.nl": "Pays-Bas", "Amazon.co.jp": "Japon", "Amazon.com.br": "Brésil",
  "Amazon.in": "Inde", "Amazon.com.mx": "Mexique", "Amazon.pl": "Pologne", "Amazon.se": "Suède",
};
const markets = Object.entries(report.market_units);
for (let offset = 0; offset < markets.length; offset += 10) {
  const page = slide(offset ? "Ventes par marché Amazon (suite)" : "Ventes par marché Amazon", period);
  table(page, ["Marché Amazon", "Exemplaires nets"], markets.slice(offset, offset + 10).map(
    ([market, count]) => [marketplaces[market] ?? market, units(count)],
  ), [775, 353], { rowHeight: 34 });
  foot(page, "Le marché correspond à la boutique Amazon utilisée pour la commande.");
}

const topBooks = external
  ? slide("Livres les plus vendus", "Les dix premiers titres par nombre d’exemplaires nets")
  : slide("Redevances par livre", "Les dix premiers titres par montant de redevances KDP");
const topTitles = external ? [...report.titles].sort((a, b) =>
  b.net_units - a.net_units || a.Title.localeCompare(b.Title, "fr")) : report.titles;
const titleRows = topTitles.slice(0, 10).map((row) => {
  const title = row.Title.length > 73 ? `${row.Title.slice(0, 73).replace(/\s+\S*$/, "")}…` : row.Title;
  const sales = [title, units(row.net_units)];
  return external ? sales : [...sales, usd(row.royalties_usd)];
});
if (external) {
  table(topBooks, ["Titre abrégé", "Exemplaires nets"], titleRows, [910, 218], { rowHeight: 34, size: 14 });
} else {
  table(topBooks, ["Titre abrégé", "Ex. nets", "Redevances USD"], titleRows, [760, 133, 235], { rowHeight: 34, size: 14 });
}
foot(topBooks, "Les éditions d’un même livre sont regroupées selon le catalogue Resulam.");

if (!external) {
  const share = slide("Répartition des redevances", "Calcul provisoire selon les paramètres du tableau de bord Resulam");
  table(share, ["Calcul", "Montant USD"], [
    ["Redevances KDP converties en USD", usd(report.gross_usd)],
    [`Montant à répartir (${units(report.net_factor * 100)} %)`, usd(report.net_usd)],
    ["Part des auteurs avant minimum", usd(report.author_total_usd)],
    ["Part de Resulam avant minimum", usd(report.publisher_usd)],
    ["Total auteurs avec minimum de 5 $", usd(report.adjusted_author_total_usd)],
  ], [780, 348], { rowHeight: 53, size: 18 });
  let creditsNote = `Vérifier l’attribution des ${report.author_review_title_count} titres signalés avant tout versement.`;
  if (report.translator_excluded_title_count) {
    creditsNote = "Les crédits de traduction seuls sont exclus du calcul des parts d’auteur.";
  } else if (report.reviewed_title_count) {
    const translationNote = report.paid_translation_title_count
      ? `Pour ${report.paid_translation_title_count} titres, traduction déjà rémunérée et sans part supplémentaire.`
      : `Part des traducteurs à confirmer pour ${report.translator_review_title_count} titres.`;
    creditsNote = `${report.reviewed_title_count} titres vérifiés, dont ${report.corrected_title_count} corrigés. ${translationNote}`;
  }
  foot(share, `Total ajusté de ${units(report.adjusted_author_total_fcfa)} F CFA au taux de 655 F CFA par dollar, arrondi au multiple de 5 supérieur par auteur.\n${creditsNote}`);
  share.speakerNotes.text = `${sources}\nTaux vers l’USD utilisés : ${JSON.stringify(report.rates_to_usd)}. Source des taux : ${report.rates_source}.`;
}

const reportAuthors = external
  ? report.authors.filter(({ author }) => author.trim().toLocaleLowerCase("fr") !== "shck tchamna")
  : report.authors;
for (let start = 0; start < reportAuthors.length; start += 10) {
  const authors = slide(start ? "Redevances par auteur (suite)" : "Redevances par auteur",
    `${period}. Montants provisoires au jour de l’extraction.`);
  table(authors, ["Auteur", "Ex. associés", "Part USD", "Ajustée USD", "Ajustée F CFA"],
    reportAuthors.slice(start, start + 10).map((row) => [
      row.author, units(row.net_units), usd(row.share_usd), usd(row.adjusted_usd), units(row.adjusted_fcfa),
    ]), [480, 142, 150, 168, 188], { rowHeight: 34, size: 14 });
  foot(authors, "Un exemplaire coécrit compte pour chaque auteur associé dans ce tableau.");
}

if (external && report.author_title_sales) {
  const pages = [];
  let rows = [];
  for (const group of report.author_title_sales) {
    for (let start = 0; start < group.titles.length; start += 7) {
      const books = group.titles.slice(start, start + 7);
      if (rows.length && rows.length + books.length > 7) {
        pages.push(rows);
        rows = [];
      }
      rows.push(...books.map((book) => [group.author, book.title, units(book.net_units)]));
    }
  }
  if (rows.length) pages.push(rows);
  for (const [index, pageRows] of pages.entries()) {
    const page = slide(
      index ? "Ventes par livre et par auteur (suite)" : "Ventes par livre et par auteur",
      period,
      "Exemplaires nets par titre et par auteur crédité. Les formats d’un même titre sont regroupés.",
    );
    table(page, ["Auteur", "Titre", "Exemplaires nets"], pageRows, [284, 683, 161],
      { top: 179, rowHeight: 52, size: 14, textColumns: 2 });
    foot(page, "Un exemplaire coécrit compte pour chacun de ses coauteurs.");
  }
}

if (external && report.sales_by_book_month?.length) {
  const languageNames = {
    "Other": "Autres titres",
    "English-French": "Anglais–français",
    "African Names": "Prénoms africains",
  };
  const byLanguage = Map.groupBy(report.sales_by_book_month, ({ language }) => language);
  const label = (language) => languageNames[language] ?? language;
  const compare = (a, b) => a.localeCompare(b, "fr");
  const rows = [...byLanguage.keys()].sort((a, b) => compare(label(a), label(b))).flatMap((language) => {
    const byTitle = Map.groupBy(byLanguage.get(language), ({ title }) => title);
    return [...byTitle.keys()].sort(compare).flatMap((title) => {
      const byYear = Map.groupBy(byTitle.get(title), ({ month }) => month.slice(0, 4));
      return [...byYear.keys()].sort().reverse().map((salesYear) => {
        const counts = new Map(byYear.get(salesYear).map(({ month, net_units }) => [month, net_units]));
        return { language, title, salesYear, counts };
      });
    });
  });
  const rowsPerSlide = 11;
  const entriesPerIndexColumn = 15;
  const indexCapacity = entriesPerIndexColumn * 2;
  const firstMonthlySlide = deck.slides.items.length + Math.ceil(byLanguage.size / indexCapacity) + 1;
  const firstSlideByLanguage = new Map();
  for (const [index, row] of rows.entries()) {
    if (!firstSlideByLanguage.has(row.language)) {
      firstSlideByLanguage.set(row.language, firstMonthlySlide + Math.floor(index / rowsPerSlide));
    }
  }
  const indexRows = [...firstSlideByLanguage].map(([language, page]) => [label(language), String(page)]);
  for (let offset = 0; offset < indexRows.length; offset += indexCapacity) {
    const indexPage = slide(offset ? "Index des ventes mensuelles (suite)" : "Index des ventes mensuelles",
      "La page indiquée ouvre le détail par livre pour chaque langue ou catégorie");
    for (let column = 0; column < 2; column++) {
      const start = offset + column * entriesPerIndexColumn;
      const entries = indexRows.slice(start, Math.min(start + entriesPerIndexColumn, offset + indexCapacity));
      if (entries.length) table(indexPage, ["Langue ou catégorie", "Page"], entries, [417, 116],
        { left: 76 + column * 595, top: 181, rowHeight: 25, size: 13 });
    }
    foot(indexPage, `Source Amazon KDP. Données arrêtées au ${closingDate}.`);
  }

  const monthLabels = ["Jan.", "Fév.", "Mars", "Avr.", "Mai", "Juin", "Juil.", "Août", "Sep.", "Oct.", "Nov.", "Déc."];
  const closingMonth = report.through.slice(0, 7);
  for (let offset = 0; offset < rows.length; offset += rowsPerSlide) {
    const pageRows = rows.slice(offset, offset + rowsPerSlide);
    const page = slide("Ventes mensuelles par livre",
      "Exemplaires nets après remboursements, par langue et par année",
      [...new Set(pageRows.map(({ language, title }) => `${label(language)} — ${title}`))].join("\n"));
    table(page, ["Langue", "Titre", "Année", ...monthLabels, "Total"], pageRows.map((row, index) => {
      const previous = pageRows[index - 1];
      const sameLanguage = previous?.language === row.language;
      const sameTitle = sameLanguage && previous.title === row.title;
      const title = row.title.length > 62
        ? `${row.title.slice(0, 60).replace(/\s+\S*$/, "")}…`
        : row.title;
      const months = monthLabels.map((_, monthIndex) => {
        const month = `${row.salesYear}-${String(monthIndex + 1).padStart(2, "0")}`;
        return month > closingMonth ? "–" : units(row.counts.get(month) ?? 0);
      });
      const total = [...row.counts.values()].reduce((sum, value) => sum + value, 0);
      return [sameLanguage ? "" : label(row.language), sameTitle ? "" : title, row.salesYear, ...months, units(total)];
    }), [116, 315, 62, ...monthLabels.map(() => 48), 59],
    { top: 174, rowHeight: 35, size: 10.5, textColumns: 2, padding: 5 });
    foot(page, `Arrêté au ${closingDate}. Le tableau présente les années avec des ventes ou des remboursements. Titres complets dans les notes.`);
  }
}

if (previewDir) {
  await fs.mkdir(previewDir, { recursive: true });
  for (const [index, page] of deck.slides.items.entries()) {
    const image = await deck.export({ slide: page, format: "png", scale: 0.7 });
    await fs.writeFile(path.join(previewDir, `slide-${index + 1}.png`), new Uint8Array(await image.arrayBuffer()));
  }
}
const pptx = await PresentationFile.exportPptx(deck);
await pptx.save(deckPath);
