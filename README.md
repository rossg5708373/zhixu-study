# 知序 · 个人学情档案

中文学生学习档案网站，使用 React、Vinext、Cloudflare Worker、D1 和 R2。

## 功能

- 课程资料：教材学年绑定、780 册人教社教材索引与官方封面、个人资料上传和分类。
- 教材导读：七年级上册数学、英语章节导读，《观沧海》公版原文；其他教材提供官方全文入口。并非完整全学科教材库。
- 错题库：图片或文字整理、人工核对、学科 / 年级 / 日期筛选、去重。
- 学情：至少 30 道当前学年有效错题才开放分析；知识点至少 5 次练习再显示估计值。
- 每日打卡：间隔复习、变式选择题、学习目标与练习时间预算。
- 7 步新手教程与右上角帮助入口；学生账号、密码确认、恢复码和资料导出。

## 安装和本地启动

推荐 Node.js 24 或更高版本，使用 npm。源码包不含可再安装的 `node_modules`。

```sh
npm ci
npm run dev
```

首次打开 http://127.0.0.1:5173/ 可浏览示例档案。新注册学生账号不依赖 ChatGPT。使用原 Cloudflare 开发模式时，先运行 npm run build，再使用 Wrangler 将 drizzle/0001.sql 应用到本地 D1。也可采用下述不依赖 Cloudflare 的独立部署方式。

## 独立服务器部署（无需 ChatGPT / Cloudflare）

需要 Node.js 24+，无需外部数据库服务，使用本地 SQLite 和附件目录：

```sh
npm ci
npm run build:standalone
npm run start:standalone
```

本地访问 http://localhost:3000 。服务器会首次初始化 data/zhixu.sqlite，并将附件写入 data/uploads/。公开部署必须配置 PUBLIC_ORIGIN 为准确的 HTTPS 网站地址，并由反向代理终止 TLS；登录 Cookie 带 Secure 标记。请持久化并定期备份整个 data 目录，不能只备份正在写入的 SQLite 主文件。

支持 Docker：

```sh
docker build -t zhixu-study .
docker run -d --name zhixu -p 127.0.0.1:3000:3000 -e PUBLIC_ORIGIN=https://study.example.com -v zhixu-data:/data zhixu-study
```

这里的 study.example.com 是占位符，必须换成你实际控制的域名。反向代理将 HTTPS 请求转发到 127.0.0.1:3000。仅在代理清理并重新设置 X-Forwarded-For、且应用端口不直接暴露给外网时设置 TRUST_PROXY=1。默认不信任客户端提供的身份或 IP 头。

此部署支持独立账号、密码恢复、资料上传、错题与 AI；不使用原平台身份头。旧版 Sites 数据不会自动搬到新服务器，原站旧档案迁移仍需在原站完成；本版本没有自动导入学生云端数据库的功能。教材封面和字体默认仍引用远程资源，来源见第三方说明。

## 检查与构建

```sh
npm test
npm run typecheck
npm run build
```

测试覆盖教材精确匹配、学习计划、间隔复习、注册登录、恢复码、数据持久化和用户隔离。外部 AI 的效果需要自行配置有效密钥测试。

## 部署前须知

本项目不是 GitHub Pages 静态站点。服务端需要 D1（绑定 `DB`）和 R2（绑定 `BUCKET`），数据库迁移在 `drizzle/0001.sql`。

`.openai/hosting.json` 中项目 ID 已替换为 `YOUR_SITES_PROJECT_ID`；使用 Sites 部署时须注册自己的项目并填写 ID。原网站的部署身份和运行数据没有包含在开源版本中。

新账号使用独立用户名密码及 HttpOnly 会话。Sites 上的旧档案迁移才需要原平台身份；独立服务器模式始终删除来自访客的身份头。

## AI

在网页设置填写服务商、模型和 API Key。支持通义千问北京地域、DeepSeek 文字接口、OpenAI 接口。密钥仅存当前页面内存；服务器转发但不写入档案。图片识别需要视觉模型，PDF 支持保存，整理时需摘录文字。调用按服务商规则计费。

## 素材

本地原创图标在 `public/favicon.svg`；页面装饰由 CSS 和 Lucide 绘制。教材索引在 `lib/textbooks.json`，导读在 `lib/catalog.ts`。默认使用官方远程封面与 Google Fonts。

需要本地存档时可运行：

```sh
node scripts/download-assets.mjs external-assets
```

脚本保存 780 张封面、Google Fonts 当前返回的字体文件、CSS，以及含下载结果和 SHA-256 的 `manifest.json`。素材目录默认不提交 Git。下载后的文件不会自动改写网站资源地址。完整教材正文仍通过官方入口阅读。

## 学习模型边界

30 道是产品初始阈值，并非已验证的测量学标准。估计分数使用最近最多 20 次变式练习的平滑正确率，不是考试成绩预测。复习间隔为 1、3、7、14、30、60 天，正确延长、错误缩短。目标周期影响建议题量，但不承诺提分。

## 许可

原创代码采用 [MIT](LICENSE)。第三方教材、字体、依赖与上游代码见 [第三方说明](THIRD_PARTY_NOTICES.md)。不要将教材图片或正文误认为 MIT 授权内容。
