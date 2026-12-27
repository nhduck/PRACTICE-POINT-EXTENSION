// Chữ trên giao diện, tiếng Việt mặc định. Thêm chữ mới: thêm cùng một khóa vào cả vi và en.
const STR = {
  vi: {
    title: 'Điền Google Form', settings: 'Cài đặt', back: 'Quay lại', fillFor: 'Điền cho',
    fill: 'Fill', cancel: 'Hủy', s1: 'Đọc câu hỏi', s2: 'Hỏi AI', s3: 'Điền câu trả lời',
    review: 'Câu nên xem lại', reask: 'Hỏi lại', asking: 'Đang hỏi...', refilled: 'Đã điền lại', reaskFail: 'Chưa được, thử lại',
    tagUnsure: 'AI chưa chắc', tagSkip: 'Chưa điền', tagNoProfile: 'Chưa nhập trong Cài đặt',
    nextPage: 'Sang trang sau và điền tiếp',
    general: 'Chung', language: 'Ngôn ngữ', aiGroup: 'Kết nối AI', apiKey: 'API key', model: 'Model AI', modelAuto: 'Tự động (khuyên dùng)',
    advanced: 'Nâng cao', provider: 'Nhà cung cấp', providerAuto: 'Tự nhận diện', maxTokens: 'Giới hạn token trả lời', maxTokensNote: '(càng thấp càng rẻ, mặc định 1024)',
    autoNext: 'Form nhiều trang: tự sang trang sau và điền tiếp', autoNextNote: 'Chỉ sang trang khi trang hiện tại đã điền đủ. Không bao giờ bấm Gửi.',
    shortcut: 'Phím tắt điền form', shortcutNote: 'Đổi phím ở trang quản lý phím tắt tiện ích của trình duyệt.', shortcutNone: 'chưa đặt',
    logOn: 'Ghi nhật ký mỗi lần Fill', logNote: 'Chỉ lưu trên máy này, giữ 10 lần gần nhất. Không ghi API key, thông tin sinh viên hay câu trả lời.',
    logView: 'Xem', logCopy: 'Sao chép', logCopied: 'Đã chép', logClear: 'Xóa', logEmpty: 'Chưa có nhật ký.',
    student: 'Thông tin sinh viên', profile: 'Hồ sơ', addProfile: 'Thêm hồ sơ', delProfile: 'Xóa hồ sơ này', delConfirm: 'Bấm lần nữa để xóa',
    exportProfiles: 'Xuất hồ sơ', importProfiles: 'Nhập hồ sơ',
    hoTen: 'Họ tên', mssv: 'MSSV', khoa: 'Khoa', lop: 'Lớp', email: 'Email', emailSv: 'Email sinh viên',
    save: 'Lưu', introBack: 'Lùi lại', introNext: 'Tiếp', introStart: 'Bắt đầu', madeBy: 'Tạo bởi ', credit: 'Dự án này được làm bởi ',
    empty: 'Chưa có thông tin. Bấm nút cài đặt ở góc trên để nhập API key và thông tin sinh viên.',
    noName: 'Chưa có tên', noMssv: 'Chưa có MSSV', noKhoaLop: 'Chưa có khoa, lớp', noKey: 'Chưa có API key', keyUnknown: 'Key không rõ loại',
    detectedNone: '→ không nhận ra', keyHint: 'Key này không có tiền tố quen thuộc ({p}), hãy chọn nhà cung cấp ở dưới.',
    profileN: 'Hồ sơ {n}', saved: 'Đã lưu', savedLoading: 'Đã lưu. Đang lấy danh sách model...', savedUsing: 'Đã lưu · AI sẽ dùng: {m}',
    exported: 'Đã xuất {n} hồ sơ', imported: 'Đã nhập {n} hồ sơ', importedSkip: ' · bỏ qua {n} hồ sơ đã có', importBad: 'File không đúng định dạng hồ sơ',
    errNoKey: 'Chưa có API key. Nhập trong Cài đặt rồi bấm Lưu.', errNotForm: 'Mở một Google Form rồi bấm lại.', errNoQuestions: 'Không tìm thấy câu hỏi nào trên trang này.',
    cancelled: 'Đã hủy.', nQ: '{n} câu', ticked: 'đã tick ô ghi email', tickFail: 'chưa tick được ô ghi email', choosingModel: 'đang chọn model',
    parts: '{m} · {d}/{n} phần · {t}s', partMsg: 'Phần {n}: {msg}', retryMsg: 'Hỏi lại: {msg}', reaskMissing: '{d}/{n} câu · hỏi lại {k} câu thiếu',
    skipped: 'Chưa điền được {n} câu, bạn điền tay hoặc bấm Hỏi lại ở dưới.', partErrors: '{e}/{n} phần bị lỗi: {msg}',
    unsureNote: '{n} câu AI chưa chắc, đã tô viền cam trên form.', checkSubmit: 'Kiểm tra lại rồi tự bấm Gửi.',
    multiPage: 'Form nhiều trang: bấm "Sang trang sau và điền tiếp".', pageN: 'Trang {n}',
    nextStuck: 'Chưa sang được trang sau. Có thể còn câu bắt buộc chưa điền, bạn kiểm tra rồi bấm lại.',
    lastPage: 'Đây là trang cuối. Kiểm tra lại rồi tự bấm Gửi.',
    tokens: 'Token lần này: {i} gửi · {o} nhận. Tổng từ trước tới giờ: {t}.',
    badgeUnsure: 'Nên xem lại (AI chưa chắc)', badgeSkip: 'Chưa điền được',
    intro: [
      ['Điền Google Form giúp bạn', ['Mở một Google Form rồi bấm Fill. AI đọc câu hỏi, chọn đáp án và điền vào form.', 'Tiện ích chỉ điền, không bao giờ tự bấm Gửi. Bạn kiểm tra lại rồi tự gửi.']],
      ['Lấy API key miễn phí', ['Vào Google AI Studio, đăng nhập bằng Gmail, bấm "Create API key" rồi chép key.', 'Dán key vào ô API key trong phần Cài đặt (nút bánh răng).'], 'Mở Google AI Studio'],
      ['Nhập thông tin sinh viên', ['Điền họ tên, MSSV, khoa, lớp và email một lần là xong.', 'Có thể lưu nhiều hồ sơ để điền form cho bạn bè, rồi chọn người ở ô "Điền cho".']],
      ['Thông tin ở lại trên máy bạn', ['AI chỉ thấy câu hỏi của form. MSSV, họ tên, email… được điền ngay trên máy và không gửi cho AI.', 'API key cũng chỉ lưu trên trình duyệt này.']],
    ],
  },
  en: {
    title: 'Fill Google Form', settings: 'Settings', back: 'Back', fillFor: 'Fill for',
    fill: 'Fill', cancel: 'Cancel', s1: 'Read questions', s2: 'Ask AI', s3: 'Fill answers',
    review: 'Worth a second look', reask: 'Ask again', asking: 'Asking...', refilled: 'Filled again', reaskFail: 'Not yet, try again',
    tagUnsure: 'AI not sure', tagSkip: 'Not filled', tagNoProfile: 'Missing in Settings',
    nextPage: 'Next page and keep filling',
    general: 'General', language: 'Language', aiGroup: 'AI connection', apiKey: 'API key', model: 'AI model', modelAuto: 'Automatic (recommended)',
    advanced: 'Advanced', provider: 'Provider', providerAuto: 'Detect automatically', maxTokens: 'Answer token limit', maxTokensNote: '(lower is cheaper, default 1024)',
    autoNext: 'Multi-page forms: go to the next page and keep filling', autoNextNote: 'Only moves on when the current page is fully filled. Never presses Submit.',
    shortcut: 'Fill shortcut', shortcutNote: 'Change it on your browser\'s extension shortcuts page.', shortcutNone: 'not set',
    logOn: 'Keep a log of each Fill', logNote: 'Stored on this device only, last 10 runs. No API key, student info or answers.',
    logView: 'View', logCopy: 'Copy', logCopied: 'Copied', logClear: 'Clear', logEmpty: 'No log yet.',
    student: 'Student info', profile: 'Profile', addProfile: 'Add profile', delProfile: 'Delete profile', delConfirm: 'Click again to delete',
    exportProfiles: 'Export profiles', importProfiles: 'Import profiles',
    hoTen: 'Full name', mssv: 'Student ID', khoa: 'Faculty', lop: 'Class', email: 'Email', emailSv: 'Student email',
    save: 'Save', introBack: 'Back', introNext: 'Next', introStart: 'Get started', madeBy: 'Made by ', credit: 'This project is made by ',
    empty: 'No info yet. Click the settings button at the top to add your API key and student info.',
    noName: 'No name', noMssv: 'No student ID', noKhoaLop: 'No faculty or class', noKey: 'No API key', keyUnknown: 'Unknown key type',
    detectedNone: '→ not recognized', keyHint: 'This key has no known prefix ({p}), choose the provider below.',
    profileN: 'Profile {n}', saved: 'Saved', savedLoading: 'Saved. Loading models...', savedUsing: 'Saved · AI will use: {m}',
    exported: 'Exported {n} profiles', imported: 'Imported {n} profiles', importedSkip: ' · skipped {n} existing', importBad: 'This file is not a profile file',
    errNoKey: 'No API key yet. Add it in Settings and click Save.', errNotForm: 'Open a Google Form and try again.', errNoQuestions: 'No questions found on this page.',
    cancelled: 'Cancelled.', nQ: '{n} questions', ticked: 'email checkbox ticked', tickFail: 'could not tick the email checkbox', choosingModel: 'choosing model',
    parts: '{m} · {d}/{n} parts · {t}s', partMsg: 'Part {n}: {msg}', retryMsg: 'Retry: {msg}', reaskMissing: '{d}/{n} · asking again for {k} missing',
    skipped: '{n} questions not filled, fill them by hand or click Ask again below.', partErrors: '{e}/{n} parts failed: {msg}',
    unsureNote: 'AI was not sure about {n} questions, outlined in orange on the form.', checkSubmit: 'Check the answers, then press Submit yourself.',
    multiPage: 'Multi-page form: click "Next page and keep filling".', pageN: 'Page {n}',
    nextStuck: 'Could not move to the next page. A required question may be empty, check it and try again.',
    lastPage: 'This is the last page. Check the answers, then press Submit yourself.',
    tokens: 'Tokens this time: {i} sent · {o} received. All-time total: {t}.',
    badgeUnsure: 'Worth a look (AI not sure)', badgeSkip: 'Not filled',
    intro: [
      ['Fills Google Forms for you', ['Open a Google Form and click Fill. The AI reads the questions, picks answers and fills them in.', 'It only fills. It never presses Submit, you check and submit yourself.']],
      ['Get a free API key', ['Go to Google AI Studio, sign in with Gmail, click "Create API key" and copy it.', 'Paste it into the API key box in Settings (the gear button).'], 'Open Google AI Studio'],
      ['Add your student info', ['Enter name, student ID, faculty, class and email once.', 'You can save several profiles to fill forms for friends, then pick one under "Fill for".']],
      ['Your info stays on your device', ['The AI only sees the form\'s questions. Student ID, name and email are filled on your device and never sent to the AI.', 'Your API key is stored only in this browser.']],
    ],
  },
};
let LANG = 'vi';
// Lấy chữ theo ngôn ngữ đang chọn; thiếu thì dùng tiếng Việt. {tên} được thay bằng vars.tên.
function t(key, vars = {}) {
  const text = STR[LANG][key] ?? STR.vi[key] ?? key;
  if (typeof text !== 'string') return text;  // ví dụ: các trang giới thiệu
  return text.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
}

// Đổi chữ cho mọi thẻ có data-i18n (nội dung) và data-i18n-title (chú thích khi rê chuột).
function applyI18n() {
  document.documentElement.lang = LANG;
  for (const node of document.querySelectorAll('[data-i18n]')) {
    node.textContent = t(node.dataset.i18n);
  }
  for (const node of document.querySelectorAll('[data-i18n-title]')) {
    node.title = t(node.dataset.i18nTitle);
    node.setAttribute('aria-label', node.title);
  }
}
