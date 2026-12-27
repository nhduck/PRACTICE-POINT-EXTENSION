// Nhật ký mỗi lần điền. Chỉ lưu trong chrome.storage.local, không gửi đi đâu.
// Không ghi câu trả lời hay giá trị cá nhân; redact() xóa thêm key và thông tin
// sinh viên nếu chúng lọt vào thông báo lỗi.

const LOG_KEEP = 10;            // giữ 10 lần gần nhất
const NOT_SECRET = ['provider', 'model', 'maxTokens'];
let log = null;                 // null = không ghi nhật ký lần này

// Ghi một dòng, kèm số giây từ lúc bắt đầu.
function L(message) {
  if (!log) return;
  const seconds = ((Date.now() - log.t0) / 1000).toFixed(1);
  log.push(`${seconds}s  ${message}`);
}

// Thay API key, MSSV, họ tên... bằng *** nếu chúng xuất hiện trong nhật ký.
function redact(text, settings) {
  const secretFields = FIELDS.filter(field => !NOT_SECRET.includes(field));
  for (const field of secretFields) {
    const value = settings[field];
    if (value && value.length >= 3) text = text.split(value).join('***');
  }
  return text;
}

async function saveLog(settings) {
  if (!log) return;
  const { logs = [] } = await chrome.storage.local.get('logs');
  logs.push(redact(log.join('\n'), settings));
  await chrome.storage.local.set({ logs: logs.slice(-LOG_KEEP) });
  log = null;
  if (!$('logBox').hidden) showLog();
}

// Các lần chạy, mới nhất ở trên.
async function readLogsText() {
  const { logs = [] } = await chrome.storage.local.get('logs');
  return logs.slice().reverse().join('\n\n');
}

async function showLog() {
  const text = await readLogsText();
  $('logBox').textContent = text || t('logEmpty');
  $('logBox').hidden = false;
}

async function copyLog() {
  await navigator.clipboard.writeText(await readLogsText());
  label($('logCopy'), t('logCopied'));
  setTimeout(() => label($('logCopy'), t('logCopy')), 1500);
}

async function clearLog() {
  await chrome.storage.local.remove('logs');
  showLog();
}

$('logOn').addEventListener('change', () => chrome.storage.local.set({ logOn: $('logOn').checked }));
$('logView').onclick = showLog;
$('logCopy').onclick = copyLog;
$('logClear').onclick = clearLog;
