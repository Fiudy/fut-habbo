import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';
import { WebSocket, WebSocketServer } from 'ws';
import { Game } from './game.js';

export function createGameServer({ serveStatic = false } = {}) {
  const game = new Game();
  const files = new Map();
  if (serveStatic) for (const [route,name,type] of [
    ['/','index.html','text/html'], ['/style.css','style.css','text/css'], ...['main.js','floor.js','avatar.js','motion.js','pitch.js','equipment.js'].map(name=>['/'+name,name,'text/javascript'])
  ]) files.set(route,{ data:readFileSync(new URL('../frontend/'+name,import.meta.url)),type });
  if(serveStatic){
    const dir=new URL('../frontend/assets/generated/',import.meta.url);
    try {
      for(const name of readdirSync(dir)){
        if(!/^[a-z0-9_-]+\.(png|json)$/.test(name))continue;
        files.set('/assets/generated/'+name,{data:readFileSync(new URL(name,dir)),
          type:name.endsWith('.png')?'image/png':'application/json'});
      }
    } catch(error) { if(error.code!=='ENOENT')throw error; }
  }
  const server=createServer((req,res)=>{
    const pathname=req.url?.split('?')[0];
    if(req.method==='GET'&&pathname==='/health') {
      res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});
      res.end(JSON.stringify({ok:true,players:game.players.size}));return;
    }
    const file=files.get(pathname);
    if(req.method==='GET'&&file) {
      res.writeHead(200,{'Content-Type':file.type==='image/png'?file.type:file.type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
      res.end(file.data);return;
    }
    res.writeHead(404);res.end();
  });
  const wss=new WebSocketServer({noServer:true,maxPayload:512,perMessageDeflate:false});
  server.on('upgrade',(req,socket,head)=>{
    let originOkay=true;
    if(req.headers.origin) {
      try {
        const o=new URL(req.headers.origin);
        originOkay=(o.protocol==='http:'||o.protocol==='https:')&&o.host===req.headers.host;
      } catch { originOkay=false; }
    }
    if(!originOkay||req.url!=='/ws') { socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');return; }
    // Room is deliberately public only within the trusted LAN. No remote/admin operations.
    if(wss.clients.size>=8) { socket.end('HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n');return; }
    wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws));
  });
  const send=(ws,data)=>{ if(ws.readyState===WebSocket.OPEN&&ws.bufferedAmount<128*1024) ws.send(data); };
  function broadcast() {
    const packet=JSON.stringify(game.snapshot(performance.now()));
    for(const ws of wss.clients) if(ws.player) send(ws,packet);
  }
  wss.on('connection',ws=>{
    ws.on('error',()=>{});
    const id=randomUUID();
    const side=game.join(id);
    if(!side) { send(ws,JSON.stringify({type:'full'})); ws.close(4001,'Sala cheia');return; }
    ws.player=id;ws.alive=true;
    ws.on('pong',()=>{ws.alive=true;});
    send(ws,JSON.stringify({type:'welcome',id,side}));
    let windowStart=performance.now(),messages=0;
    ws.on('message',(data,binary)=>{
      if(binary) return;
      const now=performance.now();
      if(now-windowStart>=1000){ windowStart=now;messages=0; }
      if(++messages>25) return;
      try { const m=JSON.parse(data.toString()); if(m?.type==='walk') game.target(id,m.x,m.y,now); }
      catch { /* Ignore malformed input. */ }
    });
    ws.on('close',()=>{ game.leave(id);broadcast(); });
    broadcast();
  });
  let ticks=0;
  const timer=setInterval(()=>{game.tick(performance.now());if(++ticks%2===0) broadcast();},25);
  const heartbeat=setInterval(()=>{
    for(const ws of wss.clients) {
      if(ws.alive===false) {ws.terminate();continue;}
      if(ws.readyState===WebSocket.OPEN){ws.alive=false;ws.ping();}
    }
  },10000);
  function stop() {
    clearInterval(timer);clearInterval(heartbeat);
    for(const ws of wss.clients) ws.terminate();
    wss.close();
    return new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
  }
  return {server,stop};
}

if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const port=Number(process.env.PORT||8080);
  const {server,stop}=createGameServer({serveStatic:process.argv.includes('--static')});
  server.listen(port,'0.0.0.0',()=>console.log('Fut-Habbo server listening on '+port));
  for(const signal of ['SIGINT','SIGTERM']) process.once(signal,()=>{void stop();});
}
