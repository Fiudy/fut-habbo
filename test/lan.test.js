import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import WebSocket from 'ws';
import { createGameServer } from '../backend/server.js';

function connect(url,options={}) {
  const ws=new WebSocket(url,options);
  const packets=[];
  ws.on('message',raw=>packets.push(JSON.parse(raw.toString())));
  return {ws,packets};
}

async function until(predicate) {
  for(let i=0;i<170;i++){
    const value=predicate();if(value)return value;
    await new Promise(r=>setTimeout(r,30));
  }
  assert.fail('Expected network event did not arrive');
}

test('actual LAN protocol: HTML, two sockets, same motion, capacity and rejoin',async t=>{
  const game=createGameServer({serveStatic:true});
  t.after(()=>game.stop());
  game.server.listen(0,'127.0.0.1');await once(game.server,'listening');
  const host='127.0.0.1:'+game.server.address().port;
  const http='http://'+host, url='ws://'+host+'/ws';
  assert.match(await (await fetch(http)).text(),/<canvas id="field"/);
  assert.equal((await fetch(http+'/main.js')).status,200);
  assert.equal((await fetch(http+'/style.css')).status,200);
  assert.deepEqual(await (await fetch(http+'/health')).json(),{ok:true,players:0});
  const a=connect(url,{origin:http});
  const welcomeA=await until(()=>a.packets.find(m=>m.type==='welcome'));
  assert.equal(welcomeA.side,'red');
  await until(()=>a.packets.find(m=>m.phase==='waiting'));
  const b=connect(url,{origin:http});
  const welcomeB=await until(()=>b.packets.find(m=>m.type==='welcome'));
  assert.equal(welcomeB.side,'blue');
  const s=await until(()=>a.packets.find(m=>m.phase==='playing'));
  const red=s.players.find(p=>p.id===welcomeA.id);
  a.ws.send(JSON.stringify({type:'walk',x:red.x+1,y:red.y}));
  const seesStep=client=>client.packets.some(m=>m.phase==='playing'&&m.players.some(p=>p.id===red.id&&p.x===red.x+1&&p.y===red.y));
  await until(()=>seesStep(a)&&seesStep(b));
  const third=connect(url);
  await until(()=>third.packets.some(m=>m.type==='full'));
  b.ws.close();
  await until(()=>a.packets.some(m=>m.phase==='waiting'&&m.now>s.now));
  const replacement=connect(url);
  assert.equal((await until(()=>replacement.packets.find(m=>m.type==='welcome'))).side,'blue');
});

test('cross-site browser Origin is refused',async t=>{
  const {server,stop}=createGameServer();
  t.after(()=>stop());
  server.listen(0,'127.0.0.1'); await once(server,'listening');
  const ws=new WebSocket('ws://127.0.0.1:'+server.address().port+'/ws',{origin:'http://another-site.test'});
  const [e]=await once(ws,'error');
  assert.match(e.message,/403/);
});

test('a real WebSocket match can score and restart for both clients', {timeout:23000}, async t=>{
  let url=process.env.FUT_TEST_WS;
  if(!url){
    const game=createGameServer();
    t.after(()=>game.stop());
    game.server.listen(0,'127.0.0.1');await once(game.server,'listening');
    url='ws://127.0.0.1:'+game.server.address().port+'/ws';
  }
  const coral=connect(url),azul=connect(url);
  t.after(()=>{coral.ws.terminate();azul.ws.terminate();});
  const red=await until(()=>coral.packets.find(m=>m.type==='welcome'));
  const blue=await until(()=>azul.packets.find(m=>m.type==='welcome'));
  await until(()=>azul.packets.find(m=>m.phase==='playing'));
  azul.ws.send(JSON.stringify({type:'walk',x:15,y:11}));
  await until(()=>azul.packets.find(m=>m.phase==='playing'&&m.players.find(p=>p.id===blue.id)?.y===11));
  for(const x of [11,16,21]){
    coral.ws.send(JSON.stringify({type:'walk',x,y:8}));
    if(x===21)break;
    await until(()=>coral.packets.find(m=>m.type==='state'&&m.ball.x===x+5&&!m.ball.move));
  }
  const scoreReached=c=>c.packets.some(m=>m.phase==='goal'&&m.score.red===1&&m.score.blue===0);
  await until(()=>scoreReached(coral)&&scoreReached(azul));
  const restarted=c=>c.packets.some(m=>m.phase==='playing'&&m.score.red===1&&m.ball.x===11&&m.players.find(p=>p.id===red.id)?.x===7);
  await until(()=>restarted(coral)&&restarted(azul));
});
