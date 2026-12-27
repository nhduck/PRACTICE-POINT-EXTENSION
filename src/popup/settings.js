// Cài đặt: API key, nhà cung cấp, model, tùy chọn và nút Lưu.

let saved = {};  // cài đặt đã đọc lúc mở popup (main.js), cập nhật khi bấm Lưu

const FIELDS = ['apiKey', 'provider', 'model', 'maxTokens', 'mssv', 'hoTen', 'khoa', 'lop', 'email', 'emailSv'];

function detectedText(key, provider) {
  if (!key) return '';
  if (!provider) return t('detectedNone');
  return `→ ${provider.name}`;
}

// Cho người dùng thấy key thuộc nhà cung cấp nào.
function showProvider() {
  const key = cleanKey($('apiKey').value);
  const autoId = detectProvider(key);
  const provider = PROVIDERS[$('provider').value || autoId];

  $('detected').textContent = detectedText(key, provider);
  $('hint').textContent = key && !provider ? t('keyHint', { p: KNOWN_PREFIXES }) : '';

  const autoOption = $('provider').options[0];
  autoOption.textContent = autoId ? `${t('providerAuto')} (${PROVIDERS[autoId].name})` : t('providerAuto');
  // Không nhận ra key: mở phần Nâng cao để chọn nhà cung cấp bằng tay.
  if (key && !provider) $('advanced').open = true;
}

// Đổ danh sách model của key vào ô chọn; "Tự động" ghi rõ model đang được dùng.
// Trả về tên model sẽ dùng, hoặc null khi chưa có key.
async function fillModelList(settings, refresh = false) {
  const select = $('model');
  const chosen = settings.model || '';
  select.length = 1;  // chỉ giữ dòng "Tự động"
  select.options[0].textContent = t('modelAuto');
  if (!settings.apiKey || !providerOf(settings)) return null;

  const models = await getModels(settings, refresh);
  const nameOf = id => models.all.find(model => model.id === id)?.name || id;
  const autoModel = models.ranked[0];
  select.options[0].textContent = `${t('modelAuto')}: ${nameOf(autoModel)}`;
  for (const model of models.all) select.add(new Option(model.name, model.id));

  // Model đã lưu nhưng không còn trong danh sách: vẫn giữ để người dùng thấy.
  const isListed = [...select.options].some(option => option.value === chosen);
  if (chosen && !isListed) select.add(new Option(chosen, chosen));
  select.value = chosen;
  return nameOf(chosen || autoModel);
}

function readSettingsInputs() {
  const data = {};
  for (const field of FIELDS) data[field] = $(field).value.trim();
  data.apiKey = cleanKey(data.apiKey);
  $('apiKey').value = data.apiKey;
  return data;
}

async function saveSettings() {
  const data = readSettingsInputs();
  profiles[active] = pick(data);
  data.profiles = profiles;
  data.active = active;
  renderProfiles();
  await chrome.storage.local.set(data);
  Object.assign(saved, data);
  showSummary(data);

  $('saved').textContent = t('savedLoading');
  const usedModel = await fillModelList(data, true);
  $('saved').textContent = usedModel ? t('savedUsing', { m: usedModel }) : t('saved');
}

// Phím tắt (khai báo trong manifest "commands"): background.js mở popup và đánh dấu autoFillAt.
async function showShortcut() {
  let commands = [];
  if (chrome.commands?.getAll) commands = await chrome.commands.getAll().catch(() => []);
  const fillCommand = (commands || []).find(command => command.name === 'fill-form');
  $('shortcutKey').textContent = fillCommand?.shortcut || t('shortcutNone');
}

for (const [id, provider] of Object.entries(PROVIDERS)) {
  $('provider').add(new Option(provider.name, id));
}
$('apiKey').addEventListener('input', showProvider);
$('provider').addEventListener('change', showProvider);
$('autoNext').addEventListener('change', () => chrome.storage.local.set({ autoNext: $('autoNext').checked }));
$('save').onclick = saveSettings;
