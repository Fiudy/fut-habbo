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
