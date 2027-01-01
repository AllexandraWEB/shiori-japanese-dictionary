"""Build the supplemental kanji catalog from pinned Kanji Alive and Unihan files."""
import csv
import gzip
import json
import sys
import unicodedata
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "src/data/kanji-reference/catalog.json.gz"
readings = {"kMandarin": "Mandarin", "kHangul": "Korean", "kVietnamese": "Vietnamese"}
with gzip.open(ROOT / "src/data/kanjivg/strokes.json.gz", "rt") as source:
    kanji = {chr(int(key, 16)) for key in json.load(source) if "-" not in key}
catalog = {}
with zipfile.ZipFile(sys.argv[1]) as archive:
    for line in archive.read("Unihan_Readings.txt").decode().splitlines():
        if not line.startswith("U+"):
            continue
        code, field, value = line.split("\t")
        character = chr(int(code[2:], 16))
        if field in readings and character in kanji:
            value = " ".join(dict.fromkeys(item.split(":")[0] for item in value.split()))
            catalog.setdefault(character, {}).setdefault("readings", {})[readings[field]] = value

with open(sys.argv[2], encoding="utf-8-sig", newline="") as source:
    for row in csv.DictReader(source):
        character = row["kanji"]
        radical = unicodedata.normalize("NFKC", row["radical"])
        entry = catalog.setdefault(character, {})
        entry["videoName"] = row["kname"]
        if radical and row["rad_stroke"].isdigit():
            entry["radical"] = {
                "symbol": radical, "name": row["rad_name_ja"],
                "meaning": row["rad_meaning"], "strokes": int(row["rad_stroke"]),
            }

OUTPUT.write_bytes(gzip.compress(
    json.dumps(catalog, ensure_ascii=False, separators=(",", ":"), sort_keys=True).encode(),
    mtime=0,
))
