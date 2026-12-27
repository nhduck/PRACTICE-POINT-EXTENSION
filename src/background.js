// Phím tắt "fill-form": mở popup và báo popup tự bấm Fill.
chrome.commands.onCommand.addListener(cmd => {
  if (cmd !== 'fill-form') return;
  chrome.storage.local.set({ autoFillAt: Date.now() });
  // Không await trước openPopup: Firefox chỉ cho mở popup ngay trong lúc người dùng bấm phím.
  chrome.action.openPopup?.().catch(() => {});
});
