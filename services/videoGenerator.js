const path = require('path');
const fs = require('fs');
const fsPromises = require('fs/promises');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;

ffmpeg.setFfmpegPath(ffmpegPath);

const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'generated');
const FONT_PATH = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';

async function ensureOutputDir() {
  await fsPromises.mkdir(OUTPUT_DIR, { recursive: true });
}

function sanitizePrompt(prompt) {
  if (!prompt) return '一句话短视频';
  const trimmed = prompt.trim();
  return trimmed.slice(0, 140);
}

function buildSafeFilename(prompt) {
  const safeText = sanitizePrompt(prompt)
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 40) || 'prompt';
  return `${Date.now()}-${safeText}.mp4`;
}

async function generateShortVideo(prompt) {
  await ensureOutputDir();
  const cleanedPrompt = sanitizePrompt(prompt);
  const fileName = buildSafeFilename(cleanedPrompt);
  const filePath = path.join(OUTPUT_DIR, fileName);
  const publicPath = `/generated/${fileName}`;

  const hasFont = fs.existsSync(FONT_PATH);

  const textFilter = {
    filter: 'drawtext',
    options: {
      text: cleanedPrompt,
      fontsize: 42,
      fontcolor: 'white',
      x: '(w-text_w)/2',
      y: '(h-text_h)/2',
      line_spacing: 10,
      box: 1,
      boxcolor: 'rgba(59,130,246,0.45)',
      boxborderw: 30,
      shadowcolor: 'black',
      shadowx: 2,
      shadowy: 2
    }
  };

  if (hasFont) {
    textFilter.options.fontfile = FONT_PATH;
  }

  const footerFilter = {
    filter: 'drawtext',
    options: {
      text: '生成自一句话：AI 短视频机器人',
      fontsize: 26,
      fontcolor: '#93c5fd',
      x: '(w-text_w)/2',
      y: 'h-120'
    }
  };

  if (hasFont) {
    footerFilter.options.fontfile = FONT_PATH;
  }

  return new Promise((resolve, reject) => {
    ffmpeg()
      .input('color=c=#0f172a:s=720x1280:d=5')
      .inputFormat('lavfi')
      .videoFilters([
        'drawbox=x=80:y=120:w=iw-160:h=ih-280:color=rgba(255,255,255,0.04):t=fill',
        textFilter,
        footerFilter,
      ])
      .outputOptions(['-pix_fmt yuv420p'])
      .on('end', () => resolve({ filePath, publicPath, fileName }))
      .on('error', (error) => reject(error))
      .save(filePath);
  });
}

module.exports = {
  generateShortVideo,
};
