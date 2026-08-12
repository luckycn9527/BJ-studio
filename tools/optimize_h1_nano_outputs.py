import json
from pathlib import Path
from PIL import Image, ImageOps


ROOT = Path(r"D:\workspace\BJ-studio\output\flatlay-pilot-20260805\05-hood-down-h1")
MANIFEST = ROOT / "manifest.json"
manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))

for task in manifest["jobs"]:
    if task.get("stage") != "nano" or task.get("state") != "success" or not task.get("output", {}).get("file"):
        continue
    source_path = Path(task["output"]["file"])
    output_path = source_path.parent / "result-gpt-input.jpg"
    with Image.open(source_path) as source:
        image = ImageOps.exif_transpose(source).convert("RGB")
        image.thumbnail((2400, 3200), Image.Resampling.LANCZOS)
        image.save(output_path, "JPEG", quality=90, optimize=True, progressive=True, subsampling=0)
    print(f"{task['id']}|{output_path}|{output_path.stat().st_size}")
