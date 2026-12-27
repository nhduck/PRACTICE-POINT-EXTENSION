// Gửi yêu cầu tới API của từng nhà cung cấp: thử lại khi quá tải, đếm token.

const MAX_TOKENS_DEFAULT = 1024;
const MAX_TOKENS_LIMIT = 16384;
const RETRY_STATUS = [429, 500, 502, 503, 504];
const RETRY_DELAYS_MS = [1500, 4000];
const SLOW_THINKING_TOKENS = 200;

// onStep(text) báo tiến trình lên popup; signal để nút Hủy dừng giữa chừng.
async function callAI(settings, prompt, onStep = () => {}, model = null, signal = null) {
  const apiKey = cleanKey(settings.apiKey);
  const provider = providerOf(settings);
  if (!provider) throw new Error('Không nhận ra loại API key. Chọn nhà cung cấp trong Cài đặt.');

  const usedModel = model || await resolveModel(settings);
  const maxTokens = parseInt(settings.maxTokens, 10) || MAX_TOKENS_DEFAULT;
  try {
    return await chat({ provider, apiKey, model: usedModel, maxTokens, prompt, onStep, signal });
  } catch (error) {
    await forgetModelListIfBroken(settings, error);
    throw error;
  }
}

// Tắt hoặc giảm "suy nghĩ" để trả lời nhanh. Model không nhận tham số này thì chat() gửi lại không có nó.
function speedParams(provider, model) {
  if (provider === 'gemini') {
    if (/pro/.test(model)) return {};
    if (/gemini-2\.5/.test(model)) return { thinkingConfig: { thinkingBudget: 0 } };
    return { thinkingConfig: { thinkingLevel: 'minimal' } };
  }
  if (provider === 'openai' && /^(gpt-5|o\d)/.test(model)) return { reasoning_effort: 'minimal' };
  if (provider === 'groq' && /gpt-oss/.test(model)) return { reasoning_effort: 'low' };
  if (provider === 'xai' && /mini/.test(model)) return { reasoning_effort: 'low' };
  return {};
}

function anthropicRequest(apiKey, model, maxTokens, prompt, speed) {
  return {
    url: 'https://api.anthropic.com/v1/messages',
    headers: anthropicHeaders(apiKey),
    body: { model, max_tokens: maxTokens, messages: [{ role: 'user', content: prompt }] },
    text: data => data.content?.map(part => part.text || '').join(''),
    truncated: data => data.stop_reason === 'max_tokens',
    speed,
  };
}

function geminiRequest(apiKey, model, maxTokens, prompt, speed) {
  return {
    url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    headers: { 'x-goog-api-key': apiKey },
    body: {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', maxOutputTokens: maxTokens, ...speed },
    },
    text: data => {
      const parts = data.candidates?.[0]?.content?.parts || [];
      return parts.filter(part => !part.thought).map(part => part.text || '').join('');
    },
    truncated: data => data.candidates?.[0]?.finishReason === 'MAX_TOKENS',
    speed,
  };
}

// OpenAI và các bên dùng cùng kiểu API (OpenRouter, Groq, xAI, DeepSeek, Mistral).
function openAiStyleRequest(provider, apiKey, model, maxTokens, prompt, speed) {
  // OpenAI mới chỉ nhận max_completion_tokens; các bên còn lại vẫn dùng max_tokens.
  const limit = provider === 'openai' ? { max_completion_tokens: maxTokens } : { max_tokens: maxTokens };
  // OpenRouter tùy model có hỗ trợ JSON mode hay không nên bỏ qua.
  const jsonMode = provider === 'openrouter' ? {} : { response_format: { type: 'json_object' } };
  return {
    url: PROVIDERS[provider].url,
    headers: { authorization: 'Bearer ' + apiKey },
    body: { model, messages: [{ role: 'user', content: prompt }], ...limit, ...jsonMode, ...speed },
    text: data => data.choices?.[0]?.message?.content,
    truncated: data => data.choices?.[0]?.finish_reason === 'length',
    speed,
  };
}

function buildRequest(provider, apiKey, model, maxTokens, prompt, fast = true) {
  const speed = fast ? speedParams(provider, model) : {};
  if (provider === 'anthropic') return anthropicRequest(apiKey, model, maxTokens, prompt, speed);
  if (provider === 'gemini') return geminiRequest(apiKey, model, maxTokens, prompt, speed);
  return openAiStyleRequest(provider, apiKey, model, maxTokens, prompt, speed);
}

// Số token đã dùng, cộng dồn qua mọi lần gọi; popup đặt lại về 0 trước mỗi lần Fill.
const USAGE = { in: 0, out: 0 };

function addUsage(data) {
  const usage = data?.usageMetadata || data?.usage || {};
  const geminiOut = (usage.candidatesTokenCount || 0) + (usage.thoughtsTokenCount || 0);
  USAGE.in += usage.promptTokenCount || usage.prompt_tokens || usage.input_tokens || 0;
  USAGE.out += geminiOut || usage.completion_tokens || usage.output_tokens || 0;
}

function thinkingTokens(data) {
  return data.usageMetadata?.thoughtsTokenCount || data.usage?.completion_tokens_details?.reasoning_tokens || 0;
}

async function postRequest(request, signal) {
  try {
    return await fetch(request.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...request.headers },
      body: JSON.stringify(request.body),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) {
      const cancelled = new Error('Đã hủy.');
      cancelled.name = 'AbortError';
      throw cancelled;
    }
    throw error;
  }
}

async function waitOrCancel(ms, signal) {
  await new Promise(resolve => setTimeout(resolve, ms));
  signal?.throwIfAborted();
}

// Đọc kết quả; nếu vẫn quá tải sau khi đã thử lại thì đánh dấu lỗi tạm thời.
async function readResult(response) {
  try {
    return await readJson(response);
  } catch (error) {
    if (RETRY_STATUS.includes(response.status)) {
      error.retryable = true;
      error.message += '\nĐã thử lại nhiều lần. Đợi một lát rồi bấm Fill lại, hoặc chọn model khác trong ⚙.';
    }
    throw error;
  }
}

async function chat({ provider, apiKey, model, maxTokens, prompt, onStep, signal }) {
  let fast = true;            // đang gửi kèm tham số tắt "suy nghĩ"
  let tokensDoubled = false;  // đã tăng giới hạn token một lần chưa
  let overloadRetries = 0;
  let request = buildRequest(provider, apiKey, model, maxTokens, prompt, fast);

  while (true) {
    const response = await postRequest(request, signal);

    // Model không nhận tham số tắt "suy nghĩ": gửi lại bản thường.
    const speedRejected = response.status === 400 && fast && Object.keys(request.speed).length > 0;
    if (speedRejected) {
      fast = false;
      onStep(`${model} không cho tắt chế độ "suy nghĩ", sẽ chậm hơn. Nên chọn model Flash-Lite trong ⚙.`);
      request = buildRequest(provider, apiKey, model, maxTokens, prompt, fast);
      overloadRetries = 0;
      continue;
    }

    const overloaded = RETRY_STATUS.includes(response.status);
    if (overloaded && overloadRetries < RETRY_DELAYS_MS.length) {
      const delay = RETRY_DELAYS_MS[overloadRetries];
      onStep(`AI đang quá tải (lỗi ${response.status}), thử lại sau ${delay / 1000}s...`);
      await waitOrCancel(delay, signal);
      overloadRetries++;
      continue;
    }

    const data = await readResult(response);
    addUsage(data);

    // Bị cắt vì hết token (model "suy nghĩ" cũng tốn token): tăng gấp đôi, thử lại một lần.
    if (request.truncated(data) && !tokensDoubled) {
      tokensDoubled = true;
      maxTokens = Math.min(maxTokens * 2, MAX_TOKENS_LIMIT);
      onStep(`Câu trả lời bị cắt vì hết token, thử lại với ${maxTokens} token...`);
      request = buildRequest(provider, apiKey, model, maxTokens, prompt, fast);
      overloadRetries = 0;
      continue;
    }

    const thought = thinkingTokens(data);
    if (thought > SLOW_THINKING_TOKENS) {
      onStep(`${model} vẫn "suy nghĩ" ${thought} token nên chậm. Nên chọn model Flash-Lite trong ⚙.`);
    }
    return parseAnswers(request.text(data) || '');
  }
}
