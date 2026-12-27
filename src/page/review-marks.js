// Hàm này được tiêm vào trang Google Form bằng chrome.scripting, nên phải tự chứa:
// mọi hàm phụ được viết bên trong, không dùng biến bên ngoài.

// Tô viền các câu nên xem lại trên form.
// marks: [{ i, kind: 'unsure' | 'skip' }]; labels: chữ hiện phía trên câu, theo kind.
function markReview(marks, labels) {
  const COLORS = { skip: '#c42b2b', unsure: '#d97706' };

  function clearOldMarks() {
    for (const item of document.querySelectorAll('[data-drl-mark]')) {
      item.style.outline = '';
      item.style.outlineOffset = '';
      item.removeAttribute('data-drl-mark');
      item.querySelector(':scope > .drl-badge')?.remove();
    }
  }

  function addMark(item, kind) {
    const color = kind === 'skip' ? COLORS.skip : COLORS.unsure;
    item.setAttribute('data-drl-mark', kind);
    item.style.outline = `2px solid ${color}`;
    item.style.outlineOffset = '4px';

    const badge = document.createElement('div');
    badge.className = 'drl-badge';
    badge.textContent = labels[kind] || '';
    badge.style.font = '500 12px/16px system-ui, sans-serif';
    badge.style.color = color;
    badge.style.margin = '0 0 8px';
    item.prepend(badge);
  }

  clearOldMarks();
  const items = [...document.querySelectorAll('[role="listitem"]')];
  for (const { i, kind } of marks) {
    if (items[i]) addMark(items[i], kind);
  }
  return marks.length;
}
