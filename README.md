# Haikus for Codespaces + TG 短视频机器人

这是一个基于 Node.js + Express + EJS 的示例应用，页面展示了一组关于 Mona 的俳句，并新增了一句话生成短视频的体验：

- **网页端**：输入一句话，调用 `/api/generate-video` 生成 5 秒竖屏 MP4 并直接预览/下载。
- **Telegram Bot**：配置 `TELEGRAM_BOT_TOKEN` 后，使用 `/video` 或 `/v` 指令即可触发同样的视频生成流程。

> 说明：短视频生成依赖 `@ffmpeg-installer/ffmpeg`、`fluent-ffmpeg` 和 `node-telegram-bot-api`，在离线环境中需要提前安装依赖后再运行。

## 本地运行

```bash
npm install
npm run start
```

- 服务默认监听 `http://localhost:3000`。
- 需要在环境变量中提供 `TELEGRAM_BOT_TOKEN` 才会启动机器人。

## 生成接口

- `POST /api/generate-video`
  - Body: `{ "prompt": "一句话描述" }`
  - Response: `{ "videoUrl": "/generated/<file>.mp4" }`

生成的视频会落地在 `public/generated` 目录并通过静态资源直接访问。
