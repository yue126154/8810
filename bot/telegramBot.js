const fs = require('fs');
const TelegramBot = require('node-telegram-bot-api');
const { generateShortVideo } = require('../services/videoGenerator');

function startTelegramBot(token) {
  if (!token) {
    return null;
  }

  const bot = new TelegramBot(token, { polling: true });

  bot.onText(/\/(video|v) (.+)/i, async (msg, match) => {
    const chatId = msg.chat.id;
    const prompt = match && match[2] ? match[2].trim() : '';
    if (!prompt) {
      bot.sendMessage(chatId, '请在指令后添加描述，例如 /video 萌宠在阳光下打滚');
      return;
    }

    bot.sendChatAction(chatId, 'upload_video');
    try {
      const { publicPath, filePath } = await generateShortVideo(prompt);
      const caption = `一句话短视频：${prompt}\n\nWeb 预览: ${publicPath}`;
      const stream = fs.createReadStream(filePath);
      await bot.sendVideo(chatId, stream, { caption });
    } catch (error) {
      console.error('发送短视频失败', error);
      bot.sendMessage(chatId, '生成短视频时出现问题，请稍后再试。');
    }
  });

  bot.on('message', (msg) => {
    if (msg.text && !msg.text.startsWith('/video') && !msg.text.startsWith('/v ')) {
      bot.sendMessage(msg.chat.id, '发送 /video 你的创意 一句话即可生成短视频。');
    }
  });

  return bot;
}

module.exports = { startTelegramBot };
