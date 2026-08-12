import json
from pathlib import Path
from PIL import Image, ImageOps


ROOT = Path(r"D:\workspace\BJ-studio\output\flatlay-pilot-20260805\05-hood-down-h1")
manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
out_dir = ROOT / "surface-inputs"
out_dir.mkdir(parents=True, exist_ok=True)

for item in manifest["jobs"]:
    if item.get("stage") != "gpt" or item.get("state") != "success" or not item.get("output", {}).get("file"):
        continue
    source_path = Path(item["output"]["file"])
    output_path = out_dir / f"{item['id']}.jpg"
    with Image.open(source_path) as source:
        image = ImageOps.exif_transpose(source).convert("RGB")
        image.save(output_path, "JPEG", quality=96, optimize=True, progressive=True, subsampling=0)
    print(f"{item['id']}|{output_path}|{output_path.stat().st_size}")
