// "Câu nên xem lại": danh sách trong popup, viền màu trên form, nút Hỏi lại từng câu.

function reviewTagText(kind, question) {
  if (kind === 'unsure') return t('tagUnsure');
  if (localField(question)) return t('tagNoProfile');
  return t('tagSkip');
}

function createReviewItem(index, kind) {
  const question = last.byI.get(index);
  const item = el('li', kind);
  const textBox = el('div', 'q');
  const tag = el('div', 'tag', reviewTagText(kind, question));
  textBox.append(el('div', 'qt', question.title), tag);
  textBox.title = question.title;
  item.append(textBox);

  // Câu hỏi thông tin cá nhân chưa nhập trong Cài đặt: hỏi AI cũng không ra, nên không có nút.
  const missingProfile = kind === 'skip' && localField(question);
  if (!missingProfile) {
    const button = el('button', 'small');
    button.append(icon('redo'), el('span', null, t('reask')));
    button.onclick = () => reask(index, item, button, tag);
    item.append(button);
  }
  return item;
}

function renderReview() {
  const list = $('reviewList');
  list.replaceChildren();
  $('review').hidden = !last?.review.size;
  if (!last) return;
  for (const [index, kind] of last.review) {
    list.append(createReviewItem(index, kind));
  }
}

// Tô viền các câu trong danh sách lên form.
function markOnForm() {
  if (!last) return;
  const marks = [...last.review].map(([index, kind]) => ({ i: index, kind }));
  const badges = { unsure: t('badgeUnsure'), skip: t('badgeSkip') };
  run(last.tab, markReview, [marks, badges]).catch(() => {});
}

// Hỏi AI lại riêng một câu rồi điền lại.
async function reask(index, item, button, tag) {
  const question = last.byI.get(index);
  button.disabled = true;
  label(button, t('asking'));
  try {
    const page = await run(last.tab, formPage, [false]);
    if (page?.sig !== last.sig) throw new Error('page changed');

    const answers = await callAI(last.s, buildPrompt([question], true), () => {}, last.model);
    const answer = answers
      .map(raw => resolveAnswer(raw, question, last.s))
      .find(resolved => resolved?.i === index);
    if (!answer) throw new Error('no answer');
    const filled = await run(last.tab, fillForm, [[answer]]);
    if (!filled) throw new Error('not filled');

    last.review.delete(index);
    item.className = 'ok';
    tag.textContent = t('refilled');
    button.remove();
    markOnForm();
  } catch {
    label(button, t('reaskFail'));
    button.disabled = false;
  }
  addTokens();
}
