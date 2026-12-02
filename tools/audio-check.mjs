import fs from "node:fs";

const PORT = 9333;
const BASE = "http://127.0.0.1:" + PORT;
const FILE = process.argv[2] || "D:/code_html/科普网页/index.html";

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function waitForChrome() {
  for (let i = 0; i < 80; i++) {
    try { const r = await fetch(BASE + "/json/version"); if (r.ok) { return await r.json(); } } catch (e) {}
    await sleep(250);
  }
  throw new Error("chrome not reachable on " + BASE);
}

function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    let id = 0;
    const pending = new Map();
    const events = [];
    ws.onopen = () => resolve({
      send(method, params, sessionId) {
        return new Promise((res, rej) => {
          const mid = ++id;
          pending.set(mid, { res, rej });
          ws.send(JSON.stringify({ id: mid, method, params: params || {}, sessionId }));
        });
      },
      events, socket: ws, close() { try { ws.close(); } catch (e) {} }
    });
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const p = pending.get(msg.id); pending.delete(msg.id);
        if (msg.error) { p.rej(new Error(JSON.stringify(msg.error))); } else { p.res(msg.result); }
      } else if (msg.method) { events.push(msg); }
    };
    ws.onerror = () => reject(new Error("ws error"));
  });
}

const ver = await waitForChrome();
const browser = await connect(ver.webSocketDebuggerUrl);
const target = await browser.send("Target.createTarget", { url: "about:blank" });
const att = await browser.send("Target.attachToTarget", { targetId: target.targetId, flatten: true });
const sid = att.sessionId;
const P = (m, p) => browser.send(m, p, sid);

await P("Page.enable");
await P("Runtime.enable");
await P("Log.enable");
await P("Emulation.setDeviceMetricsOverride", { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
await P("Page.addScriptToEvaluateOnNewDocument", {
  source: "window.__errs=[];window.addEventListener('error',function(e){window.__errs.push('ERR '+e.message)});window.addEventListener('unhandledrejection',function(e){window.__errs.push('REJ '+String(e.reason&&e.reason.message||e.reason))});"
});

const url = "file:///" + encodeURI(FILE.replace(/\\/g, "/"));
await P("Page.navigate", { url });
await sleep(500);

async function evaluate(expr) {
  const r = await P("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) { return { error: r.exceptionDetails.text + " " + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || "") }; }
  return { value: r.result.value };
}

let booted = false;
for (let i = 0; i < 80; i++) {
  const st = await evaluate("!!(window.Deck && window.Deck.isBooted && window.Deck.isBooted())");
  if (st.value === true) { booted = true; break; }
  await sleep(200);
}

const report = { booted, url, audio: {}, slides: [], errors: [] };
report.errors = (await evaluate("window.__errs || []")).value || [];

const toggle = await evaluate("window.Deck && window.Deck.sound ? window.Deck.sound.toggle() : 'no-sound-api'");
report.audio.enabled = toggle.value;
report.audio.state = (await evaluate("window.Deck.sound.state()")).value;

async function sampleLevel(n, gap) {
  let peak = 0, vals = [];
  for (let i = 0; i < n; i++) {
    await sleep(gap);
    const r = await evaluate("window.Deck.sound.level()");
    const v = typeof r.value === "number" ? r.value : 0;
    vals.push(+v.toFixed(4));
    if (v > peak) { peak = v; }
  }
  return { peak: +peak.toFixed(4), vals };
}

report.audio.idle = await sampleLevel(6, 220);

const total = (await evaluate("window.Deck.total")).value || 0;
report.total = total;
for (let i = 0; i < total; i++) {
  await evaluate("window.Deck.goTo(" + i + ")");
  await sleep(260);
  const lv = await sampleLevel(4, 110);
  const state = (await evaluate("window.Deck.sound.state()")).value;
  report.slides.push({ i, peak: lv.peak, state: state && state.slide });
}

await evaluate("window.Deck.sound.zap(1200)");
report.audio.zap = await sampleLevel(4, 90);
await evaluate("window.Deck.sound.toggle()");
await sleep(700);
report.audio.afterOff = await evaluate("window.Deck.sound.state()");
report.audio.levelAfterOff = (await evaluate("window.Deck.sound.level()")).value;

report.errorsAfter = (await evaluate("window.__errs || []")).value || [];
report.console = browser.events
  .filter(e => e.method === "Runtime.exceptionThrown")
  .map(e => (e.params.exceptionDetails.text || "") + " " + ((e.params.exceptionDetails.exception && e.params.exceptionDetails.exception.description) || ""));

console.log(JSON.stringify(report, null, 2));
browser.close();
process.exit(0);
