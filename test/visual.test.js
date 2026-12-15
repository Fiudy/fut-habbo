import test from 'node:test';
import assert from 'node:assert/strict';
import {createFloor} from '../frontend/floor.js';
import {paintAvatar,direction} from '../frontend/avatar.js';

test('all 391 cells contain points up to both sides of every edge',()=>{
  for(const size of [14,28,32]){
    const {project,cell}=createFloor(110,226,size);
    for(let x=0;x<23;x++)for(let y=0;y<17;y++){
      for(const dx of [-.499,0,.499])for(const dy of [-.499,0,.499]){
        assert.deepEqual(cell(...project(x+dx,y+dy)),{x,y});
      }
    }
  }
});

test('neutral two-piece atlas preserves layer order and native pivots',()=>{
  const sides=new Set();
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
    if(dx||dy)sides.add(direction(dx,dy));
  }
  assert.equal(sides.size,8);
  const frames=[{ms:60,key:'a',layers:['head','arm']},{ms:80,key:'b',layers:['arm','head']}];
  const rect=[1,2,3,4,2,4];
  const atlas={image:{},poses:{walk:{NE:frames}},parts:{head:{a:rect,b:rect},sleeve:{a:rect,b:[0,0,2,2,1,1]}}};
  const draws=[];
  paintAvatar({drawImage:(...args)=>draws.push(args)},atlas,'walk','NE',61,20,30,{arm:'sleeve'});
  assert.deepEqual(draws.map(args=>args.slice(-4)),[[19,29,2,2],[18,26,3,4]]);
});

test('walk interpolation lands on the same cell at 30, 60 and 144 FPS',async()=>{
  const {currentPos}=await import('../frontend/motion.js');
  const player={side:'red',x:3,y:4,move:{x:4,y:5,start:100,duration:220}};
  for(const fps of [30,60,144]){
    let last=3;
    for(let t=0;t<420;t+=1000/fps){
      const [x,y]=currentPos(player,t);
      assert.ok(x>=last && x<=4 && Math.abs(y-x-1)<1e-12);
      last=x;
    }
    assert.equal(last,4);
  }
  assert.deepEqual(currentPos(player,210),[3.5,4.5]);
});

test('football atlas selects independent teams, directions and stride frames', async()=>{
  const {footballFrame,paintFootballAvatar}=await import('../frontend/avatar.js');
  const atlas={image:{},width:80,height:96,origin:[40,83],sideRow:{red:0,blue:1}};
  const dirs=['N','NE','E','SE','S','SW','W','NW'];
  assert.equal(new Set(dirs.map(d=>footballFrame(atlas,'red',d,0,false).y)).size,8);
  assert.deepEqual(footballFrame(atlas,'blue','SE',126,true),{x:160,y:960});
  assert.deepEqual(footballFrame(atlas,'red','SE',90,false),{x:0,y:192});
  const draws=[];
  paintFootballAvatar({drawImage:(...args)=>draws.push(args)},atlas,'red','NE',0,300.4,400.6,true);
  assert.deepEqual(draws[0].slice(1),[80,0,80,96,260,318,80,96]);
});

test('presentation can fit the room without arbitrary CSS stretching',async()=>{
  const {cameraSize}=await import('../frontend/floor.js');
  for(const dpr of [1,1.25,1.5,2]){
    const close=cameraSize(1456,840,1168,700,dpr,'close');
    const full=cameraSize(1456,840,1168,700,dpr,'full');
    assert.ok(close.scale>full.scale);
    assert.ok([.25,.5,1,2].includes(full.scale));
    assert.ok(full.width<=1168 && full.height<=700);
    assert.equal(full.width*dpr,1456*full.scale);
  }
  assert.equal(cameraSize(1456,840,368,480,1,'full').width,364);
});

test('an avatar walks at constant pace within a step and plants every frame',async()=>{
  const {currentPos}=await import('../frontend/motion.js');
  const {paintFootballAvatar}=await import('../frontend/avatar.js');
  assert.deepEqual(currentPos({side:'red',x:2,y:3,move:{x:3,y:3,start:0,duration:500}},125),[2.25,3]);
  const atlas={image:{},width:80,height:96,origin:[40,83],feet:[72,79,81,80,79],sideRow:{red:0,blue:1}};
  const drawn=[];
  paintFootballAvatar({drawImage:(...args)=>drawn.push(args)},atlas,'red','NE',0,300,400,false);
  assert.equal(drawn[0][6]+72,400);
});
