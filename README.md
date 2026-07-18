# BJ Studio

雪中飞 KID 电商 AI 视觉内容生产中台原型。

本仓库包含生产端、独立管理后台、演示数据闭环、Ark 图片生成脚本，以及项目计划书和汇报版文档。当前版本为静态原型 Demo，不包含真实后端服务。

## 功能范围

- 工作台与任务中心
- 生成字段配置与任务模拟
- AI 候选图人工审核
- 成品资产检索、血缘追溯、复用与渠道交付
- 模板中心、品牌规范和数据看板
- 独立管理后台
- 渠道、工作流和模板配置同步

## 本地运行

在仓库根目录执行：

```powershell
python -m http.server 8765 --directory prototype
```

然后访问：

- 生产端：http://127.0.0.1:8765/index.html
- 成品资产：http://127.0.0.1:8765/index.html?view=assets
- 管理后台：http://127.0.0.1:8765/admin.html

## 图片生成

演示图片由 `prototype/generate_ark_assets.py` 通过 Ark 图像生成服务生成。脚本只从环境变量读取密钥：

```powershell
$env:ARK_IMAGE_API_KEY="your-api-key"
python prototype/generate_ark_assets.py
```

不要将 API Key 写入代码或提交到仓库。
