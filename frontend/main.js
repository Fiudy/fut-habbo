const canvas=document.querySelector('#field');
const ctx=canvas.getContext('2d');
const status=document.querySelector('#connection');
const notice=document.querySelector('#notice');
const retry=document.querySelector('#rejoin');
const red=document.querySelector('#red-score'),blue=document.querySelector('#blue-score');
const halfW=16,halfH=8,originX=57,originY=221;
let socket,ownId,state,receivedAt=0,hover,pin,full=false,retryTimer=0;
const project=(x,y)=>[originX+(x+y)*halfW,originY+(y-x)*halfH];
const onField=(x,y)=>x>=0&&y>=0&&x<(state?.width??23)&&y<(state?.height??17);
const same=(p,x,y)=>p?.x===x&&p?.y===y;

function connect() {
  clearTimeout(retryTimer);
  full=false; retry.hidden=true; ownId=null;state=null;pin=null;
  status.textContent='Conectando…';show('Conectando à quadra…');
  const scheme=location.protocol==='https:'?'wss:':'ws:';
  const current=new WebSocket(scheme+'//'+location.host+'/ws');
  socket=current;
  current.onmessage=event=>{
    if(current!==socket)return;
    const m=JSON.parse(event.data);
    if(m.type==='full'){
      full=true;status.textContent='Sala cheia';show('Já tem dois jogadores na quadra.');retry.hidden=false;
    }
    if(m.type==='welcome'){
      ownId=m.id;status.textContent=m.side==='red'?'Você: Coral':'Você: Azul';
    }
    if(m.type==='state'){
      state=m;receivedAt=performance.now();red.textContent=m.score.red;blue.textContent=m.score.blue;
      if(m.phase==='waiting'){
        pin=null;show('Esperando seu colega entrar');
      } else if(m.phase==='goal') {
        pin=null;show(m.lastGoal==='red'?'Gol do Coral!':'Gol do Azul!');
      } else show('');
    }
  };
  current.onclose=()=>{
    if(current!==socket||full)return;
    state=null;status.textContent='Reconectando…';show('Conexão interrompida. Tentando voltar…');
    retry.hidden=false;retryTimer=setTimeout(connect,1700);
  };
}
function show(message) {
  if(notice.textContent!==message) notice.textContent=message;
  notice.hidden=!message;
}
retry.onclick=connect;

function pointOnCanvas(e) {
  const box=canvas.getBoundingClientRect();
  const sx=(e.clientX-box.left)*canvas.width/box.width-originX;
  const sy=(e.clientY-box.top)*canvas.height/box.height-originY;
  return {x:Math.round((sx/halfW-sy/halfH)/2),y:Math.round((sx/halfW+sy/halfH)/2)};
}
function aim(p) {
  if(!onField(p.x,p.y)||state?.phase!=='playing'||socket?.readyState!==WebSocket.OPEN)return;
  pin=p;socket.send(JSON.stringify({type:'walk',x:p.x,y:p.y}));
}
canvas.addEventListener('pointermove',e=>{const p=pointOnCanvas(e);hover=onField(p.x,p.y)?p:null;});
canvas.addEventListener('pointerleave',()=>{hover=null;});
canvas.addEventListener('click',e=>{aim(pointOnCanvas(e));});
canvas.addEventListener('keydown',e=>{
  const arrows={ArrowLeft:[-1,-1],ArrowRight:[1,1],ArrowUp:[1,-1],ArrowDown:[-1,1]};
  const me=state?.players.find(p=>p.id===ownId);
  if(arrows[e.key]&&me){
    e.preventDefault();
    const [dx,dy]=arrows[e.key];
    const from=hover??pin??me;
    const diagonal={x:from.x+dx,y:from.y+dy};
    const half={x:from.x+dx,y:from.y},other={x:from.x,y:from.y+dy};
    // Shift selects the other grid axis; regular arrows move in screen-space.
    const next=e.shiftKey?({x:from.x+(e.key==='ArrowUp'||e.key==='ArrowDown'?dx:0),y:from.y+(e.key==='ArrowLeft'||e.key==='ArrowRight'?dy:0)}):diagonal;
    if(onField(next.x,next.y))hover=next;
    else if(!e.shiftKey&&onField(half.x,half.y))hover=half;
    else if(!e.shiftKey&&onField(other.x,other.y))hover=other;
  } else if((e.key==='Enter'||e.code==='Space')&&hover) {e.preventDefault();aim(hover);}
});

function poly(points,fill,stroke){
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}
}
function line(points,color){
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.strokeStyle=color;ctx.stroke();
}
function tile(x,y){
  const [a,b]=project(x,y);
  return [[a,b-halfH],[a+halfW,b],[a,b+halfH],[a-halfW,b]];
}
function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
function projectedRect(x1,y1,x2,y2){return [[x1,y1],[x2,y1],[x2,y2],[x1,y2]].map(([x,y])=>project(x,y));}
function currentPos(entity,at){
  const m=entity.move;
  const t=m?Math.min(1,Math.max(0,(at-m.start)/m.duration)):0;
  return [entity.x+(m?m.x-entity.x:0)*t,entity.y+(m?m.y-entity.y:0)*t];
}

function field(w,h,goal) {
  ctx.fillStyle='#182920';ctx.fillRect(0,0,canvas.width,canvas.height);
  const slab=projectedRect(-.5,-.5,w-.5,h-.5);
  poly(slab.map(([x,y])=>[x,y+9]),'#0c1812');
  poly(slab,'#326344','#63856a');
  for(let x=0;x<w;x++)for(let y=0;y<h;y++){
    const fill= Math.floor(x/3)%2 ? '#39744e':'#3e7c54';
    poly(tile(x,y),fill,'#447859');
  }
  const stripe='#d3e6bb';
  poly(slab,null,stripe);
  line([project((w-1)/2,-.5),project((w-1)/2,h-.5)],stripe);
  let ring=[];
  for(let a=0;a<=32;a++){const rad=a/32*Math.PI*2;ring.push(project((w-1)/2+Math.cos(rad)*2.5,(h-1)/2+Math.sin(rad)*2.5));}
  line(ring,stripe);
  for(const side of [-1,1]){
    const edge=side<0?-.5:w-.5;
    poly(projectedRect(edge,goal[0]-2,edge-side*3,goal[1]+2),null,stripe);
  }
  if(pin&&onField(pin.x,pin.y))poly(tile(pin.x,pin.y),'#fffbc638','#ffe2a1');
  if(hover&&onField(hover.x,hover.y))poly(tile(hover.x,hover.y),null,'#fff8dd');
}
function drawNet(edge,goal,direction){
  const far=edge+direction*1.15, start=goal[0]-.5,end=goal[1]+.5,height=23;
  const frontA=project(edge,start),frontB=project(edge,end);
  const backA=project(far,start),backB=project(far,end);
  const rise=([x,y])=>[x,y-height];
  poly([frontA,backA,backB,frontB],'#cceddb22');
  poly([rise(frontA),rise(backA),rise(backB),rise(frontB)],'#cfefdb39','#a7c2b4');
  for(let j=start;j<=end;j+=.5){const v=project(far,j);line([v,rise(v)],'#a6c4af8c');}
  for(let dh=0;dh<=height;dh+=5){line([[backA[0],backA[1]-dh],[backB[0],backB[1]-dh]],'#a6c4af8c');}
  return [[frontA,rise(frontA)],[rise(frontA),rise(frontB)],[rise(frontB),frontB]];
}

function drawPlayer(p,at){
  const pos=currentPos(p,at),[px,py]=project(...pos),x=Math.round(px),y=Math.round(py);
  const isRed=p.side==='red',back=p.dy-p.dx<0,left=p.dx+p.dy<0;
  const jersey=isRed?'#f47363':'#63b6f8',trim=isRed?'#9f392e':'#285b9c';
  const skin=isRed?'#eab486':'#ad7450',shade=isRed?'#b47755':'#7e4c39';
  const hair=isRed?'#352827':'#251e26';
  const walk=p.move?[0,2,3,0,-2,-3][Math.floor((at-p.move.start)/42+60)%6]:0;
  const gait=Number.isFinite(walk)?walk:0;
  ctx.beginPath();ctx.ellipse(x,y,8,3,0,0,Math.PI*2);ctx.fillStyle='#10211672';ctx.fill();
  if(p.id===ownId){
    poly([[x,y-6],[x+10,y],[x,y+6],[x-10,y]],null,'#ffe39d');
    poly([[x-3,y-39],[x+3,y-39],[x,y-35]],'#ffe39d');
  }
  box(x-5,y-10+gait,4,8,'#192536');box(x+1,y-10-gait,4,8,'#192536');
  box(x-6,y-3+gait,5,3,'#f2ead9');box(x+1,y-3-gait,5,3,'#f2ead9');
  box(x-8,y-20-gait,4,9,shade);box(x+4,y-20+gait,4,9,skin);
  box(x-6,y-22,12,12,'#182428');box(x-5,y-21,10,10,jersey);
  box(left?x-5:x+2,y-20,3,9,trim);
  if(isRed)box(left?x+4:x-8,y-18+(left?gait:-gait),3,2,'#ffe4b4');
  if(!isRed)box(x-3,y-16,5,2,'#e8f6ff');
  box(x-6,y-34,12,13,hair);box(x-7,y-31,14,7,hair);
  if(!back){box(x-5,y-29,10,7,skin);box(left?x-4:x-1,y-27,5,1,'#332b30');box(x-3,y-23,6,2,shade);}
  else box(x-4,y-24,8,3,shade);
  if(!isRed)box(left?x+5:x-7,y-31,3,8,hair);
}
function drawBall(b,at){
  const [sx,sy]=project(...currentPos(b,at)),x=Math.round(sx),y=Math.round(sy);
  box(x-5,y+1,10,3,'#101f158c');
  poly([[x-4,y-3],[x-2,y-6],[x+3,y-6],[x+5,y-3],[x+4,y],[x+1,y+2],[x-3,y+1]],'#f6f1de','#182425');
  box(x-1,y-4,3,3,'#283532');box(x-3,y-2,1,2,'#283532');
}

function render(now){
  const w=state?.width??23,h=state?.height??17,g=state?.goal??[6,10];
  field(w,h,g);
  let entities=[];
  for(const [x,dir] of [[-.5,-1],[w-.5,1]]){
    const bars=drawNet(x,g,dir);
    for(const bar of bars){
      const y=Math.max(...bar.map(p=>p[1]));
      entities.push({y,draw:()=>line(bar,'#dae9da')});
    }
  }
  if(state){
    const at=state.now+Math.min(150,now-receivedAt);
    for(const p of state.players) entities.push({y:project(...currentPos(p,at))[1],draw:()=>drawPlayer(p,at)});
    entities.push({y:project(...currentPos(state.ball,at))[1],draw:()=>drawBall(state.ball,at)});
  }
  entities.sort((a,b)=>a.y-b.y).forEach(e=>e.draw());
  requestAnimationFrame(render);
}
connect();requestAnimationFrame(render);
