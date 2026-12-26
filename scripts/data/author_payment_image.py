"""Render a shareable one-page statement from the report's eligible authors."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


def write_payment_image(authors, period: str, path: Path, font_dir: Path):
    if not authors:
        raise ValueError("The external statement has no authors")
    regular = font_dir / "CharisSIL-Regular.ttf"
    bold = font_dir / "CharisSIL-Bold.ttf"
    navy, blue, muted, accent, stripe = "#152943", "#244D76", "#4E5F72", "#9D3B23", "#F0F4F9"
    row_height = 49
    image = Image.new("RGB", (1480, max(1690, 540 + len(authors) * row_height)), "white")
    draw = ImageDraw.Draw(image)

    def text(x, y, value, size, color=navy, heavy=False, anchor="lt"):
        font = ImageFont.truetype(str(bold if heavy else regular), size)
        draw.text((x, y), str(value), font=font, fill=color, anchor=anchor)

    text(92, 88, "RESULAM", 37, accent, True)
    text(92, 153, "Ventes et redevances par auteur", 58, navy, True)
    text(92, 231, f"Amazon KDP · {period}", 29, muted)
    top = 305
    draw.rectangle((92, top, 1388, top + 60), fill=blue)
    text(112, top + 17, "N°", 27, "white", True)
    text(172, top + 17, "Auteur", 27, "white", True)
    for x, label in ((867, "Ex. nets"), (1057, "Part USD"), (1368, "Montant ajusté F CFA")):
        text(x, top + 17, label, 26, "white", True, "rt")

    for index, row in enumerate(authors):
        y = top + 60 + index * row_height
        if index % 2:
            draw.rectangle((92, y, 1388, y + row_height), fill=stripe)
        name = row["author"]
        size = 28
        while draw.textlength(name, font=ImageFont.truetype(str(regular), size)) > 530 and size > 19:
            size -= 1
        text(112, y + 12, f"{index + 1}.", 28)
        text(172, y + 12, name, size)
        text(867, y + 12, row["net_units"], 28, anchor="rt")
        text(1057, y + 12, f"{row['share_usd']:.2f}".replace(".", ","), 28, anchor="rt")
        text(1368, y + 12, f"{row['adjusted_fcfa']:,}".replace(",", " "), 28, anchor="rt")

    bottom = top + 60 + len(authors) * row_height
    text(92, bottom + 30, "Un exemplaire coécrit est compté pour chacun de ses coauteurs.", 25, muted)
    text(92, bottom + 69, "Montant ajusté : minimum de 5 USD et conversion à 655 F CFA par USD,", 24, muted)
    text(92, bottom + 104, "avec arrondi au multiple de 5 F CFA supérieur pour chaque auteur.", 24, muted)
    image.save(path, format="PNG")
