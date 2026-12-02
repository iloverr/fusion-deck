import fs from "node:fs";
import path from "node:path";

const PORT = 9333;
const BASE = "http://127.0.0.1:" + PORT;
const FILE = process.argv[2] || "D:/code_html/科普网页/index.html";
const W = parseInt(process.argv[3] || "1600", 10);
const H = parseInt(process.argv[4] || "900", 10);
const OUT = process.argv[5] || "shots";
fs.mkdirSync(OUT, { recursive: true });

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function waitForChrome() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(BASE + "/json/version");
      if (r.ok) { return await r.json(); }
    } catch (e) {}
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
      events,
      socket: ws,
      close() { try { ws.close(); } catch (e) {} }
    });
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const p = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) { p.rej(new Error(JSON.stringify(msg.error))); } else { p.res(msg.result); }
      } else if (msg.method) {
        events.push(msg);
      }
    };
    ws.onerror = (e) => reject(new Error("ws error"));
  });
}

const ver = await waitForChrome();
const browser = await connect(ver.webSocketDebuggerUrl);
const target = await browser.send("Target.createTarget", { url: "about:blank" });
const targetId = target.targetId;
const att = await browser.send("Target.attachToTarget", { targetId, flatten: true });
const sid = att.sessionId;
const P = (m, p) => browser.send(m, p, sid);

await P("Page.enable");
await P("Runtime.enable");
await P("Log.enable");
await P("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await P("Page.addScriptToEvaluateOnNewDocument", {
  source: "window.__errs=[];window.addEventListener('error',function(e){window.__errs.push('ERR '+e.message+' @'+(e.filename||'')+':'+(e.lineno||0))});window.addEventListener('unhandledrejection',function(e){window.__errs.push('REJ '+String(e.reason&&e.reason.stack||e.reason))});"
});

const url = "file:///" + encodeURI(FILE.replace(/\\/g, "/"));
const nav = await P("Page.navigate", { url });
await sleep(400);

async function evaluate(expr) {
  const r = await P("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) { return { error: r.exceptionDetails.text + " " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || "") }; }
  return { value: r.result.value };
}

let booted = false;
for (let i = 0; i < 80; i++) {
  const st = await evaluate("!!(window.Deck && window.Deck.isBooted && window.Deck.isBooted())");
  if (st.value === true) { booted = true; break; }
  await sleep(200);
}

const totalR = await evaluate("window.Deck ? window.Deck.total : 0");
const total = totalR.value || 9;
const report = { booted, total, url, width: W, height: H, shots: [], slides: [], errors: [], console: [] };
report.errors = (await evaluate("window.__errs || []")).value || [];

for (let i = 0; i < total; i++) {
  await evaluate("window.Deck.goTo(" + i + ")");
  await sleep(1900);
  const diag = await evaluate("(function(){var s=document.querySelector('.slide.is-active');if(!s)return {none:true};var r=s.getBoundingClientRect();var over=[];var all=s.querySelectorAll('*');for(var k=0;k<all.length;k++){var q=all[k].getBoundingClientRect();if(q.width>0&&(q.right>window.innerWidth+2||q.left<-2)){var cs=getComputedStyle(all[k]);if(cs.visibility!=='hidden'&&cs.opacity!=='0'&&cs.position!=='fixed'){over.push(all[k].className.toString().slice(0,40)+' ['+Math.round(q.left)+','+Math.round(q.right)+']');}}}return{scrollH:s.scrollHeight,clientH:s.clientHeight,scrollW:s.scrollWidth,clientW:s.clientWidth,overflow:over.slice(0,8),title:s.getAttribute('data-title')};})()");
  report.slides.push({ i, diag: diag.value || diag.error });
  const shot = await P("Page.captureScreenshot", { format: "png" });
  const file = path.join(OUT, "slide-" + i + ".png");
  fs.writeFileSync(file, Buffer.from(shot.data, "base64"));
  report.shots.push(file);
}

const gpu = await evaluate("(function(){var c=document.getElementById('hero-gl');var gl=c&&(c.getContext('webgl')||c.getContext('experimental-webgl'));return{gl:!!gl,w:c?c.width:0,h:c?c.height:0,fx:!!window.FX};})()");
report.gpu = gpu.value || gpu.error;
report.errorsAfter = (await evaluate("window.__errs || []")).value || [];

for (const ev of browser.events) {
  if (ev.method === "Runtime.consoleAPICalled" && ev.sessionId === sid) {
    const type = ev.params.type;
    const text = (ev.params.args || []).map(a => a.value !== undefined ? String(a.value) : (a.description || "")).join(" ");
    report.console.push(type + ": " + text);
  }
  if (ev.method === "Runtime.exceptionThrown" && ev.sessionId === sid) {
    report.console.push("EXC: " + (ev.params.exceptionDetails.text || "") + " " + (ev.params.exceptionDetails.exception && ev.params.exceptionDetails.exception.description || ""));
  }
  if (ev.method === "Log.entryAdded" && ev.sessionId === sid) {
    const e = ev.params.entry;
    if (e.level === "error") { report.console.push("LOG: " + e.text + " " + (e.url || "")); }
  }
}

console.log(JSON.stringify(report, null, 2));
browser.close();
process.exit(0);
