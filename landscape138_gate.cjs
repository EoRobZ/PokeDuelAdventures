const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);
const css=fs.readFileSync(path.join(root,'landscape138.css'),'utf8'),index=fs.readFileSync(path.join(root,'index.html'),'utf8'),mount=fs.readFileSync(path.join(root,'arcadeMini132.js'),'utf8');
assert(index.includes('href="landscape138.css"'));
assert(mount.includes("shell.setAttribute('data-mini-id',g.id)"));
assert(css.includes('(orientation:landscape) and (min-width:540px) and (max-height:550px)'));
assert(css.includes('grid-template-areas:"stage status" "stage controls"')&&css.includes('grid-template-areas:"stage hud" "stage pace" "stage tip"'));
assert(css.includes('aspect-ratio:760/420')&&css.includes('aspect-ratio:960/460'));
assert(css.includes('min-height:44px')&&css.includes('min-height:52px'));
for(const [w,h] of [[568,320],[667,375],[844,390],[915,412],[1024,550]]){
 const width=Math.min(w-8,1050)-2-14-12;const defense=Math.min(width-Math.max(165,width*.27)-8,(h-122)*760/420),runner=Math.min(width-Math.max(135,width*.23)-8,(h-115)*960/460);
 assert(defense>300&&runner>300);
 assert(defense*420/760<=h-122+1e-7&&runner*460/960<=h-115+1e-7);
 console.log('PASS CSS geometry budget',w,h,'duel',Math.round(defense),Math.round(defense*420/760),'runner',Math.round(runner),Math.round(runner*460/960));
}
console.log('PASS isolated selectors, correct aspect ratios and touch targets; mathematical geometry budget not a browser screenshot.');
