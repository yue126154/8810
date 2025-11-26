let express = require('express');
let app = express();
let ejs = require('ejs');
const haikus = require('./haikus.json');
const { generateShortVideo } = require('./services/videoGenerator');
const { startTelegramBot } = require('./bot/telegramBot');
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static('public'));
app.set('view engine', 'ejs');

app.get('/', (req, res) => {
  res.render('index', { haikus: haikus });
});

app.post('/api/generate-video', async (req, res) => {
  const prompt = (req.body && req.body.prompt) || '';
  if (!prompt.trim()) {
    return res.status(400).json({ error: '请提供一句话描述。' });
  }

  try {
    const { publicPath } = await generateShortVideo(prompt);
    res.json({ videoUrl: publicPath });
  } catch (error) {
    console.error('生成视频失败', error);
    res.status(500).json({ error: '生成视频失败，请稍后再试。' });
  }
});

const server = app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});

startTelegramBot(process.env.TELEGRAM_BOT_TOKEN);

module.exports = server;
