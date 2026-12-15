export const WIDTH = 23, HEIGHT = 17, MOVEMENT_MS = 220;
export const GOAL_MIN = Math.floor(HEIGHT / 2) - 2, GOAL_MAX = GOAL_MIN + 4;
const SIDE = ['red', 'blue'];
const STEPS = [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]];
const inside = (x,y) => x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT;
const key = (x,y) => y * WIDTH + x;
const center = () => ({ x: Math.floor(WIDTH/2), y: Math.floor(HEIGHT/2), move:null, roll:null });
const spawn = side => ({ x: side === 'red' ? 7 : WIDTH - 8, y: Math.floor(HEIGHT / 2),
  dx: side === 'red' ? 1 : -1, dy:0, move:null, goal:null, walkAt:null, kickAt:null });

function nextStep(p, blocked) {
  const goal = p.goal;
  const queue = [{x:p.x,y:p.y,first:null}];
  const visited = new Set([key(p.x,p.y)]);
  for(let i=0;i<queue.length;i++) {
    const {x,y,first} = queue[i];
    if(x===goal.x && y===goal.y) return first;
    for(const [dx,dy] of STEPS) {
      const nx=x+dx, ny=y+dy, id=key(nx,ny);
      if(!inside(nx,ny)||visited.has(id)||blocked.has(id)) continue;
      if(dx&&dy&&blocked.has(key(x+dx,y))&&blocked.has(key(x,y+dy))) continue;
      visited.add(id); queue.push({x:nx,y:ny,first:first||{x:nx,y:ny}});
    }
  }
  return null;
}

export class Game {
  players = new Map();
  score = { red:0, blue:0 };
  ball = center();
  restartUntil = 0;
  lastGoal = null;

  join(id) {
    if(this.players.has(id)) return this.players.get(id).side;
    const side=SIDE.find(s=>![...this.players.values()].some(p=>p.side===s));
    if(!side) return null;
    this.players.set(id,{id,side,...spawn(side)});
    if(this.players.size===2) this.reset(true);
    return side;
  }
  leave(id) { if(this.players.delete(id)) { this.record({type:"stop",id,reason:"disconnect",now:performance.now()}); this.reset(true); } }
  reset(clearScore = false) {
    this.restartUntil=0; this.ball=center();
    for(const p of this.players.values()) Object.assign(p,spawn(p.side));
    if(clearScore) { this.score={red:0,blue:0}; this.lastGoal=null; }
  }
  trace = [];
  record(event) {
    this.trace.push(event);
    if(this.trace.length>256) this.trace.shift();
  }
  target(id,x,y,now=performance.now()) {
    const p=this.players.get(id);
    if(!p||this.players.size!==2||this.restartUntil||!Number.isInteger(x)||!Number.isInteger(y)||!inside(x,y)) return false;
    this.record({type:"click",id,now,from:[p.x,p.y],target:[x,y],previous:p.goal,reason:p.goal?"retarget":"walk"});
    p.goal={x,y};
    return true;
  }
  launch(dx,dy,steps,now) {
    if ((!dx&&!dy)||steps<1) return;
    this.ball.move=null; this.ball.roll={dx,dy,left:steps,total:steps,next:now};
  }
  tick(now) {
    if(this.players.size!==2) return;
    if(this.restartUntil) {
      if(now>=this.restartUntil) this.reset();
      return;
    }

    const b=this.ball;
    if(b.move&&now>=b.move.start+b.move.duration) {
      b.x=b.move.x; b.y=b.move.y; b.move=null;
      if(!b.roll?.left) b.roll=null;
    }

    for(const p of this.players.values()) {
      if(!p.move||now<p.move.start+p.move.duration) continue;
      const shared=p.x===b.x && p.y===b.y;
      const dx=p.move.x-p.x,dy=p.move.y-p.y;
      p.x=p.move.x; p.y=p.move.y; p.move=null;
      if(shared&&!b.move&&!b.roll) { p.kickAt=now; this.launch(-dx,-dy,6,now); }
      else if(p.x===b.x && p.y===b.y) {
        const aimed=p.goal?.x===p.x && p.goal?.y===p.y;
        p.kickAt=now;
        this.launch(dx,dy,aimed?5:1,now);
      }
    }

    for(const p of this.players.values()) {
      if(!p.goal||p.move) continue;
      if(p.x===p.goal.x&&p.y===p.goal.y) { this.record({type:"stop",id:p.id,reason:"arrival",now}); p.goal=null; p.walkAt=null; continue; }
      const blocked=new Set();
      for(const other of this.players.values()) if(other!==p) {
        blocked.add(key(other.x,other.y));
        if(other.move) blocked.add(key(other.move.x,other.move.y));
      }
      const n=nextStep(p,blocked);
      if(!n) {
        if(p.walkAt!=null) this.record({type:"stop",id:p.id,reason:"blocked",now});
        p.walkAt=null; continue;
      }
      p.dx=n.x-p.x; p.dy=n.y-p.y;
      p.walkAt??=now;
      this.record({type:"step",id:p.id,from:[p.x,p.y],to:[n.x,n.y],target:p.goal,direction:[p.dx,p.dy],start:now,end:now+MOVEMENT_MS});
      p.move={...n,start:now,duration:MOVEMENT_MS};
    }

    const r=b.roll;
    if(!r||b.move||now<r.next||r.left<=0) return;
    let nx=b.x+r.dx, ny=b.y+r.dy;
    if((nx<0||nx>=WIDTH)&&ny>=GOAL_MIN&&ny<=GOAL_MAX) {
      const side=nx<0?'blue':'red';
      this.score[side]++; this.lastGoal=side;
      this.restartUntil=now+1300; b.roll=null;
      for(const p of this.players.values()) {this.record({type:"stop",id:p.id,reason:"goal",now});p.move=null;p.goal=null;p.walkAt=null;}
      return;
    }
    if(nx<0||nx>=WIDTH) r.dx=-r.dx;
    if(ny<0||ny>=HEIGHT) r.dy=-r.dy;
    nx=b.x+r.dx; ny=b.y+r.dy;
    if([...this.players.values()].some(p=>p.x===nx&&p.y===ny)) { b.roll=null;return; }
    const duration=r.total===1?155:(r.left<=2?175:100);
    b.move={x:nx,y:ny,start:now,duration};
    r.left--; r.next=now+duration;
  }
  snapshot(now) {
    return { type:'state', now, width:WIDTH,height:HEIGHT,goal:[GOAL_MIN,GOAL_MAX],
      players:[...this.players.values()].map(({id,side,x,y,dx,dy,move,walkAt,kickAt})=>({id,side,x,y,dx,dy,move,walkAt,kickAt})),
      ball:{x:this.ball.x,y:this.ball.y,move:this.ball.move},score:this.score,
      phase:this.players.size<2?'waiting':this.restartUntil?'goal':'playing',lastGoal:this.lastGoal };
  }
}
