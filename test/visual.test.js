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
