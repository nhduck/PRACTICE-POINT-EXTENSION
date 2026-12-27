// Trạng thái dùng chung của một lần điền, và cách chạy một hàm trong tab form.

const QUESTIONS_PER_CHUNK = 6;  // số câu mỗi lần hỏi AI
const PARALLEL_REQUESTS = 4;    // số lần hỏi AI chạy cùng lúc

let controller = null;  // AbortController của lần điền đang chạy, để nút Hủy dừng lại
// Lần điền gần nhất, để "Hỏi lại" từng câu và "Sang trang sau":
// { s, tab, model, page, byI, sig, review: Map(vị trí câu -> 'unsure' | 'skip') }
let last = null;

$('cancel').onclick = () => controller?.abort();

// Chạy một hàm trong src/page/ bên trong tab form và lấy kết quả.
async function run(tab, func, args = []) {
  const results = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func, args });
  return results[0]?.result;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function secondsSince(startTime) {
  return (Date.now() - startTime) / 1000;
}
