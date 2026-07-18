import json
import os
import time
import urllib.request
from pathlib import Path


ENDPOINT = "https://ark.cn-beijing.volces.com/api/plan/v3/images/generations"
MODEL = "doubao-seedream-5.0-lite"
OUT_DIR = Path(__file__).resolve().parent / "assets"

JOBS = [
    (
        OUT_DIR / "products" / "jacket-lime.jpg",
        "高端电商商品摄影，一件儿童短款连帽羽绒服，青柠绿色，正面视角，商品完整居中，真实尼龙面料和细密绗线，拉链、口袋、帽型清晰准确，纯白无缝影棚背景，柔和自然投影，写实摄影，画面干净，不要人物，不要模特，不要衣架，不要品牌标志，不要文字，不要水印，不要拼图。",
    ),
    (
        OUT_DIR / "products" / "jacket-cobalt.jpg",
        "高端电商商品摄影，一件儿童中长款连帽羽绒服，湖蓝色，正面视角，商品完整居中，真实尼龙面料和立体绗线，拉链、口袋、帽型清晰准确，纯白无缝影棚背景，柔和自然投影，写实摄影，画面干净，不要人物，不要模特，不要衣架，不要品牌标志，不要文字，不要水印，不要拼图。",
    ),
    (
        OUT_DIR / "products" / "jacket-coral.jpg",
        "高端电商商品摄影，一件儿童蓬松短款连帽羽绒服，珊瑚红色，正面视角，商品完整居中，真实防风面料和均匀绗线，拉链、口袋、帽型清晰准确，纯白无缝影棚背景，柔和自然投影，写实摄影，画面干净，不要人物，不要模特，不要衣架，不要品牌标志，不要文字，不要水印，不要拼图。",
    ),
    (
        OUT_DIR / "products" / "jacket-night.jpg",
        "高端电商商品摄影，一件儿童户外机能连帽羽绒服，哑光黑色，内衬有少量青柠绿色，正面视角，商品完整居中，真实尼龙面料和精细绗线，拉链、口袋、帽型清晰准确，纯白无缝影棚背景，柔和自然投影，写实摄影，画面干净，不要人物，不要模特，不要衣架，不要品牌标志，不要文字，不要水印，不要拼图。",
    ),
    (
        OUT_DIR / "scenes" / "snow-scene.jpg",
        "高端冬季电商广告摄影，一件哑光黑色儿童连帽羽绒服穿在无头儿童尺寸模特架上，内衬有少量青柠绿色，商品完整可见，真实绗线、拉链和口袋，冷调雪地与深色松林背景，清晨自然光，现代克制的商业视觉，商品是画面主体，不要真人，不要脸，不要品牌标志，不要文字，不要水印，不要拼图。",
    ),
]


def generate(api_key: str, prompt: str) -> bytes:
    body = json.dumps(
        {
            "model": MODEL,
            "prompt": prompt,
            "size": "2K",
            "response_format": "url",
            "watermark": False,
        },
        ensure_ascii=False,
    ).encode("utf-8")
    request = urllib.request.Request(
        ENDPOINT,
        data=body,
        method="POST",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
    )
    with urllib.request.urlopen(request, timeout=180) as response:
        payload = json.loads(response.read().decode("utf-8"))
    item = payload["data"][0]
    if "url" in item:
        with urllib.request.urlopen(item["url"], timeout=180) as image_response:
            return image_response.read()
    if "b64_json" in item:
        import base64

        return base64.b64decode(item["b64_json"])
    raise RuntimeError("Image response did not include url or b64_json")


def main():
    api_key = os.environ.get("ARK_IMAGE_API_KEY")
    if not api_key:
        raise RuntimeError("ARK_IMAGE_API_KEY is not set")
    for index, (path, prompt) in enumerate(JOBS, start=1):
        path.parent.mkdir(parents=True, exist_ok=True)
        image = generate(api_key, prompt)
        path.write_bytes(image)
        print(f"generated {index}/{len(JOBS)}: {path.name} ({len(image)} bytes)")
        if index < len(JOBS):
            time.sleep(1)


if __name__ == "__main__":
    main()
