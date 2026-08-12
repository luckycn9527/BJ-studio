import json
import sys
from pathlib import Path

from PIL import Image, ImageOps


RUN_ROOT = Path(r"D:\workspace\BJ-studio\output\flatlay-pilot-20260805\06-true-h1-clean")
MANIFEST_PATH = RUN_ROOT / "manifest.json"
selected = set(sys.argv[1].split(",")) if len(sys.argv) > 1 and sys.argv[1] else None

manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
for task in manifest.get("jobs", []):
    if task.get("stage") != "nano" or task.get("state") != "success" or not task.get("output", {}).get("file"):
        continue
    if selected and task.get("id") not in selected:
        continue
    source_path = Path(task["output"]["file"])
    output_path = RUN_ROOT / task["id"] / "nano" / "material-direction-gpt-input.jpg"
    with Image.open(source_path) as source:
        image = ImageOps.exif_transpose(source).convert("RGB")
        image.thumbnail((2400, 3200), Image.Resampling.LANCZOS)
        image.save(output_path, "JPEG", quality=95, optimize=True, progressive=True, subsampling=0)
    print(f"{task['id']}|{output_path}|{output_path.stat().st_size}")

