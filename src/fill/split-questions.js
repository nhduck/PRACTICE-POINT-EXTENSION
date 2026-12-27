// Chia câu hỏi: câu thông tin cá nhân điền ngay trên máy, phần còn lại hỏi AI theo từng phần.

// Trả về { localAnswers, askAi }.
function splitLocalAndAi(questions, settings) {
  const localAnswers = [];
  const askAi = [];
  for (const question of questions) {
    const field = localField(question);
    const answer = field ? resolveAnswer({ i: question.i, field }, question, settings) : null;
    if (answer) {
      localAnswers.push(answer);
      continue;
    }
    // Ô chữ hỏi thông tin cá nhân mà hồ sơ chưa có: hỏi AI cũng không ra, bỏ qua.
    const isMissingProfileText = question.type === 'text' && field;
    if (!isMissingProfileText) askAi.push(question);
  }
  return { localAnswers, askAi };
}

function splitIntoChunks(list, size) {
  const chunks = [];
  for (let start = 0; start < list.length; start += size) {
    chunks.push(list.slice(start, start + size));
  }
  return chunks;
}
