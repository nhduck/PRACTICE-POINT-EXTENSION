// Giới thiệu khi mở lần đầu. Nội dung cố định, dựng bằng DOM (không dùng innerHTML).

const AI_STUDIO = 'https://aistudio.google.com/apikey';
let introAt = 0;  // trang giới thiệu đang xem, tính từ 0

function isLastIntroPage(index) {
  return index === t('intro').length - 1;
}

// Chạy lại animation hiện ra mỗi lần đổi trang.
function replayAnimation(node) {
  node.style.animation = 'none';
  void node.offsetWidth;
  node.style.animation = '';
}

function buildIntroSlide(index) {
  const [title, paragraphs, linkText] = t('intro')[index];
  const slide = $('slide');
  slide.replaceChildren(el('div', 'num', index + 1), el('h2', null, title));
  for (const text of paragraphs) slide.append(el('p', null, text));
  if (linkText) slide.append(externalLink(linkText, AI_STUDIO));
  if (isLastIntroPage(index)) {
    const credit = el('div', 'credit', t('credit'));
    credit.append(githubLink('nhduck · github.com/nhduck'));
    slide.append(credit);
  }
  replayAnimation(slide);
}

// Các chấm tròn cho biết đang ở trang nào.
function buildIntroBubbles(index) {
  const bubbles = t('intro').map((_, i) => el('span', i === index ? 'on' : ''));
  $('bubbles').replaceChildren(...bubbles);
}

function showIntro(index) {
  introAt = index;
  buildIntroSlide(index);
  buildIntroBubbles(index);
  $('introBack').disabled = index === 0;
  $('introNextLbl').textContent = isLastIntroPage(index) ? t('introStart') : t('introNext');
  showView('intro');
}

async function endIntro() {
  await chrome.storage.local.set({ introDone: true });
  const { apiKey } = await chrome.storage.local.get('apiKey');
  showView(apiKey ? 'main' : 'settings');
}

$('introNext').onclick = () => {
  if (isLastIntroPage(introAt)) endIntro();
  else showIntro(introAt + 1);
};
$('introBack').onclick = () => {
  if (introAt > 0) showIntro(introAt - 1);
};
