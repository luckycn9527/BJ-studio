import argparse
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
        OUT_DIR / "products" / "product-knit-top.jpg",
        "高端童装电商商品摄影，一件奶油白撞色圆领针织上衣，平铺正面，袖口和罗纹针织纹理清晰，衣服完整居中，纯白无缝背景，柔和自然投影，不要人物，不要衣架，不要品牌标志，不要文字，不要水印，不要拼图。",
    ),
    (
        OUT_DIR / "products" / "product-cargo-bottom.jpg",
        "高端童装电商商品摄影，一条橄榄绿色轻量机能工装长裤，平铺正面，腰头、膝部结构和双侧立体口袋清晰，商品完整居中，纯白无缝背景，柔和自然投影，不要人物，不要衣架，不要品牌标志，不要文字，不要水印，不要拼图。",
    ),
    (
        OUT_DIR / "products" / "product-quilted-vest.jpg",
        "高端童装电商商品摄影，一件海军蓝菱格轻薄羽绒马甲，平铺正面，拉链、领口和菱格绗线清晰，商品完整居中，纯白无缝背景，柔和自然投影，不要人物，不要衣架，不要品牌标志，不要文字，不要水印，不要拼图。",
    ),
    (
        OUT_DIR / "products" / "product-knit-scarf.jpg",
        "高端童装电商商品摄影，一条酒红色羊毛混纺流苏围巾，整齐平铺成自然环形，针织纹理和流苏清晰，商品完整居中，纯白无缝背景，柔和自然投影，不要人物，不要衣架，不要品牌标志，不要文字，不要水印，不要拼图。",
    ),
    (
        OUT_DIR / "scenes" / "snow-scene.jpg",
        "高端冬季电商广告摄影，一件哑光黑色儿童连帽羽绒服穿在无头儿童尺寸模特架上，内衬有少量青柠绿色，商品完整可见，真实绗线、拉链和口袋，冷调雪地与深色松林背景，清晨自然光，现代克制的商业视觉，商品是画面主体，不要真人，不要脸，不要品牌标志，不要文字，不要水印，不要拼图。",
    ),
    (
        OUT_DIR / "models" / "model-boy-small-front.jpg",
        "虚构AI数字儿童模特资产，约5岁欧美男童形象，不对应任何真实人物，完整全身正面自然站立，浅棕色短发，活力友好，穿无品牌米白色基础卫衣和卡其长裤，双臂自然下垂，纯白无缝摄影棚背景，柔和均匀商拍光线，写实高端童装目录摄影，人物从头到脚完整可见，不要羽绒服，不要文字，不要水印，不要品牌标志，不要拼图。",
    ),
    (
        OUT_DIR / "models" / "model-girl-small-natural.jpg",
        "虚构AI数字儿童模特资产，约6岁欧美女童形象，不对应任何真实人物，完整全身正面自然站立，金棕色齐肩发，自然微笑，穿无品牌浅蓝色基础针织上衣和浅灰长裤，纯白无缝摄影棚背景，柔和均匀商拍光线，写实高端童装目录摄影，人物从头到脚完整可见，不要羽绒服，不要文字，不要水印，不要品牌标志，不要拼图。",
    ),
    (
        OUT_DIR / "models" / "model-boy-middle-pocket.jpg",
        "虚构AI数字儿童模特资产，约9岁欧美男童形象，不对应任何真实人物，完整全身站立，浅棕色短发，运动感，双手轻放裤袋，穿无品牌深灰色基础圆领上衣和橄榄绿长裤，纯白无缝摄影棚背景，柔和均匀商拍光线，写实高端童装目录摄影，人物从头到脚完整可见，不要羽绒服，不要文字，不要水印，不要品牌标志，不要拼图。",
    ),
    (
        OUT_DIR / "models" / "model-girl-middle-side.jpg",
        "虚构AI数字儿童模特资产，约10岁欧美女童形象，不对应任何真实人物，完整全身四十五度侧身站立，浅金色马尾，自然清爽，穿无品牌浅灰色基础上衣和深蓝长裤，纯白无缝摄影棚背景，柔和均匀商拍光线，写实高端童装目录摄影，人物从头到脚完整可见，不要羽绒服，不要文字，不要水印，不要品牌标志，不要拼图。",
    ),
    (
        OUT_DIR / "models" / "model-boy-older-sport.jpg",
        "虚构AI数字儿童模特资产，约13岁欧美男童形象，不对应任何真实人物，完整全身正面站立，深金色短发，克制运动风，穿无品牌深海军蓝基础运动上衣和深灰长裤，纯白无缝摄影棚背景，柔和均匀商拍光线，写实高端童装目录摄影，年龄表现自然，人物从头到脚完整可见，不要羽绒服，不要文字，不要水印，不要品牌标志，不要拼图。",
    ),
    (
        OUT_DIR / "models" / "model-girl-older-urban.jpg",
        "虚构AI数字儿童模特资产，约14岁欧美女童形象，不对应任何真实人物，完整全身自然站立，赤棕色中长发，清爽城市风格，穿无品牌奶油白基础高领上衣和深灰长裤，纯白无缝摄影棚背景，柔和均匀商拍光线，写实高端童装目录摄影，年龄表现自然，人物从头到脚完整可见，不要羽绒服，不要文字，不要水印，不要品牌标志，不要拼图。",
    ),
    (
        OUT_DIR / "models" / "tryon-lime-boy.jpg",
        "虚构AI数字儿童模特试衣成片，约9岁中国男童形象，不对应任何真实人物，穿青柠绿色儿童短款连帽羽绒服，羽绒服颜色、细密横向绗线、黑色拉链、口袋和帽型清晰真实，完整全身正面自然站立，深灰长裤，纯白无缝影棚背景，柔和自然投影，高端电商主图摄影，年龄适配，手脚结构自然，不要文字，不要水印，不要品牌标志，不要拼图。",
    ),
    (
        OUT_DIR / "scenes" / "studio-gray.jpg",
        "高端童装电商摄影棚空场景，中性浅灰无缝背景墙与地面，柔和大面积侧光，干净自然接触阴影区域，画面中央预留完整儿童模特站立空间，现代克制，写实商业摄影，不要人物，不要服装，不要家具，不要文字，不要水印，不要品牌标志。",
    ),
    (
        OUT_DIR / "scenes" / "city-winter.jpg",
        "高端童装冬季电商拍摄空场景，现代城市冬日步道，远处简洁建筑与少量积雪，柔和阴天自然光，冷灰色调，画面中央预留完整儿童模特站立空间，真实商业摄影，安全整洁，不要人物，不要车辆，不要文字，不要水印，不要品牌标志。",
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
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true", help="Regenerate existing model and product assets.")
    args = parser.parse_args()
    api_key = os.environ.get("ARK_IMAGE_API_KEY")
    if not api_key:
        raise RuntimeError("ARK_IMAGE_API_KEY is not set")
    pending = JOBS if args.force else [(path, prompt) for path, prompt in JOBS if not path.exists()]
    if not pending:
        print("all image assets already exist")
        return
    for index, (path, prompt) in enumerate(pending, start=1):
        path.parent.mkdir(parents=True, exist_ok=True)
        image = generate(api_key, prompt)
        path.write_bytes(image)
        print(f"generated {index}/{len(pending)}: {path.name} ({len(image)} bytes)")
        if index < len(pending):
            time.sleep(1)


if __name__ == "__main__":
    main()
