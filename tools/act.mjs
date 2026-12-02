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
await P("Page.enable"); await P("Runtime.enable"); await P("Log.enable");
await P("Emulation.setDeviceMetricsOverride",{width:1600,height:900,deviceScaleFactor:1,mobile:false});
await P("Page.addScriptToEvaluateOnNewDocument",{source:"window.__errs=[];addEventListener('error',e=>window.__errs.push('ERR '+e.message));addEventListener('unhandledrejection',e=>window.__errs.push('REJ '+String(e.reason)));"});
await P("Page.navigate",{url:"file:///"+encodeURI(FILE.replace(/\\/g,"/"))});
await sleep(500);
async function ev(expr){ const r=await P("Runtime.evaluate",{expression:expr,returnByValue:true,awaitPromise:true}); if(r.exceptionDetails) return {error:r.exceptionDetails.text}; return r.result.value; }
for(let i=0;i<80;i++){ if(await ev("!!(window.Deck&&Deck.isBooted&&Deck.isBooted())")) break; await sleep(200); }
const idx = () => ev("(typeof Deck.index==='function'?Deck.index():Deck.index)");
const out = { booted: await ev("!!(window.Deck&&Deck.isBooted&&Deck.isBooted())"), clicks: [] };
async function clickAt(x,y){ await P("Input.dispatchMouseEvent",{type:"mouseMoved",x,y,button:"none"}); await P("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",clickCount:1}); await P("Input.dispatchMouseEvent",{type:"mouseReleased",x,y,button:"left",clickCount:1}); }
async function key(k,code,vk){ await P("Input.dispatchKeyEvent",{type:"keyDown",key:k,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk}); await P("Input.dispatchKeyEvent",{type:"keyUp",key:k,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk}); }

out.startIndex = await idx();
await clickAt(800,450); await sleep(1100);
out.afterCenterClick = await idx();
await key("ArrowRight","ArrowRight",39); await sleep(1000);
out.afterArrowRight = await idx();
await P("Input.dispatchMouseEvent",{type:"mouseWheel",x:800,y:450,deltaX:0,deltaY:140}); await sleep(1200);
out.afterWheel = await idx();
await P("Input.dispatchKeyEvent",{type:"keyDown",key:"o",code:"KeyO",windowsVirtualKeyCode:79}); await P("Input.dispatchKeyEvent",{type:"keyUp",key:"o",code:"KeyO",windowsVirtualKeyCode:79});
await sleep(700);
out.overviewOpen = await ev("document.getElementById('overview').classList.contains('open')");
const ov = await P("Page.captureScreenshot",{format:"png"});
fs.writeFileSync("shots/overview.png", Buffer.from(ov.data,"base64"));
await key("Escape","Escape",27); await sleep(600);
out.overviewClosed = !(await ev("document.getElementById('overview').classList.contains('open')"));
await ev("Deck.goTo(0)"); await sleep(1500);
const rect = await ev("(function(){var b=document.querySelector('[data-goto=\"5\"]');var r=b.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};})()");
if(rect && rect.x){ await clickAt(rect.x, rect.y); await sleep(1200); out.afterGotoButton = await idx(); }
out.errors = await ev("window.__errs||[]");
console.log(JSON.stringify(out,null,2));
browser.close(); process.exit(0);
