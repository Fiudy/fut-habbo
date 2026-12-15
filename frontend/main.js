import {loadEquipment,paintFootball,goalLayers,paintSideline} from './equipment.js';
import {loadPitch} from './pitch.js';
import {currentPos} from './motion.js';
import {createFloor,cameraSize} from './floor.js';
import {direction,loadAvatar,paintAvatar,loadFootballAtlas,paintFootballAvatar} from './avatar.js';
const canvas=document.querySelector('#field');
const view=canvas.parentElement;
const zoom=document.querySelector('#zoom');
function setCamera(){
  const full=zoom.value==='full';
  view.classList.toggle('full',full);
  const height=Math.floor(window.innerHeight*.74);
  const size=cameraSize(canvas.width,canvas.height,view.clientWidth,height,window.devicePixelRatio||1,zoom.value);
  canvas.style.width=size.width+'px';
  canvas.style.height=size.height+'px';
  requestAnimationFrame(()=>{
    view.scrollLeft=(view.scrollWidth-view.clientWidth)/2;
    view.scrollTop=(view.scrollHeight-view.clientHeight)/2;
  });
}
zoom.addEventListener('change',setCamera);
window.addEventListener('resize',setCamera);
requestAnimationFrame(setCamera);
let ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
const status=document.querySelector('#connection');
const notice=document.querySelector('#notice');
const retry=document.querySelector('#rejoin');
const red=document.querySelector('#red-score'),blue=document.querySelector('#blue-score');
const {project,cell,tile}=createFloor(144,538,32);
let equipment;
if(canvas.dataset.equipment) loadEquipment(canvas.dataset.equipment).then(value=>{equipment=value}).catch(console.error);
let pitch;
if(canvas.dataset.pitch) loadPitch(canvas.dataset.pitch,project,canvas).then(value=>{pitch=value}).catch(console.error);
let atlas;
if (canvas.dataset.atlas) loadAvatar(canvas.dataset.atlas).then(value=>{atlas=value;}).catch(console.error);
let footballAtlas;
if (canvas.dataset.avatar) loadFootballAtlas(canvas.dataset.avatar).then(value=>{footballAtlas=value;}).catch(console.error);
let backdrop;
let socket,ownId,state,receivedAt=0,hover,pin,full=false,retryTimer=0;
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
  return cell((e.clientX-box.left)*canvas.width/box.width,(e.clientY-box.top)*canvas.height/box.height);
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
function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
function projectedRect(x1,y1,x2,y2){return [[x1,y1],[x2,y1],[x2,y2],[x1,y2]].map(([x,y])=>project(x,y));}
function wall(points,height,colors){
  const [a,b]=points;
  const up=([x,y])=>[x,y-height];
  poly([a,b,up(b),up(a)],colors[0],colors[1]);
  line([up(a),up(b)],colors[2]);
}
function room(w,h){
  const walk=projectedRect(-.5,-3.5,w-.5,-.5);
  poly(walk,'#384d33','#4b6946');
  wall([project(-.5,-3.5),project(w-.5,-3.5)],73,['#a9ae9d','#787e70','#e3e5d4']);
  wall([project(w-.5,-3.5),project(w-.5,h-.5)],73,['#cbd0be','#939b88','#edf0df']);
  for(let i=1.5;i<w-1;i+=3){
    line([project(i,-3.5),[project(i,-3.5)[0],project(i,-3.5)[1]-72]],'#909686');
  }
}
function field(w,h,goal) {
  const key=[w,h,goal.join(','),!!pitch,!!equipment].join('/');
  if(backdrop?.key!==key){
    const surface=document.createElement('canvas');
    surface.width=canvas.width;surface.height=canvas.height;
    const screen=ctx;
    ctx=surface.getContext('2d');
    ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='#151d16';ctx.fillRect(0,0,canvas.width,canvas.height);
    room(w,h);
    const slab=projectedRect(-.5,-.5,w-.5,h-.5);
    poly(slab.map(([x,y])=>[x,y+8]),'#0c1610');
    poly(slab,'#326344','#63856a');
    if(pitch && w===23 && h===17){
      ctx.drawImage(pitch,0,0);
      for(let x=-.5;x<=w-.5;x++)line([project(x,-.5),project(x,h-.5)],'#25381978');
      for(let y=-.5;y<=h-.5;y++)line([project(-.5,y),project(w-.5,y)],'#25381978');
    } else drawTrainingFloor(w,h,goal,slab);
    if(equipment)for(let x=0;x<w;x++){
      if(x===10||x===11||x===12)continue;
      paintSideline(ctx,equipment.fball_fnc1,...project(x,-1));
    }
    ctx=screen;
    backdrop={key,surface};
  }
  ctx.drawImage(backdrop.surface,0,0);
  if(pin&&onField(pin.x,pin.y))poly(tile(pin.x,pin.y),'#fffbc638','#ffe2a1');
  if(hover&&onField(hover.x,hover.y))poly(tile(hover.x,hover.y),'#fff8dd33','#fff8dd');
}

function drawTrainingFloor(w,h,goal,slab){
  for(let x=0;x<w;x++)for(let y=0;y<h;y++){
    const fill= (Math.floor(x/3)+Math.floor(y/3))%2 ? '#598637':'#608d3b';
    poly(tile(x,y),fill,'#3c642d');
    const [cx,cy]=project(x,y);
    const offset=(7*x+3*y)%9-4;
    box(cx+offset,cy-2,1,1,'#698d44');
    box(cx-offset,cy+2,1,1,'#508135');
  }
  const stripe='#d3e6bb';
  for(let i=2.5;i<w-.5;i+=3)line([project(i,-.5),project(i,h-.5)],'#304c24');
  for(let j=2.5;j<h-.5;j+=3)line([project(-.5,j),project(w-.5,j)],'#304c24');
  poly(slab,null,stripe);
  line([project((w-1)/2,-.5),project((w-1)/2,h-.5)],stripe);
  let ring=[];
  for(let a=0;a<=32;a++){const rad=a/32*Math.PI*2;ring.push(project((w-1)/2+Math.cos(rad)*1.45,(h-1)/2+Math.sin(rad)*1.45));}
  line(ring,stripe);
  for(const side of [-1,1]){
    const edge=side<0?-.5:w-.5;
    poly(projectedRect(edge,goal[0]-2,edge-side*3,goal[1]+2),null,stripe);
  }
  for(const x of [-.5,w-.5])for(const y of [-.5,h-.5]){
    const arc=[];
    for(let i=0;i<=8;i++){
      const angle=i*Math.PI/16;
      arc.push(project(x+Math.cos(angle)*(x<0?1:-1),y+Math.sin(angle)*(y<0?1:-1)));
    }
    line(arc,stripe);
  }
  for(const x of [2,w-3,(w-1)/2]){
    const [px,py]=project(x,(h-1)/2);
    poly([[px,py-1],[px+3,py],[px,py+1],[px-3,py]],stripe);
  }

}
function drawNet(edge,goal,direction){
  const far=edge+direction*1.15, start=goal[0]-.5,end=goal[1]+.5,height=42;
  const frontA=project(edge,start),frontB=project(edge,end);
  const backA=project(far,start),backB=project(far,end);
  const rise=([x,y])=>[x,y-height];
  poly([frontA,backA,backB,frontB],'#cceddb22');
  poly([rise(frontA),rise(backA),rise(backB),rise(frontB)],'#cfefdb39','#a7c2b4');
  for(let j=start;j<=end;j+=.25){const v=project(far,j);line([v,rise(v)],'#a6c4af8c');}
  for(let dh=0;dh<=height;dh+=3){line([[backA[0],backA[1]-dh],[backB[0],backB[1]-dh]],'#a6c4af8c');}
  const bars=[[frontA,rise(frontA),frontA[1]],[frontB,rise(frontB),frontB[1]]];
  for(let j=start;j<end;j+=.25){
    const base=project(edge,j+.125);
    bars.push([rise(project(edge,j)),rise(project(edge,j+.25)),base[1]]);
  }
  for(const j of [start,end]){
    const front=project(edge,j),back=project(far,j);
    bars.push([rise(front),rise(back),(front[1]+back[1])/2],[back,rise(back),back[1]]);
  }
  return bars;
}

function drawPlayer(p,at){
  const pos=currentPos(p,at),[px,py]=project(...pos),x=Math.round(px),y=Math.round(py);
  if(footballAtlas){
    ctx.beginPath();ctx.ellipse(x,y,13,5,0,0,Math.PI*2);ctx.fillStyle='#10211672';ctx.fill();
    paintFootballAvatar(ctx,footballAtlas,p.side,direction(p.dx,p.dy),at-(p.walkAt??0),x,y,Boolean(p.move),p.move?.duration);
    if(p.id===ownId) poly([[x-4,y-93],[x+4,y-93],[x,y-88]],'#f9e5a3');
    return;
  }
  if(atlas){
    const kicking=p.kickAt!=null && at-p.kickAt<atlas.kickMs;
    const pose=kicking?'kick':p.move?'walk':'idle';
    paintAvatar(ctx,atlas,pose,direction(p.dx,p.dy),at-(kicking?p.kickAt:p.walkAt??0),x,y,atlas.appearances[p.side]);
    return;
  }
  poly(tile(...pos).map(([a,b])=>[x+(a-px)*.5,y+(b-py)*.5]),
    p.side==='red'?'#ed806d':'#74b6ef',p.id===ownId?'#fff2be':'#233641');
}
function drawBall(b,at){
  const [sx,sy]=project(...currentPos(b,at)),x=Math.round(sx),y=Math.round(sy);
  if(equipment){
    paintFootball(ctx,equipment.fball_ball??equipment.fball_ball5,b,at,x,y);
    return;
  }
  box(x-5,y+1,10,3,'#101f158c');
  poly([[x-4,y-3],[x-2,y-6],[x+3,y-6],[x+5,y-3],[x+4,y],[x+1,y+2],[x-3,y+1]],'#f6f1de','#182425');
  box(x-1,y-4,3,3,'#283532');box(x-3,y-2,1,2,'#283532');
}

function render(now){
  const w=state?.width??23,h=state?.height??17,g=state?.goal??[6,10];
  field(w,h,g);
  let entities=[];
  for(const [x,dir] of [[-.5,-1],[w-.5,1]]){
    if(equipment){
      const item=dir<0?equipment.fball_goal_g:equipment.fball_goal_y;
      entities.push(...goalLayers(ctx,item,x,g,dir,project));
      continue;
    }
    const bars=drawNet(x,g,dir);
    for(const [from,to,y] of bars){
      entities.push({y,draw:()=>line([from,to],'#dae9da')});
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
