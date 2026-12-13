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

首次打开 http://127.0.0.1:5173/ 可浏览示例档案。要测试真实注册和保存：

1. 首先运行 `npm run build`，生成本地 Worker 配置。
2. 在另一个终端初始化本地 D1（仅首次需要）：

```sh
npx wrangler d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001.sql
```

开发和迁移使用相同的 `.wrangler/state` 存储目录。请保留此本机数据目录，但不要将它提交到公开仓库。

3. 在浏览器打开 http://127.0.0.1:5173/signin-with-chatgpt ，建立仅本机开发用的模拟平台身份，然后在页面内注册学生账号。

本地身份插件仅限回环地址和开发模式，不是线上身份认证服务。不要将开发服务器暴露到公网。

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

服务端依赖可信网关注入的 `oai-authenticated-user-id`；若迁移到普通 Cloudflare Worker，必须实现等效的可信身份验证，清除外部伪造身份头，再传给应用。不能仅部署 Worker 并允许客户端自行填写身份头。每个学生用户名位于平台身份的作用域内。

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
