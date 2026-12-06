#!/usr/bin/env python3
"""Generate Android legacy and adaptive launcher icons from the approved Kaaba artwork."""
import base64, re
from io import BytesIO
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
svg = (ROOT / "icon.svg").read_text(encoding="utf-8")
match = re.search(r"data:image/jpeg;base64,([^\"']+)", svg)
if not match:
    raise SystemExit("Embedded Kaaba artwork not found in icon.svg")
source = Image.open(BytesIO(base64.b64decode(match.group(1)))).convert("RGB")

res = ROOT / "android" / "app" / "src" / "main" / "res"
# Legacy launcher icons for pre-adaptive Android launchers.
for density, size in {"mdpi":48,"hdpi":72,"xhdpi":96,"xxhdpi":144,"xxxhdpi":192}.items():
    folder = res / f"mipmap-{density}"
    folder.mkdir(parents=True, exist_ok=True)
    icon = source.resize((size,size), Image.Resampling.LANCZOS)
    icon.save(folder / "ic_launcher.png", optimize=True)
    icon.save(folder / "ic_launcher_round.png", optimize=True)

# Remove the green field from the foreground so Android's system mask can shape it.
rgba = source.convert("RGBA")
px = rgba.load()
for y in range(rgba.height):
    for x in range(rgba.width):
        r,g,b,a = px[x,y]
        # Green background is strongly green-dominant; keep gold and black Kaaba details.
        if g > r * 1.22 and g > b * 1.18 and g > 55:
            px[x,y] = (r,g,b,0)
# Keep only the Kaaba with generous adaptive-icon safe-zone padding.
bbox = rgba.getbbox()
if bbox:
    rgba = rgba.crop(bbox)
rgba.thumbnail((276,276), Image.Resampling.LANCZOS)
foreground = Image.new("RGBA",(432,432),(0,0,0,0))
foreground.alpha_composite(rgba,((432-rgba.width)//2,(432-rgba.height)//2))
drawable = res / "drawable"
drawable.mkdir(parents=True,exist_ok=True)
foreground.save(drawable / "ic_launcher_foreground.png", optimize=True)
(res / "values").mkdir(parents=True,exist_ok=True)
(res / "values" / "ic_launcher_background.xml").write_text(
    '<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">#0AA934</color></resources>\n',
    encoding="utf-8")
adaptive = res / "mipmap-anydpi-v26"
adaptive.mkdir(parents=True,exist_ok=True)
xml = '''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground"/>
</adaptive-icon>
'''
(adaptive / "ic_launcher.xml").write_text(xml,encoding="utf-8")
(adaptive / "ic_launcher_round.xml").write_text(xml,encoding="utf-8")
print("Generated Kaaba launcher icons for 5 densities and Android adaptive icons.")
