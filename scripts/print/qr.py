"""Return an SVG path for a public catalogue URL using ReportLab's QR encoder."""
import json
import sys
from urllib.parse import urlparse
from reportlab.graphics.barcode import qrencoder as encoder

url = sys.argv[1]
assert urlparse(url).scheme == "https"
assert urlparse(url).netloc == "ivan-beneda.vezen.chatgpt.site"
code = encoder.QRCode(None, encoder.QRErrorCorrectLevel.M)
code.addData(url)
code.make()
size = code.getModuleCount()
runs = []
for y in range(size):
    x = 0
    while x < size:
        if not code.isDark(y, x):
            x += 1
            continue
        start = x
        while x < size and code.isDark(y, x):
            x += 1
        runs.append(f"M{start + 4} {y + 4}h{x - start}v1H{start + 4}z")
print(json.dumps([size + 8, "".join(runs)]))
