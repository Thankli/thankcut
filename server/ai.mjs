// Built-in AI assistant (API mode). Any OpenAI-compatible provider (DeepSeek, Kimi, GLM,
// Qwen, Doubao, Gemini, OpenAI, OpenRouter, SiliconFlow, Ollama…) or Claude via the
// official Anthropic SDK. The model edits the timeline through tools; every edit goes
// through the same validation as the wb CLI.
import Anthropic from '@anthropic-ai/sdk';
import { newId, readAiConfig, writeAiConfig } from './lib.mjs';
import { TOOL_DEFS, runTool, imageGenConfig, IMAGE_GEN_DEFAULTS } from './tools.mjs';
import { buildAgentSystemPrompt } from '../src/aiGuide.ts';
import { getTemplate, templatePrompt, getEditor } from './templates.mjs';

/** provider presets; base URLs and model names are editable in the UI */
export const PROVIDERS = {
  deepseek: { name: 'DeepSeek', kind: 'openai', baseUrl: 'https://api.deepseek.com', model: 'deepseek-chat', vision: false, keyUrl: 'https://platform.deepseek.com/api_keys' },
  kimi: { name: 'Kimi（月之暗面）', kind: 'openai', baseUrl: 'https://api.moonshot.cn/v1', model: '', vision: false, keyUrl: 'https://platform.moonshot.cn/console/api-keys' },
  glm: { name: '智谱 GLM', kind: 'openai', baseUrl: 'https://open.bigmodel.cn/api/paas/v4', model: '', vision: false, keyUrl: 'https://open.bigmodel.cn/usercenter/apikeys' },
  qwen: { name: '通义千问', kind: 'openai', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: '', vision: false, keyUrl: 'https://bailian.console.aliyun.com/' },
  doubao: { name: '豆包（火山方舟）', kind: 'openai', baseUrl: 'https://ark.cn-beijing.volces.com/api/v3', model: '', vision: false, keyUrl: 'https://console.volcengine.com/ark' },
  gemini: { name: 'Gemini', kind: 'openai', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', model: '', vision: true, keyUrl: 'https://aistudio.google.com/apikey' },
  openai: { name: 'OpenAI', kind: 'openai', baseUrl: 'https://api.openai.com/v1', model: '', vision: true, keyUrl: 'https://platform.openai.com/api-keys' },
  claude: { name: 'Claude（Anthropic）', kind: 'anthropic', baseUrl: '', model: 'claude-opus-5-5', vision: true, keyUrl: 'https://platform.claude.com/settings/keys' },
  custom: { name: '其他（OpenAI 兼容）', kind: 'openai', baseUrl: '', model: '', vision: false, keyUrl: '' },
};

const readConfig = readAiConfig;
const writeConfig = writeAiConfig;
const providerCfg = (c, id) => ({ ...PROVIDERS[id], ...(c.providers[id] ?? {}), id });
const publicConfig = () => {
  const c = readConfig();
  const providers = {};
  for (const id of Object.keys(PROVIDERS)) {
    const p = providerCfg(c, id);
    providers[id] = { name: p.name, kind: p.kind, baseUrl: p.baseUrl, model: p.model, vision: !!p.vision, keyUrl: p.keyUrl, hasKey: !!p.apiKey, keyTail: p.apiKey ? p.apiKey.slice(-4) : '' };
  }
  const search = c.search ?? {};
  return {
    active: c.active in PROVIDERS ? c.active : 'deepseek',
    providers,
    search: { pexels: { hasKey: !!search.pexels, keyTail: search.pexels ? search.pexels.slice(-4) : '' }, pixabay: { hasKey: !!search.pixabay, keyTail: search.pixabay ? search.pixabay.slice(-4) : '' } },
    imageGen: (() => {
      const g = imageGenConfig();
      return { provider: g.provider, baseUrl: g.baseUrl, model: g.model, quality: g.quality, resolution: g.resolution, hasKey: !!g.apiKey, keyTail: g.apiKey ? g.apiKey.slice(-4) : '', providers: Object.fromEntries(Object.entries(IMAGE_GEN_DEFAULTS).map(([k, v]) => [k, { name: v.name, baseUrl: v.baseUrl, model: v.model }])) };
    })(),
  };
};

// ---------------- provider adapters ----------------
// Each adapter runs ONE model turn: streams text via onText, appends the assistant message
// to session.messages (native format), and returns { calls: [{id, name, args, bad}], stop }.

/** Claude models where server-side refusal fallback ("default" routing) is supported */
const CLAUDE_FALLBACK = /^claude-(fable-5-1|opus-5-5|opus-5|sonnet-5-5)$/;
/** Claude models that accept output_config.effort */
const CLAUDE_EFFORT = /^claude-(fable-5|opus-5|opus-4-[5-8]|sonnet-5|sonnet-4-6|haiku-5-5)/;

/**
 * Claude output budgets: current models (Opus 5.5, Sonnet 5.5, Haiku 5.5, Fable 5.2 …) accept up to
 * 128K with streaming; older ones less. Start high, step down on a 400 about max_tokens, remember it.
 */
const CLAUDE_BUDGETS = [128000, 64000, 32000, 16000, 8192];
const claudeBudget = new Map(); // `${baseUrl}|${model}` -> accepted max_tokens

const anthropicTurn = async (cfg, session, system, tools, onText, signal, onCode = () => {}) => {
  const client = new Anthropic({ apiKey: cfg.apiKey, ...(cfg.baseUrl ? { baseURL: cfg.baseUrl } : {}) });
  const model = cfg.model || 'claude-opus-5-5';
  const bkey = `${cfg.baseUrl}|${model}`;
  let bi = Math.max(0, CLAUDE_BUDGETS.indexOf(claudeBudget.get(bkey) ?? CLAUDE_BUDGETS[0]));
  const params = {
    model,
    max_tokens: CLAUDE_BUDGETS[bi],
    system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
    tools: tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.parameters, eager_input_streaming: true })),
    messages: session.messages,
  };
  if (CLAUDE_EFFORT.test(params.model)) params.output_config = { effort: 'high' };
  if (CLAUDE_FALLBACK.test(params.model) && !cfg.baseUrl) {
    params.betas = ['server-side-fallback-2026-07-01'];
    params.fallbacks = 'default';
  }
  let msg;
  for (;;) {
    params.max_tokens = CLAUDE_BUDGETS[bi];
    const stream = client.beta.messages.stream(params, { signal });
    let streamed = false;
    stream.on('text', (d) => {
      streamed = true;
      onText(d);
    });
    // the tool input (e.g. a patch) as it is being written
    let toolBlock = null;
    stream.on('streamEvent', (ev) => {
      if (ev.type === 'content_block_start' && ev.content_block?.type === 'tool_use') toolBlock = { key: 'a' + ev.index + ':' + ev.content_block.id, name: ev.content_block.name };
      else if (ev.type === 'content_block_delta' && ev.delta?.type === 'input_json_delta' && toolBlock) {
        streamed = true;
        onCode(toolBlock.key, toolBlock.name, ev.delta.partial_json);
      }
    });
    try {
      msg = await stream.finalMessage();
      break;
    } catch (err) {
      // the model doesn't allow this many output tokens: try the next smaller budget
      if (err instanceof Anthropic.BadRequestError && !streamed && /max_tokens/i.test(err.message) && bi < CLAUDE_BUDGETS.length - 1) {
        bi++;
        continue;
      }
      // with eager input streaming, an unparseable tool input rejects here; history is
      // untouched, so the turn can simply be re-issued. API errors are real failures.
      if (err instanceof Anthropic.APIError || signal.aborted) throw err;
      return { calls: [], stop: 'retry' };
    }
  }
  claudeBudget.set(bkey, CLAUDE_BUDGETS[bi]);
  session.messages.push({ role: 'assistant', content: msg.content });
  if (msg.stop_reason === 'refusal') return { calls: [], stop: 'refusal' };
  if (msg.stop_reason === 'pause_turn') return { calls: [], stop: 'pause' };
  const uses = msg.content.filter((b) => b.type === 'tool_use');
  if (uses.length && msg.stop_reason === 'max_tokens') return { calls: [], stop: 'max_tokens', pendingIds: uses.map((u) => u.id), pendingNames: uses.map((u) => u.name) };
  return {
    calls: uses.map((u) => ({ id: u.id, name: u.name, args: u.input && typeof u.input === 'object' ? u.input : {}, bad: !u.input || typeof u.input !== 'object' })),
    stop: uses.length ? 'tool' : 'end',
  };
};

const anthropicResults = (session, results) => {
  session.messages.push({
    role: 'user',
    content: results.map((r) => ({
      type: 'tool_result',
      tool_use_id: r.id,
      is_error: !!r.isError,
      content: [{ type: 'text', text: r.text }, ...(r.images ?? []).map((im) => ({ type: 'image', source: { type: 'base64', media_type: im.mime, data: im.data } }))],
    })),
  });
};

const openaiUrl = (cfg, p) => cfg.baseUrl.replace(/\/+$/, '') + p;

const openaiError = async (res) => {
  const body = await res.text().catch(() => '');
  let msg = body;
  try {
    const j = JSON.parse(body);
    msg = j.error?.message ?? j.message ?? body;
  } catch {}
  const hint = res.status === 401 || res.status === 403 ? '（API Key 不对或没有权限）' : res.status === 404 ? '（接口地址或模型名不对）' : res.status === 429 ? '（请求太频繁或余额不足）' : '';
  return new Error(`服务商返回 ${res.status}${hint}：${String(msg).slice(0, 400)}`);
};

/**
 * Output budget per reply. Writing a Remotion component or a big patch easily needs more than 8K
 * tokens (thinking models also spend part of it on reasoning), so ask for a lot and step down when
 * the provider says the number is too large. The value that worked is remembered per model.
 */
const OUTPUT_BUDGETS = [131072, 65536, 32768, 16384, 8192, 4096];
const budgetCache = new Map(); // `${baseUrl}|${model}` -> max_tokens that the provider accepted
const TOO_MANY_TOKENS = /max[_ ]?(completion[_ ]?)?tokens|max_output|output.{0,20}(token|length)|token.{0,30}(limit|exceed|range|too large|maximum|at most|less than|不能超过|超出|范围)|out of range|超出|范围/i;

const openaiTurn = async (cfg, session, system, tools, onText, signal, onCode = () => {}) => {
  if (!cfg.baseUrl) throw new Error('没有填接口地址（Base URL）');
  if (!cfg.model) throw new Error('没有选模型，请在设置里填写或点「获取模型列表」');
  const key = `${cfg.baseUrl}|${cfg.model}`;
  const known = budgetCache.get(key);
  let i = Math.max(0, OUTPUT_BUDGETS.indexOf(known?.budget ?? OUTPUT_BUDGETS[0]));
  // newer OpenAI models reject "max_tokens" and want "max_completion_tokens"
  let param = known?.param ?? 'max_tokens';
  let res;
  for (;;) {
    res = await fetch(openaiUrl(cfg, '/chat/completions'), {
      method: 'POST',
      signal,
      headers: { 'content-type': 'application/json', authorization: `Bearer ${cfg.apiKey}` },
      body: JSON.stringify({
        model: cfg.model,
        stream: true,
        [param]: OUTPUT_BUDGETS[i],
        messages: [{ role: 'system', content: system }, ...session.messages],
        tools: tools.map((t) => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.parameters } })),
      }),
    });
    if (res.ok) break;
    if (res.status === 400 || res.status === 422) {
      const body = await res.text().catch(() => '');
      if (param === 'max_tokens' && /max_completion_tokens/i.test(body) && /unsupported|not supported|instead|use/i.test(body)) {
        param = 'max_completion_tokens';
        continue;
      }
      if (TOO_MANY_TOKENS.test(body) && i < OUTPUT_BUDGETS.length - 1) {
        i++;
        continue;
      }
      throw await openaiError(new Response(body, { status: res.status }));
    }
    throw await openaiError(res);
  }
  budgetCache.set(key, { budget: OUTPUT_BUDGETS[i], param });
  let text = '';
  const calls = [];
  let finish = '';
  const dec = new TextDecoder();
  let buf = '';
  for await (const chunk of res.body) {
    buf += dec.decode(chunk, { stream: true });
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (data === '[DONE]') continue;
      let j;
      try {
        j = JSON.parse(data);
      } catch {
        continue;
      }
      if (j.error) throw new Error('服务商返回错误：' + (j.error.message ?? JSON.stringify(j.error)));
      const ch = j.choices?.[0];
      if (!ch) continue;
      const d = ch.delta ?? {};
      if (typeof d.content === 'string' && d.content) {
        text += d.content;
        onText(d.content);
      }
      for (const tc of d.tool_calls ?? []) {
        let idx = typeof tc.index === 'number' ? tc.index : calls.findIndex((c) => c.id && c.id === tc.id);
        if (idx < 0) idx = calls.length;
        calls[idx] ??= { id: '', name: '', argStr: '' };
        if (tc.id) calls[idx].id = tc.id;
        if (tc.function?.name) calls[idx].name += tc.function.name;
        if (tc.function?.arguments) {
          calls[idx].argStr += tc.function.arguments;
          onCode(`o${idx}:${calls[idx].id}`, calls[idx].name, tc.function.arguments);
        }
      }
      if (ch.finish_reason) finish = ch.finish_reason;
    }
  }
  const valid = calls.filter(Boolean).map((c, i) => ({ ...c, id: c.id || `call_${Date.now()}_${i}` }));
  const assistant = { role: 'assistant', content: text };
  if (valid.length) assistant.tool_calls = valid.map((c) => ({ id: c.id, type: 'function', function: { name: c.name, arguments: c.argStr || '{}' } }));
  session.messages.push(assistant);
  if (valid.length && finish === 'length') return { calls: [], stop: 'max_tokens', pendingIds: valid.map((c) => c.id), pendingNames: valid.map((c) => c.name) };
  if (finish === 'length' && !text.trim()) return { calls: [], stop: 'max_tokens', pendingIds: [], thinkingOnly: true };
  return {
    calls: valid.map((c) => {
      try {
        const a = c.argStr ? JSON.parse(c.argStr) : {};
        return { id: c.id, name: c.name, args: a && typeof a === 'object' ? a : {}, bad: false };
      } catch {
        return { id: c.id, name: c.name, args: {}, bad: true };
      }
    }),
    stop: valid.length ? 'tool' : finish === 'length' ? 'max_tokens' : 'end',
  };
};

const openaiResults = (session, results) => {
  for (const r of results) session.messages.push({ role: 'tool', tool_call_id: r.id, content: (r.isError ? '[错误] ' : '') + r.text });
  const imgs = results.flatMap((r) => r.images ?? []);
  if (imgs.length)
    session.messages.push({
      role: 'user',
      content: [{ type: 'text', text: '这是 render_still 的截图，请检查：' }, ...imgs.map((im) => ({ type: 'image_url', image_url: { url: `data:${im.mime};base64,${im.data}` } }))],
    });
};

// ---------------- sessions & jobs ----------------
const sessions = new Map(); // id -> { provider, model, messages }
const jobs = new Map();

const friendlyError = (e) => {
  if (e?.name === 'AbortError' || e instanceof Anthropic.APIUserAbortError) return '已停止';
  if (e instanceof Anthropic.AuthenticationError) return 'Claude API Key 无效，请在设置里检查';
  if (e instanceof Anthropic.PermissionDeniedError) return 'Claude API Key 没有权限使用这个模型';
  if (e instanceof Anthropic.NotFoundError) return `找不到模型或接口：${e.message}`;
  if (e instanceof Anthropic.RateLimitError) return '请求太频繁或额度不足，请稍后再试';
  if (e instanceof Anthropic.APIConnectionError) return '连不上 Claude 服务器，请检查网络';
  if (e instanceof Anthropic.APIError) return `Claude 返回错误 ${e.status ?? ''}：${e.message}`;
  if (e?.cause?.code === 'ENOTFOUND' || e?.cause?.code === 'ECONNREFUSED' || e?.message === 'fetch failed') return '连不上服务商的服务器，请检查网络或接口地址';
  return e?.message ?? String(e);
};

/** tool steps per message: a whole video can take dozens of small edits */
const MAX_STEPS = 100;

const runChat = async (ctx, job, session, cfg) => {
  const vision = !!cfg.vision;
  const tools = TOOL_DEFS.filter((t) => vision || t.name !== 'render_still');
  const system = buildAgentSystemPrompt(vision);
  const turn = cfg.kind === 'anthropic' ? anthropicTurn : openaiTurn;
  const results = cfg.kind === 'anthropic' ? anthropicResults : openaiResults;
  const log = (e) => job.log.push(e);
  const onText = (d) => {
    const last = job.log[job.log.length - 1];
    if (last?.kind === 'text') last.text += d;
    else log({ kind: 'text', text: d });
  };
  // code the model is writing (tool arguments), shown live in the panel
  let codeKey = null;
  const onCode = (key, name, d) => {
    const last = job.log[job.log.length - 1];
    if (last?.kind === 'code' && codeKey === key) last.text += d;
    else {
      codeKey = key;
      log({ kind: 'code', name, text: d, open: true });
    }
  };
  const closeCode = () => {
    codeKey = null;
    for (const l of job.log) if (l.kind === 'code') l.open = false;
  };
  let badJson = 0;
  for (let step = 0; step < MAX_STEPS; step++) {
    if (job.cancelled) throw Object.assign(new Error('已停止'), { name: 'AbortError' });
    const r = await turn(cfg, session, system, tools, onText, job.abort.signal, onCode);
    closeCode();
    if (r.stop === 'refusal') {
      log({ kind: 'error', text: '模型拒绝了这个请求。可以换个说法再试。' });
      return;
    }
    if (r.stop === 'pause') continue;
    if (r.stop === 'retry') {
      if (++badJson > 2) throw new Error('AI 连续输出了无法解析的内容，请换个说法或换个模型再试');
      log({ kind: 'info', text: '（AI 的输出格式有误，正在重试…）' });
      continue;
    }
    if (r.stop === 'max_tokens') {
      // a tool call was cut off: answer it so the history stays valid, then ask for smaller steps
      const ids = r.pendingIds ?? [];
      const names = r.pendingNames ?? [];
      if (++badJson > 3) throw new Error('AI 连续几次输出都太长被截断了。可以换一个输出更长的模型（如 Claude、Kimi、GLM），或者把需求拆成几步分别说');
      const code = names.some((n) => n === 'make_video_clip' || n === 'write_custom_effect');
      const advice = code
        ? '组件代码太长被截断了，没有写入。请重写一个更精简的版本：控制在 150 行以内，重复的画法用循环和小函数，不要写长注释和大段数据；复杂的画面拆成几个更短的视频片段分别生成。'
        : r.thinkingOnly
          ? '你的思考过程太长，还没输出就被截断了。不用把整个视频一次想完：先只做前 20~30 秒，直接调用工具，做完一段再做下一段。'
          : '输出被截断了，没有写入。请把修改拆小：每次 apply_patch 最多 8 个片段，按时间顺序分几次提交；不要在回复里写长说明。';
      if (ids.length) results(session, ids.map((id) => ({ id, text: advice, isError: true })));
      else if (cfg.kind === 'openai') session.messages.push({ role: 'user', content: advice });
      else return log({ kind: 'info', text: '（回复太长被截断了。可以说「继续」）' });
      log({ kind: 'info', text: code ? '（AI 写的代码太长被截断，正在让它写精简一点重试…）' : '（这一步输出太长被截断，正在让 AI 拆小重试…）' });
      continue;
    }
    if (r.stop !== 'tool') return;
    badJson = 0; // a normal step: only consecutive problems count
    const out = [];
    for (const c of r.calls) {
      if (c.bad) {
        out.push({ id: c.id, text: '工具参数不是合法 JSON，请重新调用。', isError: true });
        log({ kind: 'tool', text: `${c.name}：参数格式错误，AI 会重试`, ok: false });
        continue;
      }
      const res = await runTool(c.name, c.args, { vision, renderStills: ctx.renderStills, onProgress: (m) => log({ kind: 'info', text: m }) });
      out.push({ id: c.id, ...res });
      log({ kind: 'tool', text: res.summary, ok: !res.isError, detail: res.isError ? res.text.slice(0, 600) : undefined });
      if (res.changed) job.changed = true;
    }
    results(session, out);
  }
  log({ kind: 'info', text: '（步骤太多，已自动停止。可以说「继续」让 AI 接着做。）' });
};

// ---------------- routes ----------------
export const registerAi = (ctx) => {
  const { app } = ctx;

  app.get('/api/ai/config', (_req, res) => res.json(publicConfig()));

  app.post('/api/ai/config', (req, res) => {
    const { id, apiKey, baseUrl, model, vision, active, pexelsKey, pixabayKey, imageGen } = req.body ?? {};
    const c = readConfig();
    c.search ??= {};
    if (typeof pexelsKey === 'string' && pexelsKey.trim()) c.search.pexels = pexelsKey.trim();
    if (typeof pixabayKey === 'string' && pixabayKey.trim()) c.search.pixabay = pixabayKey.trim();
    if (pexelsKey === null) delete c.search.pexels;
    if (imageGen && typeof imageGen === 'object') {
      const g = (c.imageGen ??= {});
      if (typeof imageGen.provider === 'string' && imageGen.provider in IMAGE_GEN_DEFAULTS) {
        if (g.provider && g.provider !== imageGen.provider) {
          delete g.baseUrl;
          delete g.model;
        }
        g.provider = imageGen.provider;
      }
      if (typeof imageGen.apiKey === 'string' && imageGen.apiKey.trim()) g.apiKey = imageGen.apiKey.trim();
      if (imageGen.apiKey === null) delete g.apiKey;
      for (const k of ['baseUrl', 'model', 'quality', 'resolution']) if (typeof imageGen[k] === 'string') g[k] = imageGen[k].trim();
    }
    if (pixabayKey === null) delete c.search.pixabay;
    if (active && PROVIDERS[active]) c.active = active;
    if (id && PROVIDERS[id]) {
      const cur = c.providers[id] ?? {};
      if (typeof apiKey === 'string' && apiKey.trim()) cur.apiKey = apiKey.trim();
      if (apiKey === null) delete cur.apiKey;
      if (typeof baseUrl === 'string') cur.baseUrl = baseUrl.trim();
      if (typeof model === 'string') cur.model = model.trim();
      if (typeof vision === 'boolean') cur.vision = vision;
      c.providers[id] = cur;
    }
    writeConfig(c);
    res.json(publicConfig());
  });

  app.get('/api/ai/models', async (req, res) => {
    const id = String(req.query.provider || '');
    if (!PROVIDERS[id]) return res.status(400).json({ error: '未知服务商' });
    const cfg = providerCfg(readConfig(), id);
    if (!cfg.apiKey) return res.status(400).json({ error: '请先填写并保存 API Key' });
    try {
      let models = [];
      if (cfg.kind === 'anthropic') {
        const client = new Anthropic({ apiKey: cfg.apiKey, ...(cfg.baseUrl ? { baseURL: cfg.baseUrl } : {}) });
        for await (const m of client.models.list()) models.push(m.id);
      } else {
        const r = await fetch(openaiUrl(cfg, '/models'), { headers: { authorization: `Bearer ${cfg.apiKey}` } });
        if (!r.ok) throw await openaiError(r);
        const j = await r.json();
        models = (j.data ?? j.models ?? []).map((m) => String(m.id ?? m.name ?? '').replace(/^models\//, '')).filter(Boolean);
      }
      res.json({ models: models.sort() });
    } catch (e) {
      res.status(400).json({ error: friendlyError(e) });
    }
  });

  app.post('/api/ai/chat', (req, res) => {
    const text = String(req.body?.message ?? '').trim();
    if (!text) return res.status(400).json({ error: '消息是空的' });
    const c = readConfig();
    const pid = c.active in PROVIDERS ? c.active : 'deepseek';
    const cfg = providerCfg(c, pid);
    if (!cfg.apiKey) return res.status(400).json({ error: `还没有设置 ${cfg.name} 的 API Key，点右上角 ⚙ 设置` });
    for (const j of jobs.values()) if (j.status === 'running') return res.status(409).json({ error: 'AI 还在处理上一条消息' });

    let sid = String(req.body?.sessionId || '');
    let s = sessions.get(sid);
    let reset = false;
    // conversation history is provider-specific; switching provider or model starts fresh
    if (!s || s.provider !== pid || s.model !== cfg.model) {
      reset = !!s;
      sid = newId();
      s = { provider: pid, model: cfg.model, messages: [] };
      sessions.set(sid, s);
    }
    const context = String(req.body?.context ?? '').trim();
    // a chosen style template is handed over once per conversation (and again if it changes)
    const tplId = String(req.body?.templateId ?? '').trim();
    let tplText = '';
    if (tplId && s.template !== tplId) {
      const t = getTemplate(tplId);
      if (t) {
        tplText = `请严格按照下面这个风格模板来做（全局设置、结构、对照表、版面坐标、检查清单都要遵守）：\n\n${templatePrompt(t)}\n\n---\n`;
        s.template = tplId;
      }
    }
    if (!tplId) s.template = undefined;
    // the 剪辑师 guide (on by default) is also handed over once per conversation
    let editorText = '';
    const editorOn = req.body?.editor !== false;
    const ed = editorOn ? getEditor() : null;
    if (ed && s.editor !== ed.body) {
      const updated = typeof s.editor === 'string';
      editorText = `${updated ? '剪辑师规范已经被用户修改，以下面这版为准：' : '你同时是这条视频的剪辑师，下面的剪辑师规范每条视频都要遵守（和风格模板叠加；交付前必须用 review_edit 自查并修改）：'}\n\n${ed.body}\n\n---\n`;
      s.editor = ed.body;
    }
    if (!editorOn) s.editor = undefined;
    const body = `${editorText}${tplText}${text}${context ? `\n\n（工作台状态：${context}）` : ''}`;
    s.messages.push({ role: 'user', content: body });
    const job = { id: newId(), status: 'running', log: [], changed: false, cancelled: false, abort: new AbortController(), provider: cfg.name, model: cfg.model };
    jobs.set(job.id, job);
    if (reset) job.log.push({ kind: 'info', text: '（换了 AI 服务商或模型，已开始新对话）' });
    runChat(ctx, job, s, cfg)
      .then(() => (job.status = 'done'))
      .catch((e) => {
        job.status = job.cancelled ? 'cancelled' : 'error';
        job.log.push({ kind: 'error', text: friendlyError(e) });
        // keep the history valid for the next message: drop the dangling turn
        const last = s.messages[s.messages.length - 1];
        if (last?.role === 'assistant' && (last.tool_calls || (Array.isArray(last.content) && last.content.some((b) => b.type === 'tool_use')))) s.messages.pop();
      });
    res.json({ jobId: job.id, sessionId: sid });
  });

  app.get('/api/ai/jobs/:id', (req, res) => {
    const j = jobs.get(req.params.id);
    if (!j) return res.status(404).json({ error: '任务不存在' });
    res.json({ status: j.status, log: j.log, changed: j.changed, provider: j.provider, model: j.model });
  });

  app.post('/api/ai/jobs/:id/cancel', (req, res) => {
    const j = jobs.get(req.params.id);
    if (j && j.status === 'running') {
      j.cancelled = true;
      j.abort.abort();
    }
    res.json({ ok: true });
  });

  app.post('/api/ai/reset', (req, res) => {
    sessions.delete(String(req.body?.sessionId || ''));
    res.json({ ok: true });
  });
};
