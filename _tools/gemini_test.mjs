// Gemini 呼叫測試（2026-12-16；全部假回應，不連 Google）：node _tools/gemini_test.mjs <網址>
import { createRequire } from 'node:module';
const require = createRequire('D:/App專案/04_管理工具/09_體驗評分/package.json');
const puppeteer = require('puppeteer-core');
const url = process.argv[2] || 'http://127.0.0.1:8930/';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
let pass = 0, fail = 0; const ok = (c, m, x) => { c ? pass++ : fail++; console.log(c ? '  ok  ' : '  FAIL', m, c ? '' : JSON.stringify(x)); };
try {
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('dialog', d => d.accept());
  await p.evaluateOnNewDocument(() => { localStorage.setItem('bizcard_gemini_api_key', 'AQ.test_key-1234567890'); localStorage.setItem('bizcard_gemini_model', 'gemini-1.5-flash'); });
  await p.goto(url, { waitUntil: 'networkidle0' });
  ok(await p.evaluate(() => getGeminiModel() === 'gemini-3.5-flash-lite' && document.getElementById('settings-gemini-model').value === 'gemini-3.5-flash-lite'), '以前存的停用模型會換成新模型');
  const call = plan => p.evaluate(async plan => {
    const rec = [], of = window.fetch; let i = 0;
    window.fetch = async (u, o) => { if (!String(u).includes('generativelanguage')) return of(u, o); const st = plan[Math.min(i++, plan.length - 1)]; rec.push({ u: String(u), k: o.headers['x-goog-api-key'] });
      if (st === 0) throw new TypeError('Failed to fetch');
      return new Response(JSON.stringify(st === 200 ? { candidates: [{ content: { parts: [{ text: '想一想', thought: true }, { text: '[{"name":' }, { text: '"王小明"}]' }] } }] } : { error: { message: st === 400 ? 'API key not valid' : 'x' } }), { status: st }); };
    try { return { r: await callGeminiAI('AA'), rec }; } catch (e) { return { m: e.message, t: !!e.isTransient, l: !!e.isRateLimit, s: !!e.isSetupError, rec }; } finally { window.fetch = of; }
  }, plan);
  let r = await call([200]); ok(r.r?.[0]?.name === '王小明' && r.rec[0].k === 'AQ.test_key-1234567890' && !r.rec[0].u.includes('key='), '新版 AQ. 金鑰可用、放標頭不放網址，分段回覆接得起來', r);
  for (const c of [503, 429, 404]) { r = await call([c, 200]); ok(r.r?.[0]?.name === '王小明' && r.rec.length === 2 && r.rec[1].u.includes('gemini-3.8-flash'), c + '：自動換備援模型', r); }
  r = await call([503, 429, 200]); ok(r.r?.[0]?.name === '王小明' && r.rec.length === 3 && r.rec[2].u.includes('gemini-3.5-flash-lite'), '一個忙線、一個額度滿：等幾秒再試一次就成功', r);
  r = await call([503]); ok(r.rec.length === 3 && r.t && !r.s && /忙線/.test(r.m), '兩個模型都忙線：算暫時性、可重試', r);
  r = await call([429]); ok(r.l && /額度/.test(r.m), '額度用完：算限流', r);
  for (const c of [400, 401, 403]) { r = await call([c]); ok(r.s && r.rec.length === 1 && /金鑰不能用/.test(r.m), c + '：說金鑰不能用，不算照片問題', r); }
  r = await call([0]); ok(r.t, '斷線：算暫時性', r);
  // 批次：忙線／金鑰錯時，照片要留在待辨識
  for (const st of [503, 401]) {
    r = await p.evaluate(async st => {
      const of = window.fetch; window.fetch = async (u, o) => String(u).includes('generativelanguage') ? new Response(JSON.stringify({ error: { message: 'x' } }), { status: st }) : of(u, o);
      const cv = document.createElement('canvas'); cv.width = cv.height = 40; const blob = await new Promise(f => cv.toBlob(f, 'image/jpeg'));
      for (const x of scanQueue.splice(0)) await dbDeleteQueueItem(x.id);
      const item = { id: 'q' + st, file: new File([blob], 'a.jpg', { type: 'image/jpeg' }), name: 'a.jpg', status: 'wait', driveId: 'drive' + st }; await dbSaveQueueItem(item); scanQueue.push(item);
      const done = []; const om = window.markDriveIdProcessed; window.markDriveIdProcessed = x => done.push(x);
      try { await startBatchProcessing(); } finally { window.fetch = of; window.markDriveIdProcessed = om; }
      return { status: item.status, inQ: scanQueue.includes(item), done };
    }, st);
    ok(r.status === 'wait' && r.inQ && !r.done.length, `批次遇到 ${st}：照片留在待辨識、沒有被記成辨識失敗`, r);
  }
  ok(await p.evaluate(() => { const t = document.getElementById('api-key-guide').textContent; return t.includes('AQ.') && t.includes('AIza') && !/1,500|0\.000125/.test(t); }), '教學說明新舊兩種金鑰，沒有過時的額度數字');
  ok(!errs.length, '沒有程式錯誤', errs);
} catch (e) { fail++; console.log('  FAIL 中斷', e.message); } finally { await b.close(); }
console.log(`${pass} 通過 / ${fail} 失敗`); process.exit(fail ? 1 : 0);
