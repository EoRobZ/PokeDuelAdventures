'use strict';
// Laços · coreografia vetorial original. Sem timers, áudio, rede ou RNG de combate.
const BattleFX115=(()=>{
 const palette115=Object.freeze({"N":["#ffeac7","#b49b78"],"F":["#ffdf82","#ff5938"],"W":["#bcfcff","#28a9ec"],"G":["#d9ff9e","#46c974"],"E":["#fff9a8","#f7b829"],"I":["#eaffff","#72cfff"],"L":["#ffd6aa","#e46f45"],"P":["#f7c2ff","#b751e4"],"T":["#fce1b1","#b27548"],"V":["#f1faff","#8fbcf6"],"S":["#ffe2fe","#ed72da"],"B":["#eaff9c","#8dbb45"],"R":["#ffe2ad","#b8976a"],"H":["#f0d8ff","#8973e0"],"D":["#ffe6af","#dc79ef"],"M":["#f0ffff","#9caec2"],"Y":["#fff5dc","#ff84cb"],"K":["#e4b9ff","#634575"]});
 const groups={
  embers:'ember flame-burst incinerate fire-spin', inferno:'flamethrower heat-wave fire-pledge', firewheel:'flame-wheel flame-charge flare-blitz', firestar:'fire-blast blast-burn eruption', jet:'water-gun water-pulse aqua-jet scald', bubbles:'bubble bubble-beam', flood:'surf muddy-water waterfall aqua-tail', cannon:'hydro-pump hydro-cannon', vine:'vine-whip power-whip bind wrap', leaves:'razor-leaf leaf-blade leaf-storm magical-leaf petal-dance', drain:'absorb mega-drain giga-drain draining-kiss leech-life dream-eater', beam:'solar-beam ice-beam hyper-beam psybeam aurora-beam flash-cannon signal-beam dragon-pulse', shock:'thunder-shock thundershock spark shock-wave discharge thunderbolt', thunder:'thunder zap-cannon', snow:'blizzard icy-wind powder-snow', crystal:'ice-punch ice-shard icicle-spear ice-fang', quake:'earthquake bulldoze earth-power magnitude', debris:'rock-slide rock-throw rock-tomb stone-edge ancient-power mud-slap mud-shot bone-club bonemerang', wind:'gust whirlwind air-cutter air-slash razor-wind wing-attack sky-attack', slash:'slash scratch metal-claw dragon-claw fury-cutter x-scissor night-slash aerial-ace cut', bite:'bite crunch fire-fang thunder-fang', orb:'shadow-ball energy-ball aura-sphere electro-ball mist-ball sludge-bomb moonblast', psychic:'psychic confusion future-sight psyshock', toxic:'poison-sting sludge poison-jab acid smog', web:'string-shot spider-web sticky-web', stars:'swift dazzling-gleam disarming-voice tri-attack', heal:'recover soft-boiled rest synthesis moonlight morning-sun', boost:'swords-dance agility growth meditate harden defense-curl bulk-up calm-mind focus-energy', sleep:'sing yawn sleep-powder lovely-kiss hypnosis', shield:'protect detect light-screen reflect safeguard', powder:'poison-powder stun-spore spore sand-attack', impact:'tackle quick-attack pound headbutt body-slam strength slam low-kick karate-chop brick-break cross-chop high-jump-kick double-kick mega-punch mega-kick seismic-toss horn-attack'
 };
 const moveMap=Object.create(null);for(const [kind,ids] of Object.entries(groups))for(const id of ids.split(' '))moveMap[id]=kind;
 const fallback={F:'embers',W:'jet',E:'shock',G:'leaves',I:'crystal',P:'toxic',H:'orb',S:'psychic',R:'debris',T:'quake',V:'wind',B:'slash',L:'impact',D:'orb',M:'slash',Y:'stars',K:'bite',N:'impact'};
 function kind(f){
  if(f.m===0&&!f.tactical)return 'immune';
  const k=moveMap[f.moveId];
  if(f.tactical){if(f.heal||k==='heal'||f.drain<0)return 'heal';return ['boost','sleep','shield','powder','web'].includes(k)?k:f.source===f.target?'boost':'status';}
  if(f.drain>0)return 'drain';
  return k||fallback[f.type]||'impact';
 }
 const p=(d,a='')=>'<path d="'+d+'" '+a+'/>';
 const c=(r,a='')=>'<circle r="'+r+'" '+a+'/>';
 const ellipse=(rx,ry,a='')=>'<ellipse rx="'+rx+'" ry="'+ry+'" '+a+'/>';
 const group=(x,y,content,attrs='')=>'<g transform="translate('+x+' '+y+')" '+attrs+'>'+content+'</g>';
 const n=v=>Number(v).toFixed(2);
 const flame='M0 31C-25 28-33 6-19-9C-21 5-8 8-7-3C-6-16 8-18 7-35C30-17 38 19 0 31Z';
 const leaf='M-24 12Q-15-22 26-12Q17 24-24 12Z';
 const spark='M0-24L5-6 24 0 5 5 0 24-5 5-24 0-5-6Z';
 const shard='M0-34L19-4 12 25-9 30-19-4Z';
 const arc='M-47 32Q-18-43 55-27Q9-8-47 32Z';
 const rock='M-20-12L-6-31 16-24 29-3 15 18-8 28-26 8Z';
 const droplet='M0-23Q18-4 17 8A17 17 0 1 1-17 8Q-18-4 0-23Z';
 const bolt='M-4-76L-34-8-4-8-21 34 42-31 12-31 29-76Z';
 const star='M0-32L9-13 31-11 15 4 19 29 0 16-20 29-15 4-31-11-9-13Z';
 function shape(d,fill='var(--lit115)',stroke='var(--tone115)',sw=1.8){return p(d,'fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linejoin="round"');}
 function light(r){return c(r,'fill="var(--lit115)" opacity=".15"');}
 function launch(body,i=0,y=0){return '<g class="fx-trav115" style="--stagger115:'+(i*.06)+';--lane115:'+y+'px"><g transform="translate(0 '+y+')">'+body+'</g></g>';}
 function trail(d,extra=''){return p(d,'class="fx-trail115 '+extra+'" pathLength="100" fill="none" stroke="var(--tone115)" stroke-linecap="round" stroke-linejoin="round"');}
 function rays(color='var(--lit115)',count=9){return Array.from({length:count},(_,i)=>'<g transform="rotate('+i*360/count+')">'+p('M14 0L65 0','stroke="'+color+'" stroke-width="'+(i%3===0?4:2)+'" stroke-linecap="round" class="fx-ray115"')+'</g>').join('');}
 function motes(d,amount=8){return Array.from({length:amount},(_,i)=>{const a=i*137.5*Math.PI/180,r=42+(i*17)%47;return '<g class="fx-mote115" style="--mx115:'+n(Math.cos(a)*r)+'px;--my115:'+n(Math.sin(a)*r)+'px;--stagger115:'+n((i%3)*.03)+'"><g transform="rotate('+i*47+') scale('+n(.18+(i%4)*.10)+')">'+shape(d)+'</g></g>';}).join('');}
 function ring(r=42,attrs=''){return c(r,'class="fx-ring115" fill="none" stroke="var(--lit115)" stroke-width="2.5" '+attrs);}
 function parts(k,tag){
  const energy='url(#'+tag+'ink)', glow='url(#'+tag+'glow)';
  const orb=(size=25)=>c(size+11,'fill="'+glow+'"')+c(size,'fill="'+energy+'" stroke="var(--lit115)" stroke-width="2"')+c(size*.45,'fill="var(--lit115)" opacity=".88"')+p('M-19-4Q1-27 20-3Q-2 17-19-4','fill="none" stroke="#fff5df" stroke-opacity=".7" stroke-width="2"');
  let travel='',hit='',origin='';
  switch(k){
  case 'embers':
   travel=Array.from({length:3},(_,i)=>launch('<g transform="rotate(90) scale('+(0.5+i*.12)+')">'+shape(flame,energy)+shape(flame,'#fff3ab','none',0).replace('<path','<path transform="scale(.48)"')+'</g>',i,(i-1)*13)).join('');
   hit=shape(flame,energy)+motes(flame)+rays('var(--tone115)',6);break;
  case 'inferno':
  case 'jet':
  case 'cannon':
  case 'beam': {
   const wide=k==='cannon'?44:k==='inferno'?36:k==='beam'?23:15;
   travel='<g class="fx-beam115"><path class="fx-beam-shape115" fill="'+energy+'" opacity=".9"/><path class="fx-beam-spine115" fill="none" stroke="var(--lit115)" stroke-width="'+Math.round(wide*.32)+'" stroke-linecap="round"/><path class="fx-beam-ripple115" fill="none" stroke="var(--lit115)" stroke-width="2" stroke-dasharray="5 12"/></g>';
   hit=(k==='inferno'?shape(flame,energy)+motes(flame):k==='beam'?ring(35)+shape(spark,energy)+motes(shard):ellipse(37,25,'fill="'+energy+'" transform="rotate(-20)"')+motes(droplet,12))+rays();origin=orb(wide*.6);break;}
  case 'firewheel':
   travel=launch('<g class="fx-spin115"><circle r="28" fill="none" stroke="var(--tone115)" stroke-width="11"/><circle r="24" fill="none" stroke="var(--lit115)" stroke-width="4"/>'+Array.from({length:7},(_,i)=>'<g transform="rotate('+i*360/7+') translate(0 -30) scale(.55)">'+shape(flame,energy)+'</g>').join('')+'</g>');
   hit=ring(45)+motes(flame,12)+shape(flame,energy);break;
  case 'firestar':
   travel=launch(orb(26));hit=shape('M0-76L18-28 65-52 42-6 77 20 27 26 34 71 0 42-40 72-30 24-78 17-42-8-61-56-17-29Z',energy)+shape(star,'#fff5b9','none',0)+motes(flame,12);break;
  case 'bubbles':
   travel=[-20,10,-9,27,0].map((y,i)=>launch(c(11+i%3*4,'fill="var(--tone115)" fill-opacity=".28" stroke="var(--lit115)" stroke-width="2"')+group(-4,-4,c(3,'fill="#fff" opacity=".85"')),i,y)).join('');hit=motes(droplet,12)+ring();break;
  case 'flood':
   travel=launch('<g transform="scale(1.15)">'+shape('M-53 30Q-48-11-18-27Q13-46 36-22Q15-23 13-4Q18 12 56 21L55 36H-53Z',energy)+p('M-45 18Q-27-35 16-30Q43-31 36-21Q17-23 13-4Q24 8 50 20','fill="none" stroke="var(--lit115)" stroke-width="7" stroke-linecap="round"')+'</g>');
   hit=shape('M-63 19Q-25-45 1-7Q25-53 63 17L49 34H-49Z',energy)+motes(droplet,12);break;
  case 'vine':
   travel='<g class="fx-beam115"><path class="fx-vine115" fill="none" stroke="var(--tone115)" stroke-width="9" stroke-linecap="round"/><path class="fx-vine115" fill="none" stroke="var(--lit115)" stroke-width="2" stroke-linecap="round"/></g>';hit=shape(arc,energy)+motes(leaf,8);break;
  case 'leaves':travel=[-17,8,-3].map((y,i)=>launch('<g transform="rotate('+(i*20-18)+')">'+shape(leaf,energy)+p('M-24 12L17-8','stroke="var(--lit115)" stroke-width="1.5"')+'</g>',i,y)).join('');hit=motes(leaf,13)+shape(arc,energy);break;
  case 'drain':travel=launch(orb(15));hit=ring(38)+motes(leaf);origin='<g class="fx-aura115">'+ring(34)+motes(spark,6)+'</g>';break;
  case 'shock':travel='<path class="fx-zig115 fx-trail115" pathLength="100" fill="none" stroke="var(--tone115)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path class="fx-zig115 fx-trail115" pathLength="100" fill="none" stroke="var(--lit115)" stroke-width="3" stroke-linecap="round"/>';hit=shape(bolt,energy)+rays()+motes(spark);break;
  case 'thunder':hit='<g class="fx-fall115">'+shape(bolt,energy)+p('M-16-75L-28-12-4-12-21 34','fill="none" stroke="#fffbd1" stroke-width="4"')+'</g>'+rays()+motes(spark,12);break;
  case 'snow':travel=[-22,10,32].map((y,i)=>launch(shape(shard,energy),i,y)).join('');hit=motes(shard,15)+ring(46)+shape('M0-51V51M-44-26L44 26M-44 26L44-26','none','var(--lit115)',5);break;
  case 'crystal':travel=launch(shape(shard,energy));hit=group(-26,9,shape(shard,energy),'')+group(26,9,shape(shard,energy))+shape(shard,energy)+motes(shard,9);break;
  case 'quake':hit='<g transform="translate(0 28)">'+ellipse(57,14,'class="fx-ring115" fill="none" stroke="var(--tone115)" stroke-width="6"')+p('M-68-3L-34 8-15-10 2 13 27-8 63 6M-15-10L-37-30M2 13L-8 34M27-8L44-32','fill="none" stroke="var(--lit115)" stroke-width="4" stroke-linejoin="round"')+'</g>'+motes(rock,10);break;
  case 'debris':travel=[-23,14,-4].map((y,i)=>launch('<g transform="scale('+(0.65+i*.12)+')">'+shape(rock,energy)+p('M-20-12L16-24 7 3-26 8','fill="none" stroke="var(--lit115)" stroke-width="1.5"')+'</g>',i,y)).join('');hit=motes(rock,11)+shape(rock,energy);break;
  case 'wind':travel=launch('<g class="fx-spin115">'+shape(arc,energy)+p('M-41 9Q-24-45 28-40M-33 32Q-4 11 45 17','fill="none" stroke="var(--lit115)" stroke-width="4" stroke-linecap="round"')+'</g>');hit=ring(40)+shape(arc,energy)+motes(leaf);break;
  case 'slash':hit=Array.from({length:2},(_,i)=>'<g transform="rotate('+(-18+i*54)+') translate(0 '+(i*10-5)+')">'+shape(arc,energy)+p('M-40 25Q-16-29 43-26','fill="none" stroke="var(--lit115)" stroke-width="3"')+'</g>').join('')+rays('var(--lit115)',6);break;
  case 'bite':hit=shape('M-46-33Q0-55 46-33L34-19 24-30 12-12 1-27-11-12-23-30-34-19Z',energy)+shape('M-46 33Q0 55 46 33L34 19 24 30 12 12 1 27-11 12-23 30-34 19Z',energy)+rays();break;
  case 'orb':travel=launch(orb(28));hit=orb(38)+motes(spark,12)+ring(35);origin=orb(16);break;
  case 'psychic':travel=launch(orb(20));hit='<g class="fx-spin115">'+ellipse(52,28,'fill="none" stroke="var(--lit115)" stroke-width="3" transform="rotate(35)"')+ellipse(52,28,'fill="none" stroke="var(--tone115)" stroke-width="4" transform="rotate(-35)"')+shape(spark,energy)+'</g>'+ring(47)+motes(spark);break;
  case 'toxic':travel=[0,-16,14].map((y,i)=>launch(orb(11+i*3),i,y)).join('');hit=shape('M-47 5Q-68-17-29-29Q-8-56 17-29Q45-43 55-6Q69 25 31 29Q-6 53-28 28Q-66 35-47 5Z',energy)+motes(droplet,11);break;
  case 'web':travel=launch(orb(10));hit=ring(43)+p('M0-46V46M-46 0H46M-32-32L32 32M32-32L-32 32M0-26L18-18 26 0 18 18 0 26-18 18-26 0-18-18Z','stroke="var(--lit115)" stroke-width="2.5" fill="none"');break;
  case 'stars':travel=[0,-18,19].map((y,i)=>launch(shape(star,energy),i,y)).join('');hit=shape(star,energy)+motes(spark,13);break;
  case 'heal':hit=ring(39)+shape('M-9-31H9V-9H31V9H9V31H-9V9H-31V-9H-9Z','#d7ffb0','#5be6ae',2)+motes(spark,12);break;
  case 'boost':hit=ring(40)+shape('M-32 11L0-23 32 11H13V32H-13V11Z',energy)+motes(spark,10);break;
  case 'shield':hit=shape('M0-49L42-32V3Q40 32 0 50Q-40 32-42 3V-32Z','var(--tone115)','var(--lit115)',3)+ring(49);break;
  case 'sleep':case 'powder':case 'status':travel=k==='powder'?launch(orb(13)):'';hit=ring(44)+motes(k==='sleep'?star:spark,12)+(k==='sleep'?'<text x="-20" y="-8" fill="var(--lit115)" font-size="28" font-family="sans-serif" font-weight="bold">Zz</text>':shape(spark,energy));break;
  case 'immune':hit=ring(42,'stroke-dasharray="4 8"')+p('M-23-23L23 23M23-23L-23 23','stroke="#d0e3f3" stroke-width="4" stroke-linecap="round"');break;
  default:hit=shape(spark,energy)+rays()+motes(spark,9);origin=light(30);
  }
  return {travel,hit,origin};
 }
 function art(f,palette=palette115,esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))){
  const k=kind(f),tag='lacfx115-'+Number(f.seq||0),colors=palette[f.type]||palette.N;
  let lit=colors[0],tone=colors[1];if(k==='heal'){lit='#e5ffba';tone='#58e3a8'}if(k==='immune'){lit='#e4effc';tone='#7798b9'}
  const speed=Math.max(1,Math.min(3,Number(f.speed)||1)),duration=Math.round(510/speed);
  const a=f.source==='enemy'?730:270,b=f.target==='enemy'?730:270;
  const data=parts(k,tag),strength=k==='immune'?'immune':f.tactical?'status':f.critical?'critical':f.m>1?'super':f.m>0&&f.m<1?'resist':'regular';
  const label=k==='immune'?'IMUNE':f.critical?'CRÍTICO':f.tactical?(k==='heal'?'RECUPERAÇÃO':'TÁTICO'):f.m>1?'SUPER EFICAZ':f.m>0&&f.m<1?'POUCO EFICAZ':'';
  return '<div class="combat-art67 fx115 '+strength+'" data-kind115="'+k+'" data-fx45="cine67-'+f.seq+'" aria-hidden="true" style="--lit115:'+lit+';--tone115:'+tone+';--energy-light67:'+lit+';--energy67:'+tone+';--time67:'+duration+'ms;--time115:'+duration+'ms;--dist115:'+Math.abs(b-a)+'px"><svg class="battle-svg67" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" preserveAspectRatio="none"><defs><radialGradient id="'+tag+'glow"><stop stop-color="'+lit+'" stop-opacity=".7"/><stop offset=".5" stop-color="'+tone+'" stop-opacity=".3"/><stop offset="1" stop-color="'+tone+'" stop-opacity="0"/></radialGradient><linearGradient id="'+tag+'ink" x1="0" x2=".7" y1="1" y2="0"><stop stop-color="'+tone+'"/><stop offset=".67" stop-color="'+lit+'"/><stop offset="1" stop-color="#fff9df"/></linearGradient></defs><g class="fx-source115" transform="translate('+a+' 415)"><g class="fx-origin115">'+data.origin+'</g></g><g class="fx-direction115" transform="translate('+a+' 415) rotate('+(a>b?180:0)+')">'+data.travel+'</g><g class="fx-target115" transform="translate('+b+' 415)"><g class="fx-hit115">'+c(66,'fill="url(#'+tag+'glow)" opacity=".65"')+data.hit+'</g></g></svg><div class="battle-move67"><span class="move-type67"><img src="assets/ui/icons65/type-'+f.type+'.webp" alt=""></span><strong>'+esc(f.typeName)+'</strong>'+(label?'<span class="move-result67">'+label+'</span>':'')+'</div></div>';
 }
 function position(overlay,svg,a,b){
  let dx=b.x-a.x,dy=b.y-a.y,len=Math.max(1,Math.hypot(dx,dy)),angle=Math.atan2(dy,dx)*180/Math.PI;
  overlay.style.setProperty('--dist115',len+'px');
  const sc=Math.max(.66,Math.min(1.35,Math.max(b.w,b.h)/115));
  svg.querySelector('.fx-source115')?.setAttribute('transform','translate('+a.x+' '+a.y+') scale('+sc+')');
  svg.querySelector('.fx-target115')?.setAttribute('transform','translate('+b.x+' '+b.y+') scale('+sc+')');
  svg.querySelector('.fx-direction115')?.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+angle+')');
  const wid=overlay.dataset.kind115==='cannon'?45:overlay.dataset.kind115==='inferno'?36:overlay.dataset.kind115==='beam'?24:17;
  svg.querySelector('.fx-beam-shape115')?.setAttribute('d','M0 -3 Q'+len*.55+' -'+wid*.6+' '+len+' -'+wid+' Q'+(len+wid)+' 0 '+len+' '+wid+' Q'+len*.55+' '+wid*.6+' 0 3Z');
  for(const p of svg.querySelectorAll('.fx-beam-spine115,.fx-beam-ripple115'))p.setAttribute('d','M0 0H'+len);
  for(const p of svg.querySelectorAll('.fx-vine115'))p.setAttribute('d','M0 0 Q'+len*.25+' -32 '+len*.5+' 0 T'+len+' 0');
  for(const p of svg.querySelectorAll('.fx-zig115')){let d='M0 0';for(let i=1;i<=8;i++)d+='L'+n(len*i/8)+' '+(i===8?0:(i%2?14:-14));p.setAttribute('d',d);}
 }
 return Object.freeze({kind,art,position,palette:palette115,moveMap:Object.freeze(moveMap),fallback:Object.freeze(fallback)});
})();
