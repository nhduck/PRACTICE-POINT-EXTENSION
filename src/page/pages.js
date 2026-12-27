// Hàm này được tiêm vào trang Google Form bằng chrome.scripting, nên phải tự chứa:
// mọi hàm phụ được viết bên trong, không dùng biến bên ngoài.

// Xem trang hiện tại của form nhiều trang; click = true thì bấm nút "Tiếp".
// Không bao giờ đụng tới nút Gửi/Submit.
// Trả về { hasNext, hasSubmit, sig }; sig là dấu hiệu của trang (các tiêu đề câu hỏi) để biết trang đã đổi chưa.
function formPage(click) {
  const NEXT = /^(tiếp|tiếp theo|next)$/i;
  const SUBMIT = /^(gửi|submit|nộp)$/i;
  const MAX_SIGNATURE_LENGTH = 1000;

  const textOf = element => element.innerText.trim();
  const isVisible = element => element.getClientRects().length > 0;

  const buttons = [...document.querySelectorAll('[role="button"], button')].filter(isVisible);
  const nextButton = buttons.find(button => NEXT.test(textOf(button)) && !SUBMIT.test(textOf(button)));
  const hasSubmit = buttons.some(button => SUBMIT.test(textOf(button)));

  const headings = [...document.querySelectorAll('[role="listitem"] [role="heading"]')];
  const signature = headings.map(textOf).join('|').slice(0, MAX_SIGNATURE_LENGTH);

  if (click && nextButton) nextButton.click();
  return { hasNext: Boolean(nextButton), hasSubmit, sig: signature };
}
