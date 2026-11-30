"""Assemble le site publié : pages objet-01 à objet-99 + photos allégées.
Lancé automatiquement par GitHub à chaque modification. Usage : construire.py [dossier_sortie]"""
import json, re, shutil, subprocess, sys
from pathlib import Path
from PIL import Image, ImageOps
try:
    from pillow_heif import register_heif_opener
    register_heif_opener()
except ImportError:
    pass

R = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else R / "dist")
shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree(R / "site", OUT)
(OUT / "objet.html").unlink()
modele = (R / "site/objet.html").read_text("utf-8")
for n in range(1, 100):
    d = OUT / f"objet-{n:02d}"
    d.mkdir()
    (d / "index.html").write_text(modele.replace("{{NUM}}", f"{n:02d}"), "utf-8")


def date(f):
    """Date du dernier envoi : si deux fichiers visent la même photo, le plus récent gagne."""
    r = subprocess.run(["git", "log", "-1", "--format=%ct", "--", str(f)], cwd=R, capture_output=True, text=True)
    return int(r.stdout.strip() or f.stat().st_mtime)


index, source = {}, {}
(OUT / "photos").mkdir()
for f in sorted((R / "photos").iterdir(), key=lambda p: (date(p), p.name)):
    if f.suffix.lower() not in (".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"):
        continue
    cle = f.stem.strip().lower()
    m = re.match(r"^objet[-_ ]*0*(\d+)[-_ (]+0*(\d+)\)?$", cle)
    if m:
        cle = f"objet-{int(m[1]):02d}-{int(m[2])}"
    try:
        im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
    except Exception as e:  # une photo abîmée ne doit pas bloquer le site
        print(f"::warning::Photo illisible, ignorée : {f.name} ({e})")
        continue
    nom = re.sub(r"[^a-z0-9-]+", "-", cle)
    ver = date(f)
    index[cle] = {}
    for k, t in (("grande", 1400), ("petite", 600)):
        c = im.copy()
        c.thumbnail((t, t), Image.LANCZOS)
        c.save(OUT / "photos" / f"{nom}-{k}.jpg", quality=82, optimize=True, progressive=True)  # sans EXIF ni GPS
        index[cle][k] = f"{nom}-{k}.jpg?v={ver}"
(OUT / "photos/index.json").write_text(json.dumps(index), "utf-8")
print(f"Site prêt : 99 pages, {len(index)} photos")
