// Ba bước tiến trình hiện trong popup: s1 đọc câu hỏi, s2 hỏi AI, s3 điền.

// state: '' (chưa làm) | 'run' | 'done' | 'fail'. note là chữ phụ hiện sau tên bước.
function step(id, state, note = '') {
  const item = $(id);
  item.className = state;
  item.textContent = note ? `${t(id)} · ${note}` : t(id);
  if (state === 'done' || state === 'fail') L(`[${state}] ${item.textContent}`);
}
