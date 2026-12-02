import fs from "node:fs";
const PORT = 9333, BASE = "http://127.0.0.1:" + PORT;
const FILE = process.argv[2] || "D:/code_html/科普网页/index.html";
function sleep(ms){ return new Promise(r=>setTimeout(r,ms)); }
async function waitForChrome(){ for(let i=0;i<60;i++){ try{ const r=await fetch(BASE+"/json/version"); if(r.ok) return await r.json(); }catch(e){} await sleep(250);} throw new Error("chrome down"); }
function connect(url){ return new Promise((resolve,reject)=>{ const ws=new WebSocket(url); let id=0; const pending=new Map(); ws.onopen=()=>resolve({ send(m,p,s){ return new Promise((res,rej)=>{ const mid=++id; pending.set(mid,{res,rej}); ws.send(JSON.stringify({id:mid,method:m,params:p||{},sessionId:s})); }); }, close(){try{ws.close();}catch(e){}} }); ws.onmessage=ev=>{ const msg=JSON.parse(ev.data); if(msg.id&&pending.has(msg.id)){ const p=pending.get(msg.id); pending.delete(msg.id); msg.error?p.rej(new Error(JSON.stringify(msg.error))):p.res(msg.result);} }; ws.onerror=()=>reject(new Error("ws error")); }); }
const ver = await waitForChrome();
const browser = await connect(ver.webSocketDebuggerUrl);
const t = await browser.send("Target.createTarget",{url:"about:blank"});
const att = await browser.send("Target.attachToTarget",{targetId:t.targetId,flatten:true});
const sid = att.sessionId;
const P = (m,p)=>browser.send(m,p,sid);
await P("Page.enable"); await P("Runtime.enable");
await P("Emulation.setDeviceMetricsOverride",{width:1600,height:900,deviceScaleFactor:1,mobile:false});
await P("Page.addScriptToEvaluateOnNewDocument",{source:"window.__errs=[];addEventListener('error',e=>window.__errs.push('ERR '+e.message));addEventListener('unhandledrejection',e=>window.__errs.push('REJ '+String(e.reason)));"});
await P("Page.navigate",{url:"file:///"+encodeURI(FILE.replace(/\\/g,"/"))});
await sleep(500);
async function ev(expr){ const r=await P("Runtime.evaluate",{expression:expr,returnByValue:true,awaitPromise:true}); if(r.exceptionDetails) return {error:r.exceptionDetails.text}; return r.result.value; }
for(let i=0;i<80;i++){ if(await ev("!!(window.Deck&&Deck.isBooted&&Deck.isBooted())")) break; await sleep(200); }
const out = { booted: await ev("!!(window.Deck&&Deck.isBooted&&Deck.isBooted())") };
await ev("Deck.goTo(8)"); await sleep(1400);
out.defaultVal = await ev("document.getElementById('law-val').textContent");
out.defaultStatus = await ev("document.getElementById('law-status').textContent");
out.defaultLit = await ev("document.getElementById('law-status').classList.contains('is-lit')");
async function setSlider(id,val){
  return ev("(function(){var el=document.getElementById('"+id+"');el.value='"+val+"';el.dispatchEvent(new Event('input',{bubbles:true}));return true;})()");
}
await setSlider("law-d", 3);
await sleep(400);
out.tau3Val = await ev("document.getElementById('law-val').textContent");
out.tau3Status = await ev("document.getElementById('law-status').textContent");
out.tau3Lit = await ev("document.getElementById('law-status').classList.contains('is-lit')");
out.tau3RingP = await ev("getComputedStyle(document.getElementById('law-ring')).getPropertyValue('--p').trim()");
const shot = await P("Page.captureScreenshot",{format:"png"});
fs.writeFileSync("shots/law-lit.png", Buffer.from(shot.data,"base64"));
// click directly on a slider: must not advance the slide
const box = await ev("(function(){var r=document.getElementById('law-t').getBoundingClientRect();return{x:r.left+r.width*0.7,y:r.top+r.height/2};})()");
async function clickAt(x,y){ await P("Input.dispatchMouseEvent",{type:"mouseMoved",x,y,button:"none"}); await P("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",clickCount:1}); await P("Input.dispatchMouseEvent",{type:"mouseReleased",x,y,button:"left",clickCount:1}); }
if (box && box.x) { await clickAt(box.x, box.y); await sleep(900); }
out.indexAfterSliderClick = await ev("(typeof Deck.index==='function'?Deck.index():Deck.index)");
await setSlider("law-d", 1); await sleep(300);
out.backVal = await ev("document.getElementById('law-val').textContent");
out.backLit = await ev("document.getElementById('law-status').classList.contains('is-lit')");
out.errors = await ev("window.__errs||[]");
console.log(JSON.stringify(out,null,2));
browser.close(); process.exit(0);
