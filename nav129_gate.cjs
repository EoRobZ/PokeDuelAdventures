const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sidebar=html.match(/<aside class="nav"[^>]*>[\s\S]*?<\/aside>/)[0];
const expected={journey:['adventure','patrols','expeditions','progression','profile'],collection:['team','dex','powers','bag','style'],activities:['lab','projects','training','daycare','minigames','quests'],system:['guides','settings']};
for(const [group,tabList] of Object.entries(expected)){
 const match=sidebar.match(new RegExp('<details class="nav-fold129" data-nav-group="'+group+'"[^>]*>[\\s\\S]*?<\\/details>'));
 assert(match,group);assert.deepEqual([...match[0].matchAll(/data-tab="([^"]+)"/g)].map(m=>m[1]),tabList);
}
assert(html.includes('href="nav129.css"')&&html.includes('src="nav129.js"'));
assert(fs.readFileSync(path.join(root,'nav129.css'),'utf8').includes('display:none!important'));
const vm=require('vm');let groups=Object.entries(expected).map(([id,tabs])=>({id,open:id==='journey',querySelectorAll:()=>tabs.map(tab=>({dataset:{tab}}))}));
const sandbox={document:{getElementById:()=>({querySelectorAll:()=>groups})},tab:'adventure'};
sandbox.navigate77=next=>{sandbox.tab=next;return true};
vm.runInNewContext(fs.readFileSync(path.join(root,'nav129.js'),'utf8'),sandbox);
assert(!groups[2].open);sandbox.navigate77('lab');assert(groups[2].open);groups[2].open=false;assert(!groups[2].open);sandbox.navigate77('dex');assert(groups[1].open);
console.log('PASS 129: 18 navigation destinations, all four native disclosure groups, active group opens on direct navigation, mobile hide CSS.');
