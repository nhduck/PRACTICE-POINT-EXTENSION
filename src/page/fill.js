// Hàm này được tiêm vào trang Google Form bằng chrome.scripting, nên phải tự chứa:
// mọi hàm phụ được viết bên trong, không dùng biến bên ngoài.

// Điền các câu trả lời [{ i, value }] vào form. Trả về số câu điền được.
async function fillForm(answers) {
  const TEXT_INPUT = 'input[type="text"], input[type="email"], input[type="number"], input[type="url"], input[type="tel"], textarea';
  const DROPDOWN_WAIT_MS = 500;

  // NFC: form gõ bằng bộ gõ tổ hợp (dấu tách rời) trông giống hệt nhưng khác mã, phải chuẩn hóa mới so được.
  function normalize(text) {
    return String(text)
      .normalize('NFC')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .replace(/^[\s"'.:;,…-]+|[\s"'.:;,…-]+$/g, '');
  }

  // Bỏ dấu và ký tự đặc biệt, để so khi AI chép thiếu dấu.
  function withoutAccents(text) {
    return normalize(text)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]/g, '');
  }

  function labelOf(element) {
    return normalize(element.getAttribute('data-value') || element.getAttribute('aria-label') || element.innerText || '');
  }

  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // AI hay chép lệch một chút (thiếu dấu chấm, cắt ngắn): khớp chính xác trước, rồi khớp gần đúng.
  function findBestOption(options, wanted) {
    const exact = options.find(option => labelOf(option) === wanted);
    if (exact) return exact;
    const prefix = options.find(option => labelOf(option).startsWith(wanted) || wanted.startsWith(labelOf(option)));
    if (prefix) return prefix;
    const contains = options.find(option => labelOf(option).includes(wanted) || wanted.includes(labelOf(option)));
    if (contains) return contains;
    return options.find(option => withoutAccents(labelOf(option)) === withoutAccents(wanted));
  }

  // Câu chọn một (radio) hoặc chọn nhiều (checkbox).
  function fillChoices(choices, wantedValues) {
    const wanted = new Set(wantedValues.map(value => findBestOption(choices, value)).filter(Boolean));
    for (const choice of choices) {
      const shouldBeChecked = wanted.has(choice);
      const isChecked = choice.getAttribute('aria-checked') === 'true';
      const isCheckbox = choice.getAttribute('role') === 'checkbox';
      // Radio không bỏ chọn được bằng cách bấm lại, nên chỉ bấm khi cần chọn.
      if (shouldBeChecked !== isChecked && (shouldBeChecked || isCheckbox)) choice.click();
    }
    return wanted.size > 0;
  }

  // Dropdown của Google Form chỉ phản ứng với chuỗi sự kiện chuột đầy đủ, .click() thôi là chưa đủ.
  function pressLikeMouse(element) {
    for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
      const EventType = type.startsWith('pointer') ? PointerEvent : MouseEvent;
      element.dispatchEvent(new EventType(type, { bubbles: true, cancelable: true, view: window }));
    }
  }

  // Danh sách mở ra nằm ở lớp nổi (position: fixed) nên dùng getClientRects thay cho offsetParent.
  function isShown(element) {
    return element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden';
  }

  async function fillDropdown(listbox, wantedValue) {
    pressLikeMouse(listbox);
    await sleep(DROPDOWN_WAIT_MS);

    const allOptions = [...document.querySelectorAll('[role="option"]')]
      .filter(option => option.getAttribute('data-value') !== '' && labelOf(option));
    const shownOptions = allOptions.filter(isShown);
    const option = findBestOption(shownOptions.length ? shownOptions : allOptions, wantedValue);

    if (option) {
      pressLikeMouse(option);
    } else {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    }
    await sleep(DROPDOWN_WAIT_MS);

    const chosen = listbox.querySelector('[role="option"][aria-selected="true"]');
    return Boolean(option && chosen && labelOf(chosen) === labelOf(option));
  }

  // Gán chữ theo cách Google Form nhận ra (qua setter gốc và sự kiện input/change).
  function fillText(input, value) {
    const prototype = input.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setValue = Object.getOwnPropertyDescriptor(prototype, 'value').set;
    const text = Array.isArray(value) ? value.join(', ') : String(value);
    setValue.call(input, text);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  async function fillOne(item, value) {
    const wantedValues = (Array.isArray(value) ? value : [value]).map(normalize);

    const choices = [...item.querySelectorAll('[role="radio"], [role="checkbox"]')].filter(choice => labelOf(choice));
    if (choices.length) return fillChoices(choices, wantedValues);

    const listbox = item.querySelector('[role="listbox"]');
    if (listbox) return fillDropdown(listbox, wantedValues[0]);

    const input = item.querySelector(TEXT_INPUT);
    if (input) return fillText(input, value);
    return false;
  }

  const items = [...document.querySelectorAll('[role="listitem"]')];
  let filledCount = 0;
  for (const { i, value } of answers) {
    const item = items[i];
    const hasValue = value != null && value !== '';
    if (!item || !hasValue) continue;
    if (await fillOne(item, value)) filledCount++;
  }
  return filledCount;
}
