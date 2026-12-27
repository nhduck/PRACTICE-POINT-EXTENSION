// Soạn prompt gửi AI và đọc câu trả lời. Prompt không bao giờ chứa thông tin sinh viên.

const MAX_TITLE_LENGTH = 500;
const MAX_OPTION_LENGTH = 400;
const MAX_OPTIONS = 40;

function cutText(text, maxLength) {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '…';
}

// Cắt câu hỏi và lựa chọn quá dài để không tốn token đầu vào.
function trimQuestions(questions) {
  return questions.map(question => {
    const trimmed = { ...question, title: cutText(question.title, MAX_TITLE_LENGTH) };
    if (question.options) {
      trimmed.options = question.options
        .slice(0, MAX_OPTIONS)
        .map(option => cutText(option, MAX_OPTION_LENGTH));
    }
    return trimmed;
  });
}

const PROMPT_RULES = `Quy tắc:
- Câu hỏi thông tin cá nhân (MSSV, họ tên, khoa, lớp, email, email sinh viên): KHÔNG trả lời, chỉ ghi "field" là "mssv", "hoTen", "khoa", "lop", "email" hoặc "emailSv" (nhiều trường thì mảng).
- "radio"/"dropdown": ghi "c" là SỐ thứ tự đáp án đúng trong options, đếm từ 0.
- "checkbox": "c" là mảng số thứ tự các đáp án chọn, đếm từ 0.
- "text": value tối đa 10 từ. "paragraph": value tối đa 2 câu ngắn.
- Câu nào bạn không chắc đáp án thì thêm "u":1 để sinh viên xem lại.`;

const RULE_NORMAL = '- Trả lời đủ mọi câu; không chắc thì chọn đáp án hợp lý nhất.';
const RULE_STRICT = '- Lần trước bạn bỏ sót hoặc chép sai các câu này. BẮT BUỘC trả lời đủ từng câu; câu có options thì chỉ ghi số thứ tự "c".';
const OUTPUT_FORMAT = 'Chỉ trả JSON một dòng, không giải thích: {"answers":[{"i":0,"c":2},{"i":1,"c":[0,3]},{"i":2,"value":"..."},{"i":3,"field":"mssv"}]}';

// strict = true khi hỏi lại các câu AI đã bỏ sót.
function buildPrompt(questions, strict = false) {
  const lastRule = strict ? RULE_STRICT : RULE_NORMAL;
  return `Điền Google Form cho một sinh viên. Câu hỏi (JSON):
${JSON.stringify(trimQuestions(questions))}

${PROMPT_RULES}
${lastRule}
${OUTPUT_FORMAT}`;
}

// Cách nhận ra câu hỏi xin thông tin cá nhân qua tiêu đề.
const PROFILE_FIELDS = {
  mssv: /mssv|mã số sinh viên|mã sinh viên|mã sv|student id/i,
  hoTen: /họ (và )?tên|full ?name/i,
  khoa: /(^|[\s(])khoa($|[\s:?)*])|faculty/i,
  lop: /(^|[\s(])lớp($|[\s:?)*])|class/i,
  emailSv: /e-?mail\s*(sinh viên|sv|trường)|student e-?mail/i,
  email: /e-?mail(?!\s*(sinh viên|sv|trường))|gmail/i,
};
const SHORT_TITLE_LENGTH = 60;

// Câu hỏi đúng một trường cá nhân thì điền luôn trên máy, không cần hỏi AI.
function localField(question) {
  const isText = question.type === 'text';
  // Câu chọn (vd "Bạn đến từ Khoa") chỉ xét khi tiêu đề ngắn, để câu trắc nghiệm có chữ "lớp" không bị nhầm.
  const isShortChoice = ['dropdown', 'radio'].includes(question.type) && question.title.length <= SHORT_TITLE_LENGTH;
  if (!isText && !isShortChoice) return null;

  const matches = Object.keys(PROFILE_FIELDS).filter(field => PROFILE_FIELDS[field].test(question.title));
  if (matches.length !== 1) return null;
  return matches[0];
}

function toList(value) {
  return Array.isArray(value) ? value : [value];
}

function withUnsureFlag(result, answer) {
  if (answer.u) result.u = 1;
  return result;
}

// AI trả lời bằng số thứ tự lựa chọn: đổi thành đúng chữ của lựa chọn trên form, nên luôn khớp.
function answerFromChoiceIndex(answer, question) {
  if (!question?.options) return null;
  const picked = toList(answer.c)
    .map(index => question.options[parseInt(index, 10)])
    .filter(option => option != null);
  if (!picked.length) return null;

  const value = question.type === 'checkbox' ? picked : picked[0];
  return withUnsureFlag({ i: answer.i, value }, answer);
}

function findOptionLike(options, value) {
  const normalize = text => String(text).trim().toLowerCase();
  const wanted = normalize(value);
  const exact = options.find(option => normalize(option) === wanted);
  if (exact) return exact;
  return options.find(option => normalize(option).includes(wanted) || wanted.includes(normalize(option)));
}

// AI báo câu này hỏi trường cá nhân nào: lấy giá trị thật từ hồ sơ trên máy.
function answerFromProfileField(answer, question, profile) {
  const fields = toList(answer.field).filter(field => field in PROFILE_FIELDS);
  const value = fields.map(field => profile[field] || '').filter(Boolean).join(' - ');
  if (!value) return null;
  if (!question?.options) return { i: answer.i, value };

  const option = findOptionLike(question.options, value);
  if (!option) return null;
  return { i: answer.i, value: question.type === 'checkbox' ? [option] : option };
}

// Đổi một câu trả lời của AI thành { i, value } để điền. Trả về null nếu không dùng được.
function resolveAnswer(answer, question, profile) {
  if (answer.c != null) return answerFromChoiceIndex(answer, question);
  if (answer.field != null) return answerFromProfileField(answer, question, profile);
  return withUnsureFlag({ i: answer.i, value: answer.value }, answer);
}

// Một câu trả lời còn nguyên vẹn, ví dụ {"i":3,"c":2} hoặc {"i":1,"value":"..."}.
const ONE_ANSWER = /\{\s*"i"\s*:\s*(\d+)\s*,\s*"(value|field|c)"\s*:\s*("(?:[^"\\]|\\.)*"|\d+|\[(?:\s*(?:"(?:[^"\\]|\\.)*"|\d+)\s*,?)*\s*\])\s*\}/g;

function parseWholeJson(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const data = JSON.parse(match[0]);
    if (Array.isArray(data.answers)) return data.answers;
    if (Array.isArray(data)) return data;
  } catch {
    // JSON hỏng: để salvageAnswers cứu.
  }
  return null;
}

// JSON bị cắt giữa chừng: nhặt lại từng câu trả lời còn nguyên.
function salvageAnswers(text) {
  return [...text.matchAll(ONE_ANSWER)].map(match => ({ i: Number(match[1]), [match[2]]: JSON.parse(match[3]) }));
}

// Đọc JSON của AI.
function parseAnswers(text) {
  const cleaned = String(text).replace(/```(?:json)?/gi, '');
  const answers = parseWholeJson(cleaned);
  if (answers) return answers;

  const saved = salvageAnswers(cleaned);
  if (saved.length) return saved;

  const error = new Error('AI trả lời sai định dạng. Bấm Fill lại, hoặc chọn model khác trong Cài đặt.');
  error.retryable = true;
  throw error;
}
