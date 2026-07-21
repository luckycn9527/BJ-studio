# BJ Studio

雪中飞 KID 电商 AI 视觉内容生产中台原型。

本仓库包含生产端、独立管理后台、演示数据闭环、Ark 图片生成脚本，以及项目计划书和汇报版文档。当前版本为静态原型 Demo，不包含真实后端服务。

## 功能范围

- 工作台、任务和单品与成品主路径
- 单品库下拉多选、按部位分类和真实白底源图预览
- 新建任务上传原图，支持即时缩略图预览并写入任务血缘
- 生成字段配置与任务模拟（每个选中单品内部固定至少生成 3 件）
- 成品资产检索、血缘追溯、复用与渠道交付
- 管理后台中的模板、品牌规范、渠道和工作流配置

首版生产流程为：选择单品与源图 → 锁定图片类型和模板 → 按单品生成 → 创建渠道交付包 → 交付确认后归档。人工审核中心和数据看板保留在代码中作为后续扩展，不进入首版主导航。

## 本地运行

在仓库根目录执行：

```powershell
python -m http.server 8765 --directory prototype
```

然后访问：

- 生产端：http://127.0.0.1:8765/index.html
- 成品资产：http://127.0.0.1:8765/index.html?view=assets
- 管理后台：http://127.0.0.1:8765/admin.html

## 服务器部署

这是一个无需构建的纯静态网站。最省事的方式是把整个 `prototype/` 目录复制到 Nginx、Apache、宝塔静态站点或对象存储的网站根目录。

服务器运行时真正需要的内容为：

```text
prototype/
├─ index.html
├─ styles.css
├─ app.js
├─ demo-store.js
├─ lucide.min.js
├─ admin.html
├─ admin.css
├─ admin.js
└─ assets/
   ├─ models/
   ├─ products/
   └─ scenes/
```

`generate_ark_assets.py` 和 `generate_white_product_fallbacks.py` 仅用于重新生成演示图片，部署网站时可以不复制。

例如将上述文件放到 `/var/www/bj-studio/` 后，可将 Nginx 站点根目录指向该目录，并把默认首页设置为 `index.html`。部署完成后访问：

- 生产端：`https://你的域名/index.html`
- 管理后台：`https://你的域名/admin.html`

不要直接双击本地 HTML 文件运行，应通过 HTTP 或 HTTPS 访问，以保证页面存储、管理后台和图片资源正常工作。

## 图片生成

演示图片由 `prototype/generate_ark_assets.py` 通过 Ark 图像生成服务生成。脚本只从环境变量读取密钥：

```powershell
$env:ARK_IMAGE_API_KEY="your-api-key"
python prototype/generate_ark_assets.py
```

不要将 API Key 写入代码或提交到仓库。
