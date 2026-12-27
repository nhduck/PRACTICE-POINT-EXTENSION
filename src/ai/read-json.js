// Đọc câu trả lời JSON của API, dùng chung cho hỏi AI và lấy danh sách model.

// Đọc JSON trả về; API báo lỗi thì ném lỗi dễ hiểu.
async function readJson(response) {
  const data = await response.json().catch(() => ({}));
  if (response.ok) return data;

  const raw = JSON.stringify(data);
  let message = `API lỗi ${response.status}: ${data.error?.message || raw.slice(0, 200)}`;
  if (raw.includes('ACCESS_TOKEN_TYPE_UNSUPPORTED')) {
    message += '\nKey AQ. này bị Google từ chối. Thử tạo key mới trong Google AI Studio.';
  }
  throw new Error(message);
}
