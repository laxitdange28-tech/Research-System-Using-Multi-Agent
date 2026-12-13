const form = document.querySelector('#research-form');
const topicInput = document.querySelector('#topic');
const counter = document.querySelector('#char-count');
const button = document.querySelector('#submit-button');
const buttonLabel = document.querySelector('#button-label');
const statusLine = document.querySelector('#status');
const results = document.querySelector('#results');
const reportOutput = document.querySelector('#report-output');

function cleanMarkdown(value) {
  return (value || '')
    .replace(/^\s{0,3}#{1,6}\s*/gm, '')
    .replace(/\*\*(.*?)\*\*/gs, '$1')
    .replace(/__(.*?)__/gs, '$1')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/^\s*\n/gm, '\n')
    .trim();
}

function renderTextWithLinks(element, value) {
  const text = cleanMarkdown(value);
  const urlPattern = /https?:\/\/[^\s<>"']+/gi;
  let cursor = 0;
  for (const match of text.matchAll(urlPattern)) {
    const rawUrl = match[0];
    const trailing = rawUrl.match(/[),.;!?\]}]+$/)?.[0] || '';
    const url = trailing ? rawUrl.slice(0, -trailing.length) : rawUrl;
    const start = match.index;
    element.append(document.createTextNode(text.slice(cursor, start)));
    const link = document.createElement('a');
    link.className = 'report-link';
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = url;
    element.append(link, document.createTextNode(trailing));
    cursor = start + rawUrl.length;
  }
  element.append(document.createTextNode(text.slice(cursor)));
}

const themeToggle = document.querySelector('#theme-toggle');
function applyTheme(theme) {
  const dark = theme === 'dark';
  document.body.classList.toggle('dark-mode', dark);
  themeToggle.textContent = dark ? '☀️ Light' : '🌙 Dark';
  themeToggle.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
  themeToggle.setAttribute('aria-pressed', String(dark));
}
applyTheme(localStorage.getItem('research-studio-theme') || 'light');
themeToggle.addEventListener('click', () => {
  const nextTheme = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
  localStorage.setItem('research-studio-theme', nextTheme);
  applyTheme(nextTheme);
});

topicInput.addEventListener('input', () => {
  counter.textContent = `${topicInput.value.length} / 500`;
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const topic = topicInput.value.trim();
  if (topic.length < 3) return;

  button.disabled = true;
  buttonLabel.textContent = 'Researching your topic…';
  button.querySelector('[aria-hidden="true"]').outerHTML = '<span class="spinner h-4 w-4 rounded-full"></span>';
  statusLine.textContent = 'Searching sources, reading, and drafting your report. This can take a few minutes.';
  statusLine.className = 'mt-3 min-h-5 text-center text-sm text-moss';

  try {
    const response = await fetch('/api/research', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'The report could not be generated.');

    document.querySelector('#result-title').textContent = data.topic;
    renderTextWithLinks(reportOutput, data.report || 'No report was returned.');
    renderTextWithLinks(document.querySelector('#feedback-output'), data.feedback || 'No review was returned.');
    results.classList.remove('hidden');
    results.scrollIntoView({ behavior: 'smooth', block: 'start' });
    statusLine.textContent = 'Your report is ready.';
    statusLine.className = 'mt-3 min-h-5 text-center text-sm text-moss';
  } catch (error) {
    statusLine.textContent = error.message;
    statusLine.className = 'mt-3 min-h-5 text-center text-sm text-red-700';
  } finally {
    button.disabled = false;
    buttonLabel.textContent = 'Generate research report';
    button.querySelector('.spinner')?.replaceWith(Object.assign(document.createElement('span'), { textContent: '↗', ariaHidden: 'true' }));
  }
});

document.querySelector('#copy-report').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText(reportOutput.textContent);
    button.textContent = 'Copied';
    setTimeout(() => { button.textContent = 'Copy report'; }, 1600);
  } catch {
    button.textContent = 'Copy unavailable';
    setTimeout(() => { button.textContent = 'Copy report'; }, 1600);
  }
});
