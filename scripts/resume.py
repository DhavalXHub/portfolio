"""Puts a resume on the site: copies the PDF, draws page images for the preview and records its links.

    pip install pymupdf pillow
    npm run resume -- "D:/Resume/My_Resume.pdf"
"""
import json, shutil, sys
from pathlib import Path

import pymupdf
from PIL import Image

root = Path(__file__).resolve().parent.parent
out = root / "public/resume"
source = Path(sys.argv[1])
shutil.copyfile(source, out / "Dhaval_Thakor_Resume.pdf")
for old in out.glob("page-*.webp"):
    old.unlink()

pages = []
for n, page in enumerate(pymupdf.open(source), 1):
    w, h = page.rect.width, page.rect.height
    for width in (900, 1800):
        pix = page.get_pixmap(matrix=pymupdf.Matrix(width / w, width / w), alpha=False)
        Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(out / f"page-{n}-{width}.webp", quality=88, method=6)
    # Whole words whose middle sits inside a link, so neighbouring lines don't leak into its name.
    words = page.get_text("words")
    name = lambda r: " ".join(x[4] for x in words if r.contains(pymupdf.Point((x[0] + x[2]) / 2, (x[1] + x[3]) / 2)))
    links = [
        {
            "href": link["uri"],
            "text": name(link["from"]),
            "box": [round(v, 2) for v in (link["from"].x0 / w * 100, link["from"].y0 / h * 100, link["from"].width / w * 100, link["from"].height / h * 100)],
        }
        for link in page.get_links()
        if link.get("uri")
    ]
    pages.append({"width": 1800, "height": round(1800 * h / w), "links": links, "text": " ".join(page.get_text().split())})

(root / "src/site/resume.json").write_text(json.dumps({"pages": pages}, indent=2, ensure_ascii=False) + "\n", encoding="utf8")
print(f"Added {len(pages)} page(s) with {sum(len(p['links']) for p in pages)} links.")
