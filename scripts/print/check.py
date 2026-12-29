"""Read back the tagged PDF, compare links and scan each rendered A4 page off-line."""
import argparse
import io
import json
import logging
import os
import re
import subprocess
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

import pdfplumber
from pdf2image import convert_from_bytes
from pypdf import PdfReader


TOPICS = {"Portfolio": 1, "Game-Dev": 2, "Apps": 1, "Trnava": 1, "Slovensko": 2}
SCANNER = Path(__file__).with_name("read-qr.cjs")
SITE = "ivan-beneda.vezen.chatgpt.site"
LOCAL = re.compile(r"@|[A-Za-z]:[\\/](?!/)|file:/|localhost|/Users/|127\.0\.0\.", re.I)


def require(ok, message):
    if not ok:
        raise ValueError(message)


def validate_link(uri):
    link = urlsplit(uri)
    require(link.scheme == "https" and link.hostname and not link.username, "Expected HTTPS")
    require("@" not in uri and ".." not in uri and not LOCAL.search(uri), "Review link target")


def read_qr(page):
    with io.BytesIO() as data:
        page.save(data, format="PNG")
        return subprocess.run(
            [os.environ.get("NODE", "node"), str(SCANNER)],
            input=data.getvalue(),
            check=True,
            stdout=subprocess.PIPE,
            timeout=30,
        ).stdout.decode("utf-8").strip()


def check(folder, topic, lang):
    stem = f"Ivan-Beneda-{topic}-{lang}"
    expected = json.loads((folder / f"{stem}.json").read_text(encoding="utf-8"))
    require(expected["stem"] == stem and expected["lang"] == lang, "Wrong edition")
    data = (folder / f"{stem}.pdf").read_bytes()
    doc = PdfReader(io.BytesIO(data))
    n = TOPICS[topic]
    require(len(doc.pages) == len(expected["scans"]) == len(expected["metrics"]) == n,
            "Unexpected page count")
    root = doc.root_object
    require(root.get("/Lang") == lang and root.get("/StructTreeRoot"), "Missing language or tags")
    require(doc.metadata.title == expected["title"], "Title differs from the HTML proof")
    require(not doc.attachments and "/OpenAction" not in root, "Unexpected attachment or action")
    require("/AcroForm" not in root and "/AA" not in root, "Unexpected form or action")
    images = convert_from_bytes(data, dpi=146)
    require(len(images) == n, "Rendered page count")
    links = []
    sizes = []
    with pdfplumber.open(io.BytesIO(data)) as sheets:
        for i, page in enumerate(doc.pages):
            where = f"{stem} p. {i + 1}"
            m = expected["metrics"][i]
            require(not m["cut"] and m["margin"] >= 6, f"{where} layout")
            require(594 < page.mediabox.width < 597 and 840 < page.mediabox.height < 844,
                    f"{where} paper size")
            text = page.extract_text()
            require(len(text) > 410 and "\ufffd" not in text, f"{where} text extraction")
            require(not LOCAL.search(text), f"{where} review for local or contact data")
            chars = sheets.pages[i].chars
            require(all(c["x0"] > 12 and c["x1"] < 584 and c["top"] > 8 and
                        c["bottom"] < 840 for c in chars), f"{where} text near edge")
            sizes.extend(c["size"] for c in chars if c["text"].strip())
            targets = []
            for annotation in page.get("/Annots", []):
                ref = annotation.get_object()
                require(ref["/Subtype"] == "/Link" and ref["/A"]["/S"] == "/URI" and
                        "/AA" not in ref, f"{where} unexpected annotation")
                x, y, right, top = map(float, ref["/Rect"])
                require(8 < x < right < 587 and 7 < y < top < 836, f"{where} link bounds")
                uri = str(ref["/A"]["/URI"])
                validate_link(uri)
                targets.append(uri)
            addr = read_qr(images[i])
            require(addr == expected["scans"][i] and addr in targets and
                    urlsplit(addr).hostname == SITE, f"{where} QR code target")
            require(len(targets) == m["links"], f"{where} page links")
            links.extend(targets)
    require(Counter(links) == Counter(expected["links"]), f"{stem} link list")
    print(f"{stem}   {n} A4   {len(links)} links   {n} QR   {min(sizes):.2f} pt minimum")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path, help="New folder written by make.cjs")
    parser.add_argument("topics", nargs="*", help="Defaults to all five guides")
    args = parser.parse_args()
    logging.getLogger("pdfminer").setLevel(logging.ERROR)
    for topic in args.topics or TOPICS:
        if topic not in TOPICS:
            parser.error("Choose " + ", ".join(TOPICS))
        for lang in ("sk", "en"):
            check(args.folder, topic, lang)


if __name__ == "__main__":
    main()
