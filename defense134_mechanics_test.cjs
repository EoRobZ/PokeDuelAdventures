const assert=require('assert/strict'),{make,input,hit,step,result,COUNT}=require(require('path').resolve(process.argv[2]||'base134','defense134.js'));
let s=make(8);let a=s.p;
input(a,true,.25);hit(a,20);assert.equal(a.hp,100);assert.equal(a.blocks,1);assert.equal(a.perfect,1);
let e=a.energy;input(a,false,.5);assert(a.energy>e);hit(a,20);assert.equal(a.hp,80);
s=make(9);input(s.p,true,4);assert.equal(s.p.energy,0);input(s.p,true,2);assert.equal(s.p.energy,0);assert(!s.p.shield);input(s.p,false,.4);assert(s.p.energy>0);
function run(seed,mode){const s=make(seed);for(let j=0;j<120*45&&!s.ended;j++){
 const r=s.rounds[s.next];const held=mode==='hold'||(mode==='timed'&&r&&s.time>=r.impact-.29&&s.time<r.impact+.10);
 step(s,1/120,held);
 }assert(s.ended);return s;
}
let good=[],hold=[],idle=[];
for(let seed=1;seed<=100;seed++){good.push(run(seed,'timed'));hold.push(run(seed,'hold'));idle.push(run(seed,'idle'));}
assert(good.every(s=>s.p.hp===100&&s.p.perfect===COUNT));assert(good.filter(s=>s.winner==='player').length>=90);assert(hold.filter(s=>s.winner==='cpu').length>=90);assert(idle.every(s=>s.p.hp===0));
console.log('100 seeds: timing wins '+good.filter(s=>s.winner==='player').length+', hold loses '+hold.filter(s=>s.winner==='cpu').length+', no input KO '+idle.filter(s=>s.p.hp===0).length);
console.log('PASS: fair synchronized impact, perfect guard, late hit, energy drain, regen, KO and result.');
const {layoutFor,spriteFrame}=require(require('path').resolve(process.argv[2]||'base134','defense134.js'));const mobile=layoutFor(390,844);assert.equal(mobile.portrait,true);assert.equal(mobile.w/mobile.h>1,true)
assert(mobile.centers[1]-mobile.centers[0]>mobile.size);assert.equal(layoutFor(844,390).portrait,false);
let statue={shield:false};assert.equal(spriteFrame(statue,0.4,42,66.66),6);statue.shield=true;const frozen=spriteFrame(statue,.8,42,66.66);assert.equal(frozen,6);assert.equal(spriteFrame(statue,1.6,42,66.66),frozen);
statue.shield=false;assert.notEqual(spriteFrame(statue,1.6,42,66.66),frozen);
console.log('PASS V2: mobile portrait taller layout, horizontal fit, golden statue exact frame frozen/unfrozen.');
const {reward}=require(require('path').resolve(process.argv[2]||'base134','defense134.js'));assert.equal(reward(make(1)),0);assert.equal(reward(good[0]),3);assert.equal(reward(idle[0]),1);const normal={ended:true,winner:'player',p:{perfect:4}};assert.equal(reward(normal),2);normal.winner='draw';assert.equal(reward(normal),1);
console.log('PASS V3: 1 completion, 2 victory, 3 perfect, 0 abandon; no real wallet mutation.');
