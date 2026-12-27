// Khởi động popup: đọc cài đặt đã lưu rồi vẽ giao diện. Phải nạp sau cùng.

const STARTUP_KEYS = [...FIELDS, 'logOn', 'autoNext', 'profiles', 'active', 'introDone', 'lang', 'autoFillAt'];
const SHORTCUT_WINDOW_MS = 5000;  // phím tắt vừa bấm trong 5 giây thì tự Fill

// Bản cũ chỉ có một hồ sơ: chuyển nó thành hồ sơ đầu tiên.
function loadProfiles(settings) {
  profiles = settings.profiles?.length ? settings.profiles : [pick(settings)];
  active = Math.min(settings.active || 0, profiles.length - 1);
  Object.assign(settings, profiles[active]);
}

function fillInputs(settings) {
  for (const field of FIELDS) $(field).value = settings[field] || '';
  $('logOn').checked = !!settings.logOn;
  $('autoNext').checked = !!settings.autoNext;
}

function showFirstView(settings) {
  if (!settings.introDone) showIntro(0);
  else if (!settings.apiKey) showView('settings');
}

// Mở bằng phím tắt: tự bấm Fill luôn.
function autoFillIfShortcut(settings) {
  if (!settings.autoFillAt) return;
  if (Date.now() - settings.autoFillAt >= SHORTCUT_WINDOW_MS) return;
  chrome.storage.local.remove('autoFillAt');
  if (settings.introDone && settings.apiKey) setTimeout(() => $('fill').click());
}

chrome.storage.local.get(STARTUP_KEYS, settings => {
  saved = settings;
  LANG = settings.lang === 'en' ? 'en' : 'vi';
  $('lang').value = LANG;
  loadProfiles(settings);
  fillInputs(settings);
  relabel();
  showFirstView(settings);
  autoFillIfShortcut(settings);
});
