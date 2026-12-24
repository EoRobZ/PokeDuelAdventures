'use strict';
// Original synthesized sound effects. No downloaded samples, gameplay RNG, or network.
const Audio222=(()=>{
 const KEY='lacos-audio-222';let ctx=null,master=null,noiseBuffer=null,volume=.45,muted=false,lastStep=-Infinity,voices=0;
 try{const p=JSON.parse(localStorage.getItem(KEY)||'{}');if(Number.isFinite(p.volume))volume=Math.min(1,Math.max(0,p.volume));muted=p.muted===true;}catch{}
 function sync(){document.querySelectorAll('[data-audio-volume222]').forEach(e=>{e.value=Math.round(volume*100);});document.querySelectorAll('[data-audio-mute222]').forEach(e=>{e.textContent=muted?'Ativar som':'Silenciar';e.setAttribute('aria-pressed',String(muted));});if(master&&ctx)master.gain.setTargetAtTime(muted?0:volume*.55,ctx.currentTime,.025);}
 function persist(){try{localStorage.setItem(KEY,JSON.stringify({volume,muted}));}catch{}}
 function unlock(){try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!ctx){ctx=new A();master=ctx.createGain();master.gain.value=muted?0:volume*.55;const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-14;limiter.ratio.value=5;master.connect(limiter);limiter.connect(ctx.destination);}if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});}catch{}}
 const ready=()=>ctx&&ctx.state==='running'&&!muted&&volume>0&&document.visibilityState!=='hidden';
 function voice(source,filter,at,dur,gain){if(voices>=32)return;const g=ctx.createGain();g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(Math.max(.0002,gain),at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+dur);source.connect(filter||g);if(filter)filter.connect(g);g.connect(master);voices++;source.onended=()=>{voices=Math.max(0,voices-1);try{source.disconnect();filter?.disconnect();g.disconnect();}catch{}};source.start(at);source.stop(at+dur+.012);}
 function tone(f,end,d=.12,v=.10,kind='sine',offset=0){if(!ready())return;const at=ctx.currentTime+offset+.008,o=ctx.createOscillator();o.type=kind;o.frequency.setValueAtTime(Math.max(25,f),at);o.frequency.exponentialRampToValueAtTime(Math.max(25,end),at+d);voice(o,null,at,d,v);}
 function noise(d=.1,v=.10,f=1800,end=f,offset=0,type='bandpass'){if(!ready())return;if(!noiseBuffer){noiseBuffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const a=noiseBuffer.getChannelData(0);let seed=3571;for(let i=0;i<a.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;a[i]=(seed/4294967296)*2-1;}}const at=ctx.currentTime+offset+.008,o=ctx.createBufferSource(),filter=ctx.createBiquadFilter();o.buffer=noiseBuffer;filter.type=type;filter.Q.value=.9;filter.frequency.setValueAtTime(f,at);filter.frequency.exponentialRampToValueAtTime(end,at+d);voice(o,filter,at,d,v);}
 function chime(notes,spacing=.078,v=.13){notes.forEach((n,i)=>tone(n,n*.995,.16,v,'triangle',i*spacing));}
 function play(k){if(!ready())return;try{switch(k){
 case 'ui':tone(680,570,.055,.055,'triangle');break;
 case 'step':case 'grass':{const t=performance.now();if(t-lastStep<105)return;lastStep=t;noise(.055,k==='grass'?.062:.045,k==='grass'?2700:850,k==='grass'?1400:390);tone(105,65,.05,.028);break;}
 case 'door':tone(240,140,.13,.07,'triangle');noise(.11,.045,950,350);break;
 case 'route':chime([392,523,659],.065,.09);break;
 case 'battle':tone(160,480,.18,.11,'triangle');tone(330,660,.15,.1,'triangle',.13);break;
 case 'throw':noise(.19,.13,800,4200);tone(320,820,.15,.065);break;
 case 'ball-hit':tone(540,170,.11,.13,'triangle');noise(.08,.09,2000,450);break;
 case 'ball-land':tone(170,75,.09,.12,'triangle');break;
 case 'shake':tone(270,200,.085,.11,'triangle');noise(.04,.06,1400,650,.025);break;
 case 'capture':tone(720,340,.045,.13,'square');chime([523,659,784,1047],.09,.16);break;
 case 'escape':noise(.18,.12,700,3500);tone(280,720,.19,.13,'triangle');break;
 case 'heal':chime([392,523,659,784],.085,.13);break;
 case 'buy':chime([660,990],.055,.13);break;
 case 'level':chime([392,494,587,784],.085,.14);break;
 case 'victory':chime([392,523,659,784,1047],.095,.14);break;
 case 'evolution':chime([262,330,392,523,659,784,1047],.105,.15);break;
 case 'guard':tone(310,140,.17,.12,'triangle');break;
 case 'miss':noise(.10,.065,1400,3000);break;
 case 'immune':tone(290,130,.12,.08,'triangle');break;
 case 'faint':tone(330,82,.26,.11,'triangle');break;
 case 'status':tone(440,660,.10,.08,'sine');tone(550,385,.12,.07,'triangle',.10);break;
 }}catch{}}
 // Different audio signature for each elemental family; synchronized to visual impact.
 function attack(type,outcome,crit){if(!ready())return;try{if(outcome==='miss'||outcome==='immune'){play(outcome);return;}if(outcome==='status'){play('status');return;}switch(type){
 case 'F':noise(.25,.20,900,3100);tone(185,62,.24,.14,'triangle');break;
 case 'W':noise(.22,.17,1800,600);[0,.075,.15].forEach((t,i)=>tone(570-i*105,230-i*40,.1,.10,'sine',t));break;
 case 'E':for(let i=0;i<5;i++)tone(1300-i*125,240+i*35,.055,.10,'sawtooth',i*.033);noise(.15,.13,3900,1800);break;
 case 'G':case 'B':noise(.17,.17,4300,1300);tone(390,610,.10,.07,'triangle');break;
 case 'I':chime([1245,1480,1865],.042,.085);noise(.10,.07,5700,2800,.08);break;
 case 'R':case 'T':noise(.22,.19,550,145,'lowpass');tone(115,45,.19,.18,'triangle');break;
 case 'S':case 'H':case 'K':tone(390,780,.23,.12,'sine');tone(610,270,.25,.09,'triangle',.03);break;
 case 'P':tone(260,140,.12,.10,'triangle');tone(340,165,.14,.10,'sine',.08);noise(.13,.08,1500,550);break;
 case 'V':noise(.22,.17,750,4300);break;
 case 'D':tone(90,230,.20,.16,'sawtooth');noise(.19,.15,1100,500);break;
 case 'M':tone(1050,650,.13,.13,'triangle');tone(1570,870,.12,.08,'sine');break;
 case 'Y':chime([784,1047,1319],.04,.09);break;
 case 'L':noise(.11,.21,800,330);tone(150,58,.11,.19,'triangle');break;
 default:noise(.105,.16,2000,450);tone(210,85,.12,.13,'triangle');}
 if(crit){tone(1000,520,.12,.14,'triangle',.06);noise(.12,.10,3500,900,.06);}}catch{}}
 function init(){sync();for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,unlock,{capture:true,passive:true});document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(!b||b.disabled)return;if(b.matches('[data-audio-mute222]')){muted=!muted;sync();persist();if(!muted)play('ui');return;}if(b.matches('[data-action],[data-buy],[data-room-dir],[data-dir]')||b.id==='story-next20')return;play('ui');},true);document.addEventListener('input',e=>{if(e.target.matches('[data-audio-volume222]')){volume=Number(e.target.value)/100;sync();persist();}});}
 init();return {play,attack,unlock};
})();
