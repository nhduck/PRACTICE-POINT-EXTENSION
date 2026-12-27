// Hàm này được tiêm vào trang Google Form bằng chrome.scripting, nên phải tự chứa:
// mọi hàm phụ được viết bên trong, không dùng biến bên ngoài.

// Đọc các câu hỏi trên trang: [{ i, title, type, options }].
// type: radio | checkbox | dropdown | text | paragraph. i là vị trí câu trong trang.
function extractForm() {
  const TEXT_INPUT = 'input[type="text"], input[type="email"], input[type="number"], input[type="url"], input[type="tel"], textarea';
  const EMAIL_RECORD = /record .*e-?mail|e-?mail to be included|ghi lại .*email/i;

  function labelOf(element) {
    const text = element.getAttribute('data-value') || element.getAttribute('aria-label') || element.innerText || '';
    return text.trim();
  }

  // data-value="" là dòng "Chọn"/"Choose" của dropdown, không phải đáp án. "__other_option__" là ô "Khác".
  function optionLabels(elements) {
    return elements
      .filter(element => element.getAttribute('data-value') !== '')
      .map(labelOf)
      .filter(label => label && label !== '__other_option__');
  }

  function isGrid(item) {
    return item.querySelectorAll('[role="radiogroup"]').length > 1;
  }

  // Ô "ghi lại email" một mình: tickEmailRecord lo, không coi là câu hỏi.
  function isEmailRecordOnly(item, checkboxes) {
    if (checkboxes.length !== 1) return false;
    const text = checkboxes[0].getAttribute('aria-label') || item.innerText;
    return EMAIL_RECORD.test(text);
  }

  function readQuestion(item, i) {
    const title = (item.querySelector('[role="heading"]')?.innerText || '').trim();
    if (!title) return null;
    if (isGrid(item)) return null; // chưa hỗ trợ câu dạng lưới

    const radios = [...item.querySelectorAll('[role="radio"]')];
    const checkboxes = [...item.querySelectorAll('[role="checkbox"]')];
    if (isEmailRecordOnly(item, checkboxes)) return null;

    if (radios.length) return { i, title, type: 'radio', options: optionLabels(radios) };
    if (checkboxes.length) return { i, title, type: 'checkbox', options: optionLabels(checkboxes) };

    if (item.querySelector('[role="listbox"]')) {
      const options = optionLabels([...item.querySelectorAll('[role="option"]')]);
      return { i, title, type: 'dropdown', options: [...new Set(options)] };
    }

    const input = item.querySelector(TEXT_INPUT);
    if (input) return { i, title, type: input.tagName === 'TEXTAREA' ? 'paragraph' : 'text' };
    return null;
  }

  const items = [...document.querySelectorAll('[role="listitem"]')];
  return items.map(readQuestion).filter(Boolean);
}
