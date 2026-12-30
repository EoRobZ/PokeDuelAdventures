const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]||'reg133');
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.gif':'image/gif'};
const server=http.createServer((req,res)=>{const p=path.join(root,new URL(req.url,'http://localhost').pathname==='/'?'index.html':decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!p.startsWith(root)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);return res.end()}res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(res)});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
for(const [label,width,height] of [['desktop',1366,768],['portrait',390,844],['landscape',844,390]]){
 const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.waitForTimeout(500);
 if(await page.locator('#loginGuest111').isVisible())await page.locator('#loginGuest111').click();
 await page.evaluate(()=>{resetTransient30();state=blank();state.profile.name='QA Robson';state.team=[make(16,20),make(25,20)];state.active=state.team[0].uid;state.campaign.badges=1;state.money=100000;state.settings.autoCapture=false;state.aiItems95.autoRestock=false;state.journey=freshJourney13(state);busy=false;save();navigate77('minigames');});
 const stateRead=()=>page.evaluate(()=>({gold:state.money,spins:state.arcade130.spins,tokens:state.arcade130.tokens,games:state.arcade130.games}));
 await page.locator('[data-act="arcadeSection130"][data-id="slots"]').click();
 const lever=page.locator('.arcade-lever133');await lever.waitFor();assert.equal(await page.locator('[data-act="arcadeSpin130"]').count(),1);
 assert.equal(await lever.isEnabled(),true);
 const fit=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,reels:document.querySelector('.arcade-reels130').getBoundingClientRect().right,lever:document.querySelector('.arcade-lever133').getBoundingClientRect().left}));
 assert(fit.scroll<=fit.client+1,JSON.stringify(fit));assert(fit.lever>=fit.reels-1);
 await lever.scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'slot-'+label+'.png')});
 const before=await stateRead();await lever.click();await page.waitForFunction(n=>state.arcade130.spins===n+1,before.spins);assert.equal((await stateRead()).gold,before.gold-2500);assert.equal(await lever.isDisabled(),true);
 await page.waitForTimeout(1200);assert.equal((await stateRead()).spins,before.spins+1);
 await page.locator('[data-act="arcadeSection130"][data-id="hub"]').click();
 for(const kind of ['memory','snack','runner']){
  const before=await stateRead();await page.locator('[data-act="arcadeSection130"][data-id="'+kind+'"]').click();const intro=page.locator('[data-mini-intro133]'),btn=page.locator('[data-mini-understood133]');
  await intro.waitFor();assert(await intro.locator('img[alt="IA"]').isVisible());assert((await intro.innerText()).includes('QA Robson'));assert(await page.locator('[data-mini-mount132]').evaluate(el=>el.inert));
  await btn.scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,kind+'-'+label+'.png')});await btn.click();assert(await intro.isHidden());assert(!(await page.locator('[data-mini-mount132]').evaluate(el=>el.inert)));
  assert.equal((await stateRead()).gold,before.gold);await page.locator('[data-mini-close132]').click();
 }
 await page.locator('[data-act="arcadeSection130"][data-id="flight"]').click();const intro=page.locator('[data-flight-intro133]');await intro.waitFor();
 assert(await intro.locator('img[alt="IA"]').isVisible());assert((await intro.innerText()).includes('QA Robson'));const b=await stateRead();await page.locator('[data-flight="start"]').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'flight-'+label+'.png')});
 await page.locator('[data-flight="start"]').click();await page.waitForFunction(()=>window.flightPhysics130.status().mode==='playing');assert.equal((await stateRead()).gold,b.gold-1000);assert(await intro.isHidden());await page.locator('[data-flight="close"]').click();
 assert.equal(errors.length,0,errors.join('\n'));console.log(label,'PASS: lever one debit, intro three games no debit, flight paid once, no errors',JSON.stringify(fit));await page.close();
}
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
