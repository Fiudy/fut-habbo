import assert from 'node:assert/strict';
import test from 'node:test';
import { Game, WIDTH, HEIGHT, GOAL_MIN, MOVEMENT_MS } from '../backend/game.js';

function setup() {
  const game = new Game();
  game.join('a'); game.join('b');
  return game;
}

test('two sides and no movement before both players join', () => {
  const g = new Game();
  assert.equal(g.join('a'), 'red');
  const x = g.players.get('a').x;
  assert.equal(g.target('a', x + 2, 4), false);
  assert.equal(g.join('b'), 'blue');
  assert.equal(g.join('c'), null);
  assert.equal(g.target('a', -1, 4), false);
  assert.equal(g.target('a', x + 1, 4), true);
  g.tick(0);
  assert.ok(g.players.get('a').move);
  assert.equal(g.players.get('a').x, x);
  assert.equal(g.snapshot(0).players[0].move.duration, MOVEMENT_MS);
  g.tick(MOVEMENT_MS);
  assert.notDeepEqual([g.players.get('a').x, g.players.get('a').y], [x, Math.floor(HEIGHT / 2)]);
});

test('reverse release sends the ball opposite to the departing player', () => {
  const g = setup(); const p = g.players.get('a');
  Object.assign(p, { x: 7, y: 7 });
  Object.assign(g.ball, { x: 7, y: 7 });
  g.target('a', 6, 7); g.tick(0); g.tick(MOVEMENT_MS);
  for (let t = MOVEMENT_MS + 40; t <= 2100; t += 40) g.tick(t);
  assert.deepEqual([p.x, g.ball.x, g.ball.y], [6, 13, 7]);
});

test('side and exact corner bounce use remaining distance', () => {
  const g = setup();
  Object.assign(g.ball, { x: 4, y: 1 });
  g.launch(0, -1, 3, 0);
  for (let t = 0; t <= 1300; t += 40) g.tick(t);
  assert.deepEqual([g.ball.x, g.ball.y], [4, 2]);
  g.ball = { x: WIDTH - 1, y: 0, move: null, roll: null };
  g.launch(1, -1, 1, 1400);
  g.tick(1400); g.tick(1600);
  assert.deepEqual([g.ball.x, g.ball.y], [WIDTH - 2, 1]);
});

test('only the goal mouth scores and a restart resets the field', () => {
  const g = setup();
  Object.assign(g.ball, { x: WIDTH - 1, y: GOAL_MIN });
  g.launch(1, 0, 1, 0); g.tick(0);
  assert.deepEqual(g.score, { red: 1, blue: 0 });
  assert.ok(g.restartUntil > 0);
  g.tick(g.restartUntil);
  assert.equal(g.ball.x, Math.floor(WIDTH / 2));
  assert.deepEqual(g.score, { red: 1, blue: 0 });
  g.leave('a'); assert.equal(g.players.size, 1);
  assert.equal(g.join('c'), 'red');
});

test('same destination goes to one player and retarget preserves the live step', () => {
  const g = setup(); const a = g.players.get('a'); const b = g.players.get('b');
  Object.assign(a, { x: 3, y: 3 }); Object.assign(b, { x: 5, y: 3 });
  g.target('a', 4, 3); g.target('b', 4, 3); g.tick(0);
  assert.ok(a.move); assert.equal(b.move, null);
  g.target('a', 4, 4); g.tick(1);
  assert.deepEqual([a.move.x, a.move.y], [4, 3]);
  g.tick(MOVEMENT_MS);
  assert.deepEqual([a.x, a.y], [4, 3]);
  assert.deepEqual([a.move.x, a.move.y], [4, 4]);
});

for(const [label,target,steps] of [['adjacent',[8,7],0],['direct',[8,8],5],['beyond',[10,8],1]]){
  test('contact fixture '+label,()=>{
    const g=setup();
    Object.assign(g.ball,{x:8,y:8});
    g.target('a',...target,0);
    g.tick(0);
    assert.equal(g.ball.move,null);
    g.tick(MOVEMENT_MS);
    assert.equal(g.ball.roll?.total??0,steps);
  });
}

test('bench retouch while the ball leaves a shared destination',()=>{
  const g=setup();
  Object.assign(g.ball,{x:8,y:8});
  g.target('a',8,8,0);
  g.tick(0);
  g.launch(0,1,4,MOVEMENT_MS-40);
  g.tick(MOVEMENT_MS-40);
  g.tick(MOVEMENT_MS);
  assert.deepEqual([g.ball.roll.dx,g.ball.roll.dy,g.ball.roll.total],[1,0,5]);
});
