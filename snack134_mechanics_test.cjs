const assert=require('node:assert/strict');
const {makeGame,step,mouthPoint,didCatch,award,CLIPS,frames,W,H,top,SIZE}=require(require('path').resolve(process.argv[2]||'base134','snack134.js'));
const m=mouthPoint(360,CLIPS.open[0]);
assert(m&&m.y>100&&m.y<H);
assert(didCatch({x:m.x,y:m.y+4,r:12},m.y-4,m,m));
assert(!didCatch({x:m.x+70,y:m.y+4,r:12},m.y-4,m,m));
assert(!didCatch({x:m.x,y:m.y+100,r:12},m.y+90,m,m));
assert(!didCatch({x:m.x,y:m.y+4,r:12},m.y-4,null,m));
assert(!mouthPoint(360,CLIPS.idle[0]));
let s=makeGame();award(s,{type:'berry'},m);assert.equal(s.score,10);assert.equal(s.phase,'chew');award(s,{type:'gold'},m);assert.equal(s.score,35);award(s,{type:'bad'},m);assert.equal(s.score,20);assert.equal(s.combo,0);
function simulate(aim){let seed=1234567,rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);const state=makeGame(rng);for(let i=0;i<35*60+10;i++){if(aim){const candidate=state.foods.filter(f=>f.type!=='bad'&&f.y<(top+SIZE*.48)).sort((a,b)=>b.y-a.y)[0];if(candidate){const current=mouthPoint(state.x,state.frame);state.target=candidate.x-(current?current.x-state.x:0);}}step(state,1/60);}return state;}
const idle=simulate(false),active=simulate(true);assert(active.ended);assert.equal(active.time,35);assert(active.caught>10);assert(active.score>idle.score);assert(active.foods.length===0);
console.log({idle: {caught:idle.caught,score:idle.score},active:{caught:active.caught,score:active.score,combo:active.peak,misses:active.miss}});
console.log('PASS: actual mouth landmarks, invalid belly/off-axis/closed-mouth contacts, scoring, 35-second finish, deterministic playability.');
// V3: catch a fruit just outside the old allowance, but never elsewhere.
const near=m.rx+12*.72+7;
assert(didCatch({x:m.x+near,y:m.y+2,r:12},m.y-2,m,m));
assert(!didCatch({x:m.x+near+6,y:m.y+2,r:12},m.y-2,m,m));
assert(didCatch({x:m.x,y:m.y-3,r:12},m.y-7,m,m));
assert(!didCatch({x:m.x,y:m.y+35,r:12},m.y+30,m,m));
console.log('PASS V3: enlarged mouth-only tolerance, still rejects belly and off-axis.');
