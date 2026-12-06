#!/usr/bin/env python3
"""Install the approved Kaaba artwork as the native Android launcher icon."""
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
res = root / "android" / "app" / "src" / "main" / "res"
drawable = res / "drawable"
drawable.mkdir(parents=True, exist_ok=True)
vector = """<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp"
    android:viewportWidth="500" android:viewportHeight="500">
    <path android:fillColor="#0AA934" android:pathData="M0,0h500v500h-500z"/>
    <path android:fillColor="#087B2B" android:fillAlpha="0.65" android:pathData="M64,366 L250,453 L430,366 L430,390 L250,480 L64,390z"/>
    <path android:fillColor="#211E1E" android:pathData="M64,133 L250,44 L430,133 L430,366 L250,453 L64,366z"/>
    <path android:fillColor="#F5D66F" android:pathData="M64,181 L250,270 L430,181 L430,214 L250,303 L64,214z"/>
    <path android:fillColor="#C99B32" android:pathData="M64,195 L250,284 L430,195 L430,214 L250,303 L64,214z"/>
    <path android:fillColor="#FFF0A8" android:pathData="M64,181 L250,270 L430,181 L430,194 L250,283 L64,194z"/>
    <path android:fillColor="#F6DF91" android:pathData="M64,244 L107,265 L107,281 L64,260z M135,278 L178,299 L178,315 L135,294z M213,317 L250,335 L287,317 L287,333 L250,352 L213,333z M322,299 L365,278 L365,294 L322,315z M393,265 L430,244 L430,260 L393,281z"/>
    <path android:fillColor="#E7BD55" android:pathData="M118,263 L125,276 L118,283 L112,270z M191,302 L198,315 L191,322 L185,309z M309,309 L315,296 L322,303 L316,316z M375,270 L382,257 L388,264 L381,277z"/>
</vector>
"""
(drawable / "ic_launcher.xml").write_text(vector, encoding="utf-8")

manifest = root / "android" / "app" / "src" / "main" / "AndroidManifest.xml"
text = manifest.read_text(encoding="utf-8")
text, icon_count = re.subn(r'android:icon="@[^"]+"', 'android:icon="@drawable/ic_launcher"', text, count=1)
text, round_count = re.subn(r'android:roundIcon="@[^"]+"', 'android:roundIcon="@drawable/ic_launcher"', text, count=1)
if icon_count != 1:
    raise SystemExit("Could not find the application android:icon attribute")
if round_count == 0:
    text = text.replace('android:icon="@drawable/ic_launcher"', 'android:icon="@drawable/ic_launcher" android:roundIcon="@drawable/ic_launcher"', 1)
manifest.write_text(text, encoding="utf-8")
print("Installed the Kaaba vector launcher icon and updated AndroidManifest.xml.")
