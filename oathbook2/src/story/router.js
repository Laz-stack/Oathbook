// The Dungeon Master on the website: an AI model from OpenRouter, paid with the player's own key.
// The key is typed in Settings, stays in this browser, and is sent to openrouter.ai only. It is never in a backup, a saved story or the code.
const KEY = 'oathbook2-openrouter', HOME = 'https://openrouter.ai/api/v1';
// dollars for a million pieces of text read and written, looked up on 29 December 2026. `think`: how the model is told to answer without long thinking
export const MODELS = [
  { id: 'anthropic/claude-haiku-5.5', n: 'Claude Haiku 5.5', w: 'The first choice. In our test story it kept to the rules best. Calm, simple pages.', in: .1, out: .5, think: { effort: 'low' } },
  { id: 'deepseek/deepseek-v4.1-flash-1214', n: 'DeepSeek V4.1 Flash 1214', w: 'The cheapest and quickest. Lively people and short pages. After repairs it kept to the rules well in our test.', in: .02, out: .1, think: { effort: 'none' } },
  { id: 'xiaomi/mimo-v2.6-flash', n: 'MiMo V2.6 Flash', w: 'Half the price, short and lively. Now and then it forgets the choices at the end of a page.', in: .14, out: .28, think: { enabled: false } },
  { id: 'xiaomi/mimo-v2.6-pro', n: 'MiMo V2.6 Pro', w: 'Not tested yet. The bigger MiMo, costs about three times as much.', in: .435, out: .87, think: { enabled: false } },
  { id: 'deepseek/deepseek-v4.1-flash', n: 'DeepSeek V4.1 Flash (September)', w: 'The richest stories in our test, with longer pages.', in: .05, out: .24, think: { effort: 'none' } },
  { id: 'z-ai/glm-5.3-flash', n: 'GLM 5.3 Flash', w: 'Rich stories, but it often speaks for your heroes, and once told a whole fight by itself.', in: .075, out: .25, think: { effort: 'low' } },
  { id: 'minimax/minimax-m3.1-flash', n: 'MiniMax M3.1 Flash', w: 'Not tested yet. Thinks a moment before it writes.', in: .15, out: .6, think: { effort: 'low' } },
  { id: 'qwen/qwen3.8-flash', n: 'Qwen 3.8 Flash', w: 'Not tested yet. Cheap and quick.', in: .15, out: .47, think: { enabled: false } },
  { id: 'moonshotai/kimi-k3.2-flash', n: 'Kimi K3.2 Flash', w: 'Not tested yet. Costs more. Thinks a moment before it writes.', in: .3, out: 1.2, think: { effort: 'low' } }];
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, write = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch { return false; } };
export const conf = () => ({ key: '', model: MODELS[0].id, usd: 0, n: 0, ...read() }), setConf = o => write({ ...read(), ...o });
export const modelName = (id = conf().model) => MODELS.find(m => m.id === id)?.n || id;
export const cleanKey = t => String(t || '').replace(/[\s"'`]/g, ''), looksRight = k => /^sk-or-[\w-]{20,}$/.test(k);
// what a page costs: about 6500 pieces read (the story so far) and 450 written
export const perPages = (m, n = 100) => (6500 * m.in + 450 * m.out) / 1e6 * n;
export const money = v => v === 0 ? '$0' : v < .01 ? 'less than 1 cent' : '$' + v.toFixed(2);
const codeOf = (status, msg = '') => status === 401 ? 'badkey' : status === 402 ? 'empty' : status === 403 ? /limit|budget|credit/i.test(msg) ? 'empty' : 'refused' : status === 404 || status === 400 && /model/i.test(msg) ? 'gone' : status === 429 ? 'busy' : status >= 500 || status === 408 ? 'down' : 'error';
const fail = (code, more = '') => Object.assign(Error(more || code), { code });
async function call(path, { body, signal, key = conf().key } = {}) {
  if (!key) throw fail('nokey'); let r; try { r = await fetch(HOME + path, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + key, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body), signal }); } catch (e) { if (signal?.aborted || e?.name === 'AbortError') throw fail('cancelled'); throw fail('offline', e?.message); }
  if (!r.ok) { let m = ''; try { m = (await r.json())?.error?.message || ''; } catch { /* no reason given */ } throw fail(codeOf(r.status, m), m); } return r;
}
// is the key good, and how much may it still spend? This asks no model and costs nothing
export async function checkKey(key) { const d = (await (await call('/key', { key })).json())?.data || {}; return { used: d.usage ?? null, limit: d.limit ?? null, left: d.limit_remaining ?? null, free: !!d.is_free_tier }; }
// the same shape as Claude's own sampler: (text, {onText, signal}) => {text, truncated}
const CUT = '\n\n----\n\n';
export function sampler() {
  return async (prompt, { onText, signal, modelTier, max } = {}) => {
    const C = conf(), M = MODELS.find(m => m.id === C.model), parts = String(prompt).split(CUT), fixed = parts.length > 3 ? parts.splice(0, 2).join(CUT) : '';   // rules that never change go first: providers read them cheaper the second time
    const body = { model: C.model, stream: true, max_tokens: max || (modelTier === 'quick' ? 1500 : 4000), messages: [...(fixed ? [{ role: 'system', content: fixed }] : []), { role: 'user', content: parts.join(CUT) }], ...(M?.think ? { reasoning: M.think } : {}) };
    const r = await call('/chat/completions', { body, signal }), rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', text = '', end = '', cost = null, bad = null;
    const line = l => { if (!l.startsWith('data:')) return; const s = l.slice(5).trim(); if (!s || s === '[DONE]') return; let j; try { j = JSON.parse(s); } catch { return; } if (j.error) bad = fail(codeOf(+j.error.code || 502, j.error.message), j.error.message); const c = j.choices?.[0]; if (c?.delta?.content) { text += c.delta.content; onText?.({ text, delta: c.delta.content }); } if (c?.finish_reason) end = c.finish_reason; if (j.usage?.cost != null) cost = +j.usage.cost; };
    try { for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let i; while ((i = buf.indexOf('\n')) >= 0) { line(buf.slice(0, i).trim()); buf = buf.slice(i + 1); } } line(buf.trim()); } catch (e) { bad = signal?.aborted || e?.name === 'AbortError' ? fail('cancelled') : fail('offline', e?.message); }
    const n = read(); setConf({ usd: (n.usd || 0) + (cost ?? 0), n: (n.n || 0) + 1 }); if (bad) { bad.text = text; throw bad; } if (!text.trim()) throw fail('empty4'); return { text, truncated: end === 'length' };
  };
}
export const WHY = {
  nokey: 'The Dungeon Master needs your OpenRouter key. Tap "Settings" and type it in.', badkey: 'OpenRouter does not accept the key. Look in Settings whether it was typed completely, or make a new one.', empty: 'Your OpenRouter credit, or the limit of this key, is used up. Add credit on openrouter.ai, then tap "Try again". Your story is safe.',
  refused: 'OpenRouter refused this page. Tap "Try again", or choose another model in Settings.', gone: 'This model is not on OpenRouter any more. Choose another one in Settings.', busy: 'Too many people are asking this model right now. Wait a minute, then tap "Try again".', down: 'The model did not answer. Tap "Try again", or choose another one in Settings.', offline: 'No connection to OpenRouter. Look whether you are online, then tap "Try again". Your story is safe.', empty4: 'The model sent an empty page. Tap "Try again".' };
