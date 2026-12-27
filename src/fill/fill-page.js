// Điền một trang của form: đọc câu hỏi, điền phần thông tin cá nhân trên máy, hỏi AI phần còn lại.
// Trả về { byI, left, unsure, errors, chunks }: left = câu chưa điền được, unsure = câu nên xem lại.

function describeSkipped(questions) {
  return questions.map(question => {
    const field = localField(question);
    const note = field ? `, ${field} missing` : '';
    return `#${question.i + 1} (${question.type}${note})`;
  }).join(', ');
}

async function fillPage(settings, tab, model, page, note) {
  ['s1', 's2', 's3'].forEach(id => step(id, ''));
  let currentStep = 's1';
  try {
    const questions = await readPage(tab, page);

    currentStep = 's2';
    const { localAnswers, askAi } = splitLocalAndAi(questions, settings);
    const chunks = splitIntoChunks(askAi, QUESTIONS_PER_CHUNK);
    L(`Provider: ${providerOf(settings)} · model: ${model} · max tokens: ${settings.maxTokens || MAX_TOKENS_DEFAULT}`);
    L(`Local: ${localAnswers.length} · AI: ${askAi.length} questions, ${chunks.length} parts`);

    const job = {
      settings,
      model,
      note,
      signal: controller.signal,
      questionsByIndex: new Map(questions.map(question => [question.i, question])),
      queue: createFillQueue(tab, questions.length, controller.signal),
    };
    step('s3', 'run', `0/${questions.length}`);
    job.queue.add(localAnswers);

    const { errors, seconds } = await askAllChunks(job, chunks);
    const allChunksFailed = chunks.length > 0 && errors.length === chunks.length;
    if (allChunksFailed) throw new Error(errors[0]);
    step('s2', errors.length ? 'fail' : 'done', `${model} · ${seconds}s`);

    currentStep = 's3';
    await job.queue.finished();

    const missing = askAi.filter(question => !job.queue.filled.has(question.i));
    if (missing.length) await askMissingAgain(job, missing, questions.length);

    const left = questions.filter(question => !job.queue.filled.has(question.i));
    if (left.length) L(`Skipped ${left.length}: ${describeSkipped(left)}`);
    step('s3', left.length ? 'fail' : 'done', `${job.queue.filled.size}/${questions.length}`);

    return { byI: job.questionsByIndex, left, unsure: [...job.queue.unsure], errors, chunks };
  } catch (error) {
    // Bước 3 đã bắt đầu chạy ngầm nhưng lỗi xảy ra trước đó: trả nó về trạng thái chưa làm.
    if ($('s3').className === 'run' && currentStep !== 's3') step('s3', '');
    step(currentStep, 'fail');
    throw error;
  }
}
