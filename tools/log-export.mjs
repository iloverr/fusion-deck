/* tools/log-export.mjs —— 用 headless Chrome 跑一遍真实交互，把生命周期日志导出成文件
 *
 * 用法（先启动带 CDP 的 Chrome，端口 9333）：
 *   node tools/log-export.mjs "D:/code_html/科普网页/index.html" lifecycle-log.md screenshot.png
 *
 * 做的事情：
 *   1) 打开页面，等 Deck.isBooted()；
 *   2) 模拟真实使用：翻 3 页 → 打开总览 → 收藏一屏 → 关闭 → 打开日志面板；
 *   3) 读 localStorage 里的日志条数与 LifecycleLog.toMarkdown()，写 lifecycle-log.md；
 *   4) 在「日志面板打开」的状态下截图，存成 screenshot.png（任务书要求的验收截图）；
 *   5) 打印统计，同时把 window.__errs / console 的报错抖出来（F12 无报错才算过）。
 */
import fs from "node:fs";

const PORT = 9333;
const BASE = "http://127.0.0.1:" + PORT;
const FILE = process.argv[2] || "D:/code_html/科普网页/index.html";
const OUT_MD = process.argv[3] || "lifecycle-log.md";
const OUT_PNG = process.argv[4] || "screenshot.png";

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function waitForChrome() {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(BASE + "/json/version"); if (r.ok) return await r.json(); } catch (e) {}
    await sleep(250);
  }
  throw new Error(" Chrome 没起来：请先用 --remote-debugging-port=9333 启动 Chrome");
}

function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    let id = 0;
    const pending = new Map();
    ws.onopen = () => resolve({
      send(m, p, s) {
        return new Promise((res, rej) => {
          const mid = ++id;
          pending.set(mid, { res, rej });
          ws.send(JSON.stringify({ id: mid, method: m, params: p || {}, sessionId: s }));
        });
      },
      close() { try { ws.close(); } catch (e) {} }
    });
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const p = pending.get(msg.id);
        pending.delete(msg.id);
        msg.error ? p.rej(new Error(JSON.stringify(msg.error))) : p.res(msg.result);
      }
    };
    ws.onerror = () => reject(new Error("ws error"));
  });
}

const ver = await waitForChrome();
const browser = await connect(ver.webSocketDebuggerUrl);
const t = await browser.send("Target.createTarget", { url: "about:blank" });
const att = await browser.send("Target.attachToTarget", { targetId: t.targetId, flatten: true });
const sid = att.sessionId;
const P = (m, p) => browser.send(m, p, sid);

await P("Page.enable");
await P("Runtime.enable");
await P("Emulation.setDeviceMetricsOverride", { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
await P("Page.addScriptToEvaluateOnNewDocument", {
  source: "try{localStorage.removeItem('fusion-deck.lifecycle.v1')}catch(e){}window.__errs=[];window.__logs=[];addEventListener('error',e=>window.__errs.push('ERR '+e.message));addEventListener('unhandledrejection',e=>window.__errs.push('REJ '+String(e.reason)));var _c=console.error;console.error=function(){window.__errs.push('CONSOLE '+Array.from(arguments).join(' '));_c.apply(console,arguments);};"
});
await P("Page.navigate", { url: "file:///" + encodeURI(FILE.replace(/\\/g, "/")) });

async function ev(expr, awaitPromise = false) {
  const r = await P("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise });
  if (r.exceptionDetails) { return { __error: r.exceptionDetails.text }; }
  return r.result.value;
}

for (let i = 0; i < 90; i++) {
  if (await ev("!!(window.Deck && Deck.isBooted && Deck.isBooted())")) break;
  await sleep(200);
}
const booted = await ev("!!(window.Deck && Deck.isBooted && Deck.isBooted())");

/* —— 真实交互序列：翻页 / 总览 / 收藏 / 日志面板 —— */
await ev("Deck.goTo(2)"); await sleep(450);
await ev("Deck.goTo(5)"); await sleep(450);
await ev("document.getElementById('btn-grid').click()"); await sleep(500);
await ev("(function(){var s=document.querySelector('.ov-star');if(s)s.click();return true;})()"); await sleep(300);
await ev("document.querySelector('.ov-close').click()"); await sleep(400);
await ev("document.getElementById('btn-log').click()"); await sleep(700);

const stats = await ev("window.LifecycleLog.stats()");
const rows = await ev("window.LifecycleLog.list.length");
const md = await ev("window.LifecycleLog.toMarkdown()");
const stored = await ev("(localStorage.getItem('fusion-deck.lifecycle.v1')||'').length");
fs.writeFileSync(OUT_MD, md, "utf8");

const shot = await P("Page.captureScreenshot", { format: "png" });
fs.writeFileSync(OUT_PNG, Buffer.from(shot.data, "base64"));

const errs = await ev("window.__errs");
console.log(JSON.stringify({ booted, rows, stats, mdBytes: md.length, storedBytes: stored, errs, outMd: OUT_MD, outPng: OUT_PNG }, null, 2));
browser.close();
