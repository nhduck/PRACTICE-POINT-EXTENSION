// Bước 1: đọc câu hỏi của trang và tick ô ghi email.

function countByType(questions) {
  const counts = {};
  for (const question of questions) {
    counts[question.type] = (counts[question.type] || 0) + 1;
  }
  return Object.entries(counts).map(([type, count]) => `${type} ${count}`).join(', ');
}

function readPageNote(page, questionCount, emailRecord) {
  const parts = [];
  if (page > 1) parts.push(t('pageN', { n: page }));
  parts.push(t('nQ', { n: questionCount }));
  if (emailRecord === 'ticked') parts.push(t('ticked'));
  if (emailRecord === 'failed') parts.push(t('tickFail'));
  return parts.join(' · ');
}

async function readPage(tab, page) {
  step('s1', 'run');
  const questions = await run(tab, extractForm);
  if (!questions?.length) throw new Error(t('errNoQuestions'));

  const emailRecord = await run(tab, tickEmailRecord);
  L(`${t('pageN', { n: page })} · form: ${countByType(questions)} · email checkbox: ${emailRecord}`);
  step('s1', 'done', readPageNote(page, questions.length, emailRecord));
  return questions;
}
