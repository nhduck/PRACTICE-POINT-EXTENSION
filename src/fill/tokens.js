// Đếm token: src/ai/request.js cộng dồn vào USAGE, ở đây lưu tổng từ trước tới giờ.

let countedTokens = 0;  // số token của lần điền này đã cộng vào tổng

function resetTokenCount() {
  USAGE.in = 0;
  USAGE.out = 0;
  countedTokens = 0;
}

// Cộng phần token mới vào tổng đã lưu. Trả về tổng mới.
async function addTokens() {
  const usedNow = USAGE.in + USAGE.out;
  const newTokens = usedNow - countedTokens;
  countedTokens = usedNow;

  const { tokTotal = 0 } = await chrome.storage.local.get('tokTotal');
  const total = tokTotal + newTokens;
  await chrome.storage.local.set({ tokTotal: total });
  return total;
}
