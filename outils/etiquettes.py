"""Génère les QR codes PNG et la planche A4.
Usage : etiquettes.py [premier] [dernier] [dossier]   (par défaut 1 24 etiquettes)
Besoin de : pip install qrcode[pil] reportlab"""
import sys
from pathlib import Path
import qrcode
from reportlab.lib.colors import HexColor, black
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

BASE = "https://valentine-brocante.github.io"  # NE JAMAIS CHANGER une fois les étiquettes imprimées
R = Path(__file__).resolve().parent.parent
a, b = (int(x) for x in (sys.argv[1:3] or (1, 24)))
D = Path(sys.argv[3]) if len(sys.argv) > 3 else R / "etiquettes"
(D / "qr").mkdir(parents=True, exist_ok=True)
for n, f in (("Caslon", "libre-caslon-display-400"), ("Sen", "sen-400"), ("SenB", "sen-600")):
    pdfmetrics.registerFont(TTFont(n, str(R / f"outils/polices/{f}.ttf")))

W, H, COLS, ROWS, QR = 62 * mm, 69 * mm, 3, 4, 36 * mm
X0, Y0 = (A4[0] - COLS * W) / 2, (A4[1] - ROWS * H) / 2
gris, terre = HexColor("#9a9a9a"), HexColor("#7c3819")
c = canvas.Canvas(str(D / f"planche-etiquettes-{a:02d}-a-{b:02d}.pdf"), pagesize=A4)
c.setTitle("Valentine Brocante - étiquettes")


def etiquette(x, y, n):
    cx, haut = x + W / 2, y + H
    c.setStrokeColor(gris); c.setLineWidth(.4); c.setDash(3, 2); c.rect(x, y, W, H)  # traits de coupe
    c.setDash(); c.setLineWidth(.8); c.circle(cx, haut - 6 * mm, 2.5 * mm)  # trou pour la ficelle
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_Q, box_size=24, border=4)
    q.add_data(f"{BASE}/objet-{n:02d}/"); q.make(fit=True)
    q.make_image().save(D / "qr" / f"objet-{n:02d}.png")
    m = q.modules; t = QR / len(m); qx, qy = cx - QR / 2, haut - 14 * mm - QR
    c.setFillColor(black); p = c.beginPath()
    for i, ligne in enumerate(m):  # QR vectoriel, net à l'impression
        j = 0
        while j < len(ligne):
            k = j
            while k < len(ligne) and ligne[k]: k += 1
            if k > j: p.rect(qx + j * t, qy + QR - (i + 1) * t, (k - j) * t, t * 1.01)
            j = k + 1
    c.drawPath(p, stroke=0, fill=1)
    c.setFillColor(terre); c.setFont("Caslon", 15); c.drawString(x + 4 * mm, haut - 9 * mm, f"N° {n:02d}")
    c.setFont("Caslon", 14); c.drawCentredString(cx, qy - 8.2 * mm, "L'histoire de l'objet")
    c.setFillColor(black); c.setFont("SenB", 9.5); c.drawCentredString(cx, qy - 12.6 * mm, "à vendre — scannez-moi")
    c.setFont("Sen", 6.8); c.drawCentredString(cx, qy - 16 * mm, "The story of this piece, for sale — scan me")


for i, n in enumerate(range(a, b + 1)):
    if i and i % (COLS * ROWS) == 0: c.showPage()
    k = i % (COLS * ROWS)
    etiquette(X0 + (k % COLS) * W, Y0 + (ROWS - 1 - k // COLS) * H, n)
c.save()
print(f"{b - a + 1} étiquettes")
