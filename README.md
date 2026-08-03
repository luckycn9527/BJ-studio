# BJ Studio

雪中飞 KID 电商 AI 视觉内容生产中台原型。

本仓库包含生产端、独立管理后台、演示数据闭环、Kie.ai 图片生成代理、Ark 图片生成脚本，以及项目计划书和汇报版文档。白底图和模特上身图已接入 Kie.ai Nano Banana，其余生图类型仍使用原型模拟数据。

## 功能范围

- 工作台、任务和单品与成品主路径
- 单品库下拉多选、按部位分类和真实白底源图预览
- 新建任务上传原图，支持即时缩略图预览并写入任务血缘
- 白底图、模特上身图通过 Kie.ai Nano Banana Edit 实时生成
- 其余生成类型保留原型任务模拟
- 成品资产检索、血缘追溯、复用与渠道交付
- 管理后台中的模板、品牌规范、渠道和工作流配置

首版生产流程为：选择单品与源图 → 锁定图片类型和模板 → 按单品生成 → 创建渠道交付包 → 交付确认后归档。人工审核中心和数据看板保留在代码中作为后续扩展，不进入首版主导航。

## 本地运行

需要 Node.js 18 或更高版本。在仓库根目录复制环境变量示例：

```powershell
Copy-Item .env.example .env
```

编辑 `.env`，填入从 Kie.ai 获取的 API Key：

```dotenv
KIE_API_KEY=your_kie_api_key
TRUST_PROXY=false
HOST=127.0.0.1
PORT=8765
```

启动原型和服务端代理：

```powershell
npm start
```

然后访问：

- 生产端：http://127.0.0.1:8765/index.html
- 成品资产：http://127.0.0.1:8765/index.html?view=assets
- 管理后台：http://127.0.0.1:8765/admin.html

若未配置 `KIE_API_KEY`，页面仍可浏览，但白底图和模特上身图会显示“接口未配置”，且不会创建生成任务。

## Kie.ai 接入范围

- 模型：`google/nano-banana-edit`
- 实时功能：商品白底图、欧美童模上身图
- 白底图输入：1–6 张商品参考图，一次操作分别创建正面、侧面、背面 3 张白底图
- 模特上身图输入：最多 4 张商品参考图 + 1 张欧美童模图 + 1 张姿势图
- 输出：白底图每个 SKU 创建 3 个视角任务，模特上身图每个 SKU 创建 1 个任务；结果直接回显到工作台并写入交付成品
- 密钥：只由 `server.mjs` 从服务器环境读取，不写入浏览器代码

接口流程为：上传参考图到 Kie.ai 临时文件服务 → 创建 Nano Banana Edit 任务 → 每 3 秒查询任务状态 → 回显成功图片或显示失败原因。

## 服务器部署

接入真实 API 后不再是纯静态网站。服务器运行需要：

```text
server.mjs
package.json
.env                 # 只放服务器，禁止提交 Git
prototype/
└─ 全部文件
```

在服务器设置 `HOST=127.0.0.1` 和 `TRUST_PROXY=true`，用进程管理器长期运行 `npm start`，再由可信的 Nginx 将站点路径反向代理到 `http://127.0.0.1:8765`。`TRUST_PROXY` 仅应在应用只接受该反向代理流量时开启。部署完成后访问：

- 生产端：`https://你的域名/`
- 管理后台：`https://你的域名/admin.html`

服务器应使用 HTTPS。当前代理包含基础频率限制，但面向公网正式运营前仍应接入登录鉴权、用户配额和用量告警，防止 API 额度被滥用。

## 图片生成

演示图片由 `prototype/generate_ark_assets.py` 通过 Ark 图像生成服务生成。脚本只从环境变量读取密钥：

```powershell
$env:ARK_IMAGE_API_KEY="your-api-key"
python prototype/generate_ark_assets.py
```

不要将 API Key 写入代码或提交到仓库。
