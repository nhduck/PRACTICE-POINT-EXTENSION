// Hàng đợi điền: điền từng câu một (dropdown cần mở/đóng lần lượt),
// nhưng bắt đầu ngay khi có câu trả lời.

function createFillQueue(tab, totalQuestions, signal) {
  const filled = new Set();  // vị trí các câu đã điền được
  const unsure = new Set();  // câu AI tự nhận chưa chắc, hoặc phải hỏi lại mới có
  let chain = Promise.resolve();

  async function fillAnswers(answers, doubtful) {
    for (const answer of answers) {
      if (signal.aborted) return;
      const ok = await run(tab, fillForm, [[answer]]);
      if (ok) {
        filled.add(answer.i);
        if (answer.u || doubtful) unsure.add(answer.i);
      }
      step('s3', 'run', `${filled.size}/${totalQuestions}`);
    }
  }

  return {
    filled,
    unsure,
    // doubtful = true: các câu này cũng được đánh dấu "nên xem lại".
    add(answers, doubtful = false) {
      chain = chain.then(() => fillAnswers(answers, doubtful));
    },
    finished() {
      return chain;
    },
  };
}
