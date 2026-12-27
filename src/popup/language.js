// Ngôn ngữ giao diện: đổi ngôn ngữ thì vẽ lại mọi chữ đang hiện.

// Bước tiến trình chưa chạy thì đổi chữ; bước đang chạy giữ nguyên ghi chú.
function relabelIdleSteps() {
  for (const id of ['s1', 's2', 's3']) {
    if (!$(id).className) $(id).textContent = t(id);
  }
}

function relabel() {
  applyI18n();
  renderFooter();
  renderProfiles();
  showProvider();
  showSummary({ ...saved, ...pick(profiles[active] || {}) });
  fillModelList(saved);
  relabelIdleSteps();
  if (!$('introView').hidden) showIntro(introAt);
  showShortcut();
}

$('lang').addEventListener('change', async () => {
  LANG = $('lang').value;
  await chrome.storage.local.set({ lang: LANG });
  relabel();
});
