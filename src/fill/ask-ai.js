// Bước 2: hỏi AI song song theo từng phần, và hỏi lại các câu còn thiếu.

// Hỏi tất cả các phần, tối đa PARALLEL_REQUESTS phần một lúc. Trả về danh sách lỗi.
async function askAllChunks(job, chunks) {
  const errors = [];
  let nextChunk = 0;
  let finishedChunks = 0;
  const startTime = Date.now();

  const showProgress = () => step('s2', 'run', t('parts', {
    m: job.model, d: finishedChunks, n: chunks.length, t: Math.round(secondsSince(startTime)),
  }));

  async function worker() {
    while (nextChunk < chunks.length) {
      const index = nextChunk++;
      const error = await askOneChunk(job, chunks[index], index);
      if (error) errors.push(error);
      finishedChunks++;
      showProgress();
    }
  }

  showProgress();
  const timer = setInterval(showProgress, 1000);
  try {
    const workerCount = Math.min(PARALLEL_REQUESTS, chunks.length);
    await Promise.all(Array.from({ length: workerCount }, worker));
  } finally {
    clearInterval(timer);
  }
  return { errors, seconds: Math.round(secondsSince(startTime)) };
}

// Hỏi một phần. Trả về lỗi (chữ) nếu hỏng, hoặc null nếu xong.
async function askOneChunk(job, questions, index) {
  const partNumber = index + 1;
  const startTime = Date.now();
  L(`Part ${partNumber}: ${questions.length} questions`);
  try {
    const onStep = message => job.note(t('partMsg', { n: partNumber, msg: message }));
    const answers = await callAI(job.settings, buildPrompt(questions), onStep, job.model, job.signal);
    const usable = resolveAll(job, answers);
    const unsureCount = usable.filter(answer => answer.u).length;
    L(`Part ${partNumber}: ${secondsSince(startTime).toFixed(1)}s · AI ${answers.length}, matched ${usable.length}/${questions.length}, unsure ${unsureCount}`);
    job.queue.add(usable);
    return null;
  } catch (error) {
    if (job.signal.aborted) throw error;
    L(`Part ${partNumber}: error ${secondsSince(startTime).toFixed(1)}s · ${error.message}`);
    return error.message;
  }
}

// AI bỏ sót hoặc chép sai đáp án: hỏi lại một lần riêng các câu còn thiếu.
async function askMissingAgain(job, missing, totalQuestions) {
  step('s3', 'run', t('reaskMissing', { d: job.queue.filled.size, n: totalQuestions, k: missing.length }));
  L(`Retry ${missing.length} missing: ${missing.map(question => question.i + 1).join(', ')}`);
  try {
    const onStep = message => job.note(t('retryMsg', { msg: message }));
    const answers = await callAI(job.settings, buildPrompt(missing, true), onStep, job.model, job.signal);
    job.queue.add(resolveAll(job, answers), true);
    await job.queue.finished();
  } catch (error) {
    if (job.signal.aborted) throw error;
    L(`Retry error · ${error.message}`);
  }
}

function resolveAll(job, answers) {
  return answers
    .map(answer => resolveAnswer(answer, job.questionsByIndex.get(answer.i), job.settings))
    .filter(Boolean);
}
