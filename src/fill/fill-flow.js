// Nút Fill và "Sang trang sau": điền từng trang, tự sang trang khi được phép.

const GOOGLE_FORM_URL = /^https:\/\/docs\.google\.com\/forms\//;

function showRunningUi() {
  $('fill').hidden = true;
  $('nextPage').hidden = true;
  $('cancel').hidden = false;
  $('steps').hidden = false;
  $('review').hidden = true;
  status('');
}

function showIdleUi() {
  $('fill').hidden = false;
  $('cancel').hidden = true;
}

function startLogIfEnabled(settings) {
  if (!settings.logOn) return;
  log = [`=== ${new Date().toLocaleString('vi-VN')} · v${chrome.runtime.getManifest().version}`];
  log.t0 = Date.now();
}

async function getFormTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!GOOGLE_FORM_URL.test(tab.url || '')) throw new Error(t('errNotForm'));
  return tab;
}

// Câu nên xem lại của trang vừa điền: câu AI chưa chắc và câu chưa điền được.
function buildReview(result) {
  const review = new Map();
  for (const index of result.unsure) review.set(index, 'unsure');
  for (const question of result.left) review.set(question.i, 'skip');
  return review;
}

// Tự sang trang sau chỉ khi trang này đã điền đủ, không lỗi, không có câu cần xem lại.
function canGoNextAutomatically(settings, result, pageInfo) {
  if (!settings.autoNext || !pageInfo.hasNext) return false;
  return !result.left.length && !result.errors.length && !result.unsure.length;
}

function nextStepHint(triedAutoNext, pageInfo) {
  if (triedAutoNext) return t('nextStuck');
  if (pageInfo.hasNext) return t('multiPage');
  return t('checkSubmit');
}

async function showResult(result, pageInfo, triedAutoNext) {
  const total = await addTokens();
  const lines = [];
  if (result.left.length) lines.push(t('skipped', { n: result.left.length }));
  if (result.unsure.length) lines.push(t('unsureNote', { n: result.unsure.length }));
  if (result.errors.length) {
    lines.push(t('partErrors', { e: result.errors.length, n: result.chunks.length, msg: result.errors[0] }));
  }
  lines.push(nextStepHint(triedAutoNext, pageInfo));
  if (USAGE.in || USAGE.out) {
    lines.push(t('tokens', { i: num(USAGE.in), o: num(USAGE.out), t: num(total) }));
  }
  L(`Tokens: in ${USAGE.in}, out ${USAGE.out}`);

  const hasProblem = result.errors.length > 0 || result.left.length > 0 || triedAutoNext;
  status(lines.join('\n'), hasProblem);
  $('nextPage').hidden = !pageInfo.hasNext;
}

// Điền trang hiện tại, rồi các trang sau nếu được tự sang trang.
async function fillPages(settings, tab, model, firstPage, note) {
  let page = firstPage;
  while (true) {
    const result = await fillPage(settings, tab, model, page, note);
    const pageInfo = await run(tab, formPage, [false]);
    last = { s: settings, tab, model, page, byI: result.byI, sig: pageInfo.sig, review: buildReview(result) };
    markOnForm();
    renderReview();

    const autoNext = canGoNextAutomatically(settings, result, pageInfo);
    if (autoNext && await goNext(tab)) {
      page++;
      continue;
    }
    await showResult(result, pageInfo, autoNext);
    return;
  }
}

// nextFirst = true: bấm "Tiếp" trên form trước rồi mới điền.
async function startFill(nextFirst) {
  controller = new AbortController();
  showRunningUi();
  resetTokenCount();
  let settings = {};
  try {
    settings = await chrome.storage.local.get(null);
    startLogIfEnabled(settings);
    const note = message => {
      status(message);
      L(message);
    };
    if (!settings.apiKey) {
      showView('settings');
      throw new Error(t('errNoKey'));
    }
    const tab = await getFormTab();
    step('s2', 'run', t('choosingModel'));
    const model = await resolveModel(settings);

    const firstPage = nextFirst && last ? last.page + 1 : 1;
    if (nextFirst && !(await goNext(tab))) throw new Error(t('nextStuck'));
    await fillPages(settings, tab, model, firstPage, note);
  } catch (error) {
    const cancelled = controller.signal.aborted;
    status(cancelled ? t('cancelled') : error.message, true);
    L(cancelled ? 'Cancelled by user' : `Error: ${error.message}`);
    addTokens();
  } finally {
    L('End');
    saveLog(settings);
    showIdleUi();
  }
}

$('fill').onclick = () => startFill(false);
$('nextPage').onclick = () => startFill(true);
