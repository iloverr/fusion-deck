const v = await (await fetch("http://127.0.0.1:9333/json/version")).json();
const ws = new WebSocket(v.webSocketDebuggerUrl);
ws.onopen = () => { ws.send(JSON.stringify({ id: 1, method: "Browser.close" })); setTimeout(() => process.exit(0), 400); };
ws.onerror = () => process.exit(0);
