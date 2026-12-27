// Các nhà cung cấp AI và cách nhận ra nhà cung cấp từ API key.

const PROVIDERS = {
  anthropic: { name: 'Anthropic (Claude)', model: 'claude-haiku-4-5' },
  openrouter: { name: 'OpenRouter', model: 'openai/gpt-4o-mini', url: 'https://openrouter.ai/api/v1/chat/completions' },
  groq: { name: 'Groq', model: 'llama-3.3-70b-versatile', url: 'https://api.groq.com/openai/v1/chat/completions' },
  xai: { name: 'xAI (Grok)', model: 'grok-3-mini', url: 'https://api.x.ai/v1/chat/completions' },
  gemini: { name: 'Google Gemini', model: 'gemini-flash-latest' },
  openai: { name: 'OpenAI', model: 'gpt-4o-mini', url: 'https://api.openai.com/v1/chat/completions' },
  deepseek: { name: 'DeepSeek', model: 'deepseek-chat', url: 'https://api.deepseek.com/chat/completions' },
  mistral: { name: 'Mistral', model: 'mistral-small-latest', url: 'https://api.mistral.ai/v1/chat/completions' },
};
const KNOWN_PREFIXES = 'sk-ant-, sk-, sk-proj-, sk-or-, gsk_, xai-, AIza, AQ.';

// Anthropic cần các header riêng này (dùng khi hỏi AI và khi lấy danh sách model).
function anthropicHeaders(apiKey) {
  return {
    'x-api-key': apiKey,
    'anthropic-version': '2023-06-01',
    'anthropic-dangerous-direct-browser-access': 'true',
  };
}

// Key dán vào hay dính khoảng trắng, dấu nháy hoặc chữ "Bearer".
function cleanKey(key) {
  let cleaned = String(key || '').trim();
  cleaned = cleaned.replace(/^bearer\s+/i, '');      // bỏ chữ "Bearer " ở đầu
  cleaned = cleaned.replace(/^["'`]+|["'`]+$/g, '');  // bỏ dấu nháy hai đầu
  cleaned = cleaned.replace(/\s+/g, '');             // bỏ mọi khoảng trắng còn lại
  return cleaned;
}

// Người dùng chọn tay thì theo lựa chọn đó, không thì đoán theo key.
function providerOf(s) {
  return (s.provider && PROVIDERS[s.provider]) ? s.provider : detectProvider(s.apiKey);
}

// Thứ tự quan trọng: tiền tố dài/cụ thể trước "sk-".
// DeepSeek và Mistral không có tiền tố riêng: chọn tay trong Cài đặt.
function detectProvider(key) {
  key = cleanKey(key);
  const low = key.toLowerCase();
  if (low.startsWith('sk-ant-')) return 'anthropic';
  if (low.startsWith('sk-or-')) return 'openrouter';
  if (low.startsWith('gsk_')) return 'groq';
  if (low.startsWith('xai-')) return 'xai';
  if (key.startsWith('AIza') || key.startsWith('AQ.')) return 'gemini'; // AQ. = key mới của Google AI Studio
  if (low.startsWith('sk-')) return 'openai';
  return null;
}
