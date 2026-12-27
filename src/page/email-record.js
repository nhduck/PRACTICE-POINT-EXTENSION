// Hàm này được tiêm vào trang Google Form bằng chrome.scripting, nên phải tự chứa:
// mọi hàm phụ được viết bên trong, không dùng biến bên ngoài.

// Tick ô "Record ...@... as the email to be included with my response" của Google Form.
// Trả về 'none' (không có ô này), 'ticked' hoặc 'failed'.
function tickEmailRecord() {
  const EMAIL_RECORD = /record .*e-?mail|e-?mail to be included|ghi lại .*email|ghi .*email.*(phản hồi|câu trả lời)/i;

  function describe(checkbox) {
    const ownLabel = checkbox.getAttribute('aria-label');
    if (ownLabel) return ownLabel;
    return checkbox.closest('label, [role="listitem"]')?.innerText || '';
  }

  const checkboxes = [...document.querySelectorAll('[role="checkbox"]')];
  const box = checkboxes.find(checkbox => EMAIL_RECORD.test(describe(checkbox)));
  if (!box) return 'none';

  if (box.getAttribute('aria-checked') !== 'true') box.click();
  return box.getAttribute('aria-checked') === 'true' ? 'ticked' : 'failed';
}
