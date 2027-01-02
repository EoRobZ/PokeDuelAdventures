'use strict';
const rt='src/modules/vael/runtime.ts',rules='src/modules/vael/survivorArena.ts',talk='src/ecs/systems/npcTalkSystem.ts',panel='src/app/VaelArenaPanel.tsx',profile='src/app/VaelPlayerUI.tsx',main='src/app/VaelPanel.tsx';
const ops=[rt,rules,talk,panel,profile,main];
function patch(rel,s){
 if(s.includes('// VAEL_SURVIVOR_ENTRY_296A'))return s;
 const one=(a,b)=>{if(s.split(a).length!==2)throw Error('Entrada Survivor: base diferente '+rel+' · '+a.slice(0,105));s=s.replace(a,()=>b)};
 if(rel===rules){
  one('Math.hypot(x-SURVIVOR_GATE.x,y-SURVIVOR_GATE.y)<.5','Math.max(Math.abs(x-SURVIVOR_GATE.x),Math.abs(y-SURVIVOR_GATE.y))<=1');
  s=s.trimEnd()+"\n// Native NPC talk uses Chebyshev distance between tile coordinates.\nexport function survivorTalkReach(px:number,py:number,nx:number,ny:number){return Math.max(Math.abs(Math.trunc(px)-Math.trunc(nx)),Math.abs(Math.trunc(py)-Math.trunc(ny)))<=2;}\n";
 }
 if(rel===rt){
  one('SURVIVOR_CAP,survivorGateMatches,survivorPick','SURVIVOR_CAP,survivorGateMatches,survivorTalkReach,survivorPick');
  const from=s.indexOf('let survivorGateId:number|null=null;'),to=s.indexOf('function survivorFightFactor(',from);
  if(from<0||to<from)throw Error('Base do Guardião diferente.');
  s=s.slice(0,from)+`let survivorGateId:number|null=null;
function survivorGateEntity(npcId:number){
 if(!idleRequested()||!vaelEnabled()||!Vael.ready||gmLabProfile)return null;
 const w=Ecs.world,npc=w?.getByNetId(npcId);
 return w&&npc?.transform&&npc.worldIndex===w.mapIndex&&survivorGateMatches(w.mapIndex,npc.npcType??-1,npc.transform.pos.x,npc.transform.pos.z)?npc:null;
}
function survivorGateNear(npcId:number=survivorGateId??0x5e0c){
 const npc=survivorGateEntity(npcId),h=Ecs.world?.playerEntity;
 // Match the existing NPC interaction's tile-distance rule exactly. A
 // diagonal approach may be valid even when Euclidean distance exceeds 3.5.
 return !!(npc?.transform&&h?.transform&&survivorTalkReach(h.transform.pos.x,h.transform.pos.z,npc.transform.pos.x,npc.transform.pos.z));
}
export function pauseForSurvivorGate(npcId:number){
 if(!survivorGateEntity(npcId))return false;
 if(Vael.auto&&!arenaBusy(ArenaEvents.run)&&!bossBusy(WorldBoss.run))endVael();
 return true;
}
export function openSurvivorGate(npcId:number){
 if(!survivorGateNear(npcId))return false;
 pauseForSurvivorGate(npcId);survivorGateId=npcId;
 window.dispatchEvent(new Event('vael:open-survivor'));return true;
}
export function survivorEntryReason(){
 if(!Vael.ready||!mapReady||Loading.sceneLoading)return 'Aguarde o mapa carregar.';
 if(Hero.level<arenaDef('survivor').min)return 'Nível 15 necessário.';
 if(!survivorGateNear())return 'Aproxime-se do Guardião em Lorencia (131,148).';
 if(!idleBag())return 'Finalize a movimentação do item.';
 if(ArenaEvents.run?.chaosRefundDue)return 'Resgate o ingresso do Chaos Castle.';
 if(arenaBusy(ArenaEvents.run)||bossBusy(WorldBoss.run))return 'Conclua ou abandone o evento atual.';
 if(ArenaEvents.run?.phase==='ready')return 'Resgate o prêmio da arena anterior.';
 if(['running','ready'].includes(IdleEvent.run?.phase??''))return 'Conclua/cancele ou resgate o evento regional em Eventos.';
 if(Date.now()<ArenaEvents.nextAt.survivor)return 'Aguarde a recarga da Provação.';
 return arenaCanEnter('survivor')?'Pronto para iniciar a Provação.':'Entrada indisponível nesta condição.';
}
`+s.slice(to);
 }
 if(rel===talk){
  s="import {pauseForSurvivorGate,openSurvivorGate} from '../../modules/vael/runtime';\n"+s;
  one('    world.talkTarget = target;','    pauseForSurvivorGate(target.netId!);\n    world.talkTarget = target;');
  one('      // An event NPC (the Crywolf statue) never opens a server window.','      // Vael offline gate takes its own talk before native quest/shop routing.\n      if (openSurvivorGate(npc.netId)) return;\n      // An event NPC (the Crywolf statue) never opens a server window.');
 }
 if(rel===panel){
  s="import {survivorEntryReason} from '@/modules/vael/runtime';\n"+s;
  one('const [open,setOpen]=useState(false),[now,setNow]=useState(()=>Date.now());','const [open,setOpen]=useState(false),[now,setNow]=useState(()=>Date.now()),[survivorOnly,setSurvivorOnly]=useState(false);');
  one('e.stopImmediatePropagation();setOpen(v=>!v);','e.stopImmediatePropagation();setSurvivorOnly(false);setOpen(v=>!v);');
  one("useEffect(()=>{if(!visible)return;const fn=()=>setOpen(true);window.addEventListener('vael:open-arenas',fn);return()=>window.removeEventListener('vael:open-arenas',fn);},[visible]);","useEffect(()=>{const all=()=>{setSurvivorOnly(false);setOpen(true);};const gate=()=>{setSurvivorOnly(true);setOpen(true);};window.addEventListener('vael:open-arenas',all);window.addEventListener('vael:open-survivor',gate);return()=>{window.removeEventListener('vael:open-arenas',all);window.removeEventListener('vael:open-survivor',gate);};},[]);");
  one('>Eventos do Continente</b>','>{survivorOnly?\'Guardião das Provações\':\'Eventos do Continente\'}</b>');
  one('{!busy&&VAEL_ARENAS.map(d=>{','{!busy&&VAEL_ARENAS.filter(d=>!survivorOnly||d.id===\'survivor\').map(d=>{');
  one('<button style={{...button,opacity:arenaCanEnter(d.id)?1:.45}} disabled={!arenaCanEnter(d.id)} onClick={()=>startArenaEvent(d.id)}>Entrar agora</button>',
   "{d.id==='survivor'&&<div role=\"status\" style={{margin:'8px 0',color:'#eac78c'}}>{survivorEntryReason()}</div>}<button style={{...button,opacity:arenaCanEnter(d.id)?1:.45}} disabled={!arenaCanEnter(d.id)} onClick={()=>startArenaEvent(d.id)}>{d.id==='survivor'?'Iniciar Provação Survivor':'Entrar agora'}</button>");
 }
 if(rel===profile)one('MU VAEL · 2.9.6','MU VAEL · 2.9.6a');
 if(rel===main)one('IDLE • OFFLINE • V2.9.6','IDLE • OFFLINE • V2.9.6a');
 return '// VAEL_SURVIVOR_ENTRY_296A\n'+s;
}
module.exports={ops,patch};
