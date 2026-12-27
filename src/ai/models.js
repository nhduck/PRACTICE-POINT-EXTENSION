// Lấy danh sách model của key và chọn model rẻ, nhanh.

// Model rẻ, đủ tốt để điền form, theo từng nhà cung cấp.
const PREFERRED_MODELS = {
  anthropic: /haiku/,
  openai: /^gpt-[\d.]+o?-mini$/,
  openrouter: /^openai\/gpt-[\d.]+o?-mini$/,
  groq: /gpt-oss-120b|llama-3\.3-70b-versatile/,
  xai: /^grok-[\d.]+(-fast|-mini)/,
  gemini: /^gemini-flash(-lite)?-latest$|^gemini-[\d.]+-flash(-lite)?$/,
  deepseek: /^deepseek-chat$/,
  mistral: /^mistral-small-latest$/,
};

// Model không dùng để trò chuyện (nhúng, giọng nói, ảnh...): không hiện trong ô chọn.
const NOT_CHAT = /embed|tts|whisper|audio|image|vision|moderation|realtime|transcri|search|dall-e|guard|aqa|imagen|veo|learnlm|computer-use|robotics|native|live|codex|-instruct$/i;

const MAX_MODELS_IN_LIST = 40;
// Đổi chữ này khi đổi cách xếp hạng, để danh sách cũ đã lưu được lấy lại.
const MODEL_CACHE_VERSION = 'v2';

function modelCreatedTime(model) {
  return model.created || Date.parse(model.created_at) || 0;
}

// Bản nano xếp cuối. Bản lite giữ nguyên thứ tự vì nhanh và đủ tốt cho form.
function isTinyModel(model) {
  return /nano/.test(model.id) ? 1 : 0;
}

function compareModels(a, b) {
  const bySize = isTinyModel(a) - isTinyModel(b);
  if (bySize) return bySize;
  const byDate = modelCreatedTime(b) - modelCreatedTime(a);
  if (byDate) return byDate;
  return b.id.localeCompare(a.id, 'en', { numeric: true });
}

// Các model phù hợp, tốt nhất trước.
function rankModels(provider, list) {
  return list
    .filter(model => PREFERRED_MODELS[provider].test(model.id))
    .sort(compareModels)
    .map(model => model.id);
}

function chooseModel(provider, list) {
  return rankModels(provider, list)[0] || null;
}

// Địa chỉ và header để lấy danh sách model của từng nhà cung cấp.
function modelListRequest(provider, apiKey) {
  const bearer = { authorization: 'Bearer ' + apiKey };
  const requests = {
    anthropic: { url: 'https://api.anthropic.com/v1/models?limit=100', headers: anthropicHeaders(apiKey) },
    openai: { url: 'https://api.openai.com/v1/models', headers: bearer },
    openrouter: { url: 'https://openrouter.ai/api/v1/models', headers: bearer },
    groq: { url: 'https://api.groq.com/openai/v1/models', headers: bearer },
    xai: { url: 'https://api.x.ai/v1/models', headers: bearer },
    deepseek: { url: 'https://api.deepseek.com/models', headers: bearer },
    mistral: { url: 'https://api.mistral.ai/v1/models', headers: bearer },
    gemini: { url: 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000', headers: { 'x-goog-api-key': apiKey } },
  };
  return requests[provider];
}

function readGeminiModels(data) {
  const models = data.models || [];
  return models
    .filter(model => model.supportedGenerationMethods?.includes('generateContent'))
    .map(model => ({ id: model.name.replace(/^models\//, ''), name: model.displayName }));
}

function readOpenAiStyleModels(data) {
  const models = data.data || [];
  return models.map(model => ({ ...model, name: model.display_name || model.name }));
}

async function listModels(provider, apiKey) {
  const request = modelListRequest(provider, apiKey);
  const response = await fetch(request.url, { headers: request.headers });
  const data = await readJson(response);
  if (provider === 'gemini') return readGeminiModels(data);
  return readOpenAiStyleModels(data);
}

// Danh sách cho ô chọn: các model tự chọn trước, rồi tới các model trò chuyện khác.
function buildModelChoices(list, ranked) {
  const others = list
    .filter(model => !ranked.includes(model.id) && !NOT_CHAT.test(model.id))
    .map(model => model.id);
  const nameOf = id => list.find(model => model.id === id)?.name || id;
  // shortcut: OpenRouter có hàng trăm model, chỉ hiện 40 cái đầu.
  return [...ranked, ...others]
    .slice(0, MAX_MODELS_IN_LIST)
    .map(id => ({ id, name: nameOf(id) }));
}

// Danh sách model của key, nhớ lại theo key: ranked = thứ tự tự chọn, all = cho ô chọn.
async function getModels(settings, refresh = false) {
  const apiKey = cleanKey(settings.apiKey);
  const provider = providerOf(settings);
  const tag = `${MODEL_CACHE_VERSION}:${provider}:${apiKey.slice(-6)}`;

  const { models: cached } = await chrome.storage.local.get('models');
  if (!refresh && cached?.tag === tag) return cached;

  const fallback = { tag, ranked: [PROVIDERS[provider].model], all: [] };
  let list;
  try {
    list = await listModels(provider, apiKey);
  } catch {
    return fallback;
  }

  const ranked = rankModels(provider, list);
  const result = {
    tag,
    ranked: ranked.length ? ranked : fallback.ranked,
    all: buildModelChoices(list, ranked),
  };
  await chrome.storage.local.set({ models: result });
  return result;
}

// Model người dùng chọn, hoặc model tốt nhất tự chọn. Không tự chuyển sang model khác.
// Model tự chọn bị lỗi hẳn: xóa danh sách đã nhớ để lần sau dò lại.
async function forgetModelListIfBroken(settings, error) {
  const isAutoModel = !(settings.model || '').trim();
  const isLasting = !error.retryable && error.name !== 'AbortError';
  if (isAutoModel && isLasting) await chrome.storage.local.remove('models');
}

async function resolveModel(settings) {
  const chosen = (settings.model || '').trim();
  if (chosen) return chosen;
  const models = await getModels(settings);
  return models.ranked[0];
}
