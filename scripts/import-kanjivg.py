"""Convert the pinned KanjiVG release tarball to Shiori's CC BY-SA data."""
import gzip
import json
import re
import sys
import tarfile
import xml.etree.ElementTree as ET
from pathlib import Path

RELEASE = "kanjivg-r20250816"
OUTPUT = Path(__file__).resolve().parents[1] / "src/data/kanjivg"
SVG = "{http://www.w3.org/2000/svg}"
KVG = "{http://kanjivg.tagaini.net}"
dataset = {}
with tarfile.open(sys.argv[1]) as archive:
    for member in archive:
        match = re.fullmatch(rf"{RELEASE}/kanji/([0-9a-f]{{5,6}}(?:-[\w-]+)?)\.svg", member.name)
        if not match:
            continue
        xml = archive.extractfile(member).read()
        # The release includes an internal DTD. Only parse the SVG element.
        root = ET.fromstring(xml[xml.index(b"<svg "):].replace(b"<svg ", b'<svg xmlns:kvg="http://kanjivg.tagaini.net" ', 1))
        groups = list(root.findall(f"{SVG}g"))
        if len(groups) < 2:
            continue
        geometry, numbers = groups[:2]
        paths = [path.attrib["d"] for path in geometry.iter(f"{SVG}path")]
        if not paths or any(not re.fullmatch(r"[Mm][MmLlHhVvCcSsQqTtAaZz0-9.,+\s-]*", path) for path in paths):
            continue
        components = set()
        radical = None
        character = chr(int(match[1].split("-")[0], 16))
        for group in geometry.iter(f"{SVG}g"):
            element = group.get(KVG + "element")
            if element and element != character:
                components.add(element)
            if element and group.get(KVG + "radical") in {"general", "tradit"}:
                radical = radical or element
        positions = {}
        for label in numbers.iter(f"{SVG}text"):
            matrix = label.get("transform", "").removeprefix("matrix(").removesuffix(")").split()
            if len(matrix) == 6 and (label.text or "").isdigit():
                positions[int(label.text)] = [float(matrix[4]), float(matrix[5])]
        dataset[match[1]] = {
            "paths": paths,
            "numbers": [positions.get(i + 1) for i in range(len(paths))],
            "radical": radical,
            "components": sorted(components),
        }
    (OUTPUT / "COPYING").write_bytes(archive.extractfile(f"{RELEASE}/COPYING").read())
(OUTPUT / "strokes.json.gz").write_bytes(gzip.compress(
    json.dumps(dataset, ensure_ascii=False, separators=(",", ":"), sort_keys=True).encode(),
    mtime=0,
))
print(f"Imported {len(dataset)} KanjiVG forms.")
