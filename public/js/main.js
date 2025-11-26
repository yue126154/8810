const form = document.getElementById('video-form');
const promptInput = document.getElementById('prompt');
const statusText = document.getElementById('status-text');
const preview = document.getElementById('video-preview');
const resultVideo = document.getElementById('result-video');
const downloadLink = document.getElementById('download-link');

async function createVideo(prompt) {
  const response = await fetch('/api/generate-video', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const message = data.error || '生成短视频失败，请稍后再试。';
    throw new Error(message);
  }

  return response.json();
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const prompt = promptInput.value.trim();

  if (!prompt) {
    statusText.textContent = '请先输入一句话描述。';
    return;
  }

  statusText.textContent = '正在生成短视频，请稍候...';
  preview.hidden = true;

  try {
    const { videoUrl } = await createVideo(prompt);
    const src = videoUrl.startsWith('http') ? videoUrl : `${videoUrl}`;
    resultVideo.src = src;
    downloadLink.href = src;
    preview.hidden = false;
    statusText.textContent = '生成完成，可以预览或下载！';
  } catch (error) {
    statusText.textContent = error.message;
  }
});
