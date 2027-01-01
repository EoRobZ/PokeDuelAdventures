'use strict';
// Distinct scoped sources; the DEV317 Ralts proof/namespace remains immutable.
const HOENN_RARE_ROUTES322=Object.freeze({
 'hoenn:granite-cove':Object.freeze({badge:1,rare:[302,303],fallback:[296,304],levels:[20,28],title:'Rastros da caverna'}),
 'hoenn:safari-border':Object.freeze({badge:5,rare:[359],fallback:[335,336],levels:[60,69],title:'Sinais da fronteira'}),
 'hoenn:mount-pyre':Object.freeze({badge:6,rare:[358],fallback:[353,355],levels:[67,77],title:'Ecos do monte'})
});
const HOENN_RARE_IDS322=Object.freeze([302,303,358,359]);
let hoennRareTxn322=null;
function hoennRareFlag322(){return window.PokemonLacosRare322===true;}
function hoennRareGate322(s,route){const r=HOENN_RARE_ROUTES322[route];return !!(hoennRareFlag322()&&r&&s?.activeRegion188==='hoenn'&&hoennExtended265(s)&&hoennInt255(s.campaign?.badges,r.badge,8)&&hoennVisitedRoutes286(s).includes(route));}
function hoennRareDraw322(owner,seq,route){const r=HOENN_RARE_ROUTES322[route];if(!r)return null;const seed=hoennRareHash317(owner+'|'+route+'|322-v1|'+seq),n=hoennRareHash317(seed+'species')%8===0?r.rare[hoennRareHash317(seed+'rare')%r.rare.length]:r.fallback[hoennRareHash317(seed+'fallback')%r.fallback.length],lv=r.levels[0]+hoennRareHash317(seed+'level')%(r.levels[1]-r.levels[0]+1),shiny=hoennRareHash317(seed+'shiny')%128===0;return {seed,n,lv,shiny};}
function hoennRareToken322(owner,seq,at,route){const d=hoennRareDraw322(owner,seq,route);if(!d)return null;return {version:1,owner,region:'hoenn',sourceKey:'rare-322:'+route,route,method:'rare-search-322',seq,seed:d.seed,n:d.n,lv:d.lv,shiny:d.shiny,enemyUid:'r322'+hoennRareHash317(owner).toString(36)+seq.toString(36)+d.seed.toString(36),openedAt:at};}
function hoennRareTokenValid322(t,s,maxSeq){return !!(t&&hoennRareGate322(s,t.route)&&hoennInt255(t.seq,1,maxSeq)&&hoennInt255(t.openedAt,1,Number.MAX_SAFE_INTEGER)&&hoennRareEq317(t,hoennRareToken322(s.profile?.id,t.seq,t.openedAt,t.route)));}
function hoennRareBattle322(b,s){const l=s?.hoenn260?.rare322,t=l?.active;return !!(hoennRareFlag322()&&t&&hoennRareTokenValid322(t,s,l.seq)&&t.seq===l.seq&&hoennRareEq317(b?.hoennRare322,t)&&b?.kind==='wild'&&b?.region188==='hoenn'&&b.hoennRevisit286===true&&b.hoennSource260?.method==='rare-search-322'&&b.hoennSource260?.route===t.route&&s.route===t.route&&b.enemy?.uid===t.enemyUid&&b.enemy.n===t.n&&b.enemy.lv===t.lv&&b.enemy.shiny===t.shiny);}
function hoennRareSpecies322(n,s){return HOENN_RARE_IDS322.includes(n)&&Object.entries(HOENN_RARE_ROUTES322).some(([route,r])=>r.rare.includes(n)&&hoennRareGate322(s,route));}
function hoennRareOwned322(n,s){const l=s?.hoenn260?.rare322;return !!(hoennRareSpecies322(n,s)&&Array.isArray(l?.receipts)&&(l.receipts.some(q=>q.token?.n===n)||l.active?.n===n&&hoennRareTxn322?.state===s&&hoennRareTxn322.token?.seq===l.active.seq));}
function hoennRareCaptureProof322(q,s){const t=q?.token;if(!t||!HOENN_RARE_IDS322.includes(t.n)||!hoennRareTokenValid322(t,s,s.hoenn260.rare322.seq)||q.version!==1||q.owner!==s.profile.id||!hoennUid255(q.uid)||q.uid===t.enemyUid||!['ball','great','ultra'].includes(q.ball)||!hoennInt255(q.at,t.openedAt,Number.MAX_SAFE_INTEGER)||!hoennInt255(q.stockBefore,1,1e9)||q.stockAfter!==q.stockBefore-1||!hoennInt255(q.originAt,t.openedAt,q.at)||q.shiny!==t.shiny||q.lv!==t.lv)return false;
 const h=s.captureHistory24||[],matches=h.filter(x=>x?.uid===q.uid);if(matches.length>1)return false;if(matches.length===1){const r=matches[0];if(r.n!==t.n||r.ball!==q.ball||r.at!==q.at||r.shiny!==q.shiny||r.lv!==q.lv)return false;}else if(h.length<200||!h.every(x=>Number.isFinite(x.at)&&x.at>=q.at))return false;return true;}
function hoennRareShape322(s){try{
 const l=s?.hoenn260?.rare322,owned=[...(s?.team||[]),...(s?.box||[])],isRare=n=>HOENN_RARE_IDS322.includes(n),seen=s?.seen||[],caught=s?.caught||[],shinyCaught=s?.shinyCaught||[],shinySeen=s?.shinySeen24||[];
 if(!l)return !owned.some(p=>isRare(p.n))&&![...caught,...shinyCaught,...shinySeen].some(isRare)&&!seen.some(n=>n===303||n===358)&&!s?.battle?.hoennRare322;
 if(l.version!==1||l.owner!==s.profile?.id||!hoennInt255(l.seq,1,100000000)||!Array.isArray(l.receipts)||l.receipts.length>10000||!Array.isArray(l.seen)||l.seen.length>8)return false;
 const projection=typeof HOENN_LEAGUE_PROJECTION303!=='undefined'&&HOENN_LEAGUE_PROJECTION303.has(s),uids=new Set(),seqs=new Set();let prevSeq=0,prevAt=0;
 for(const q of l.receipts){if(!hoennRareCaptureProof322(q,s)||q.token.seq<=prevSeq||q.at<prevAt||uids.has(q.uid)||seqs.has(q.token.seq)||!caught.includes(q.token.n)||!seen.includes(q.token.n))return false;prevSeq=q.token.seq;prevAt=q.at;uids.add(q.uid);seqs.add(q.token.seq);}
 const seenKinds=new Set();for(const t of l.seen){const k=t.n+':'+t.shiny;if(!isRare(t.n)||!hoennRareTokenValid322(t,s,l.seq)||seenKinds.has(k)||!seen.includes(t.n))return false;seenKinds.add(k);}
 const recorded=t=>!isRare(t.n)||l.seen.some(x=>x.n===t.n&&x.shiny===t.shiny&&x.seq<=t.seq&&x.openedAt<=t.openedAt);
 if(l.receipts.some(q=>!recorded(q.token))||l.active&&!recorded(l.active)||l.last&&!recorded(l.last.token)||l.last&&prevAt>l.last.at&&!(hoennRareTxn322?.state===s&&l.active)||l.active&&prevAt>l.active.openedAt&&hoennRareTxn322?.state!==s)return false;
 for(const n of [303,358])if(seen.includes(n)!==l.seen.some(t=>t.n===n))return false;
 for(const n of HOENN_RARE_IDS322)if(shinySeen.includes(n)!==l.seen.some(t=>t.n===n&&t.shiny))return false;
 if(l.active){if(!hoennRareTokenValid322(l.active,s,l.seq)||l.active.seq!==l.seq||!projection&&l.active.openedAt<(s.hoenn260.revisit286?.openedAt||Number.MAX_SAFE_INTEGER)||l.last&&(l.last.token.seq>=l.active.seq||l.last.at>l.active.openedAt)||seqs.has(l.active.seq)&&hoennRareTxn322?.state!==s||!projection&&!hoennRareBattle322(s.battle,s))return false;}else if(!projection&&s.battle?.hoennRare322)return false;
 if(l.last){const x=l.last;if(!hoennRareTokenValid322(x.token,s,l.seq)||!['capture','win','loss','flee'].includes(x.outcome)||!hoennInt255(x.at,x.token.openedAt,Number.MAX_SAFE_INTEGER)||x.token.seq!==(l.active?l.seq-1:l.seq)||isRare(x.token.n)&&x.outcome==='capture'&&!l.receipts.some(q=>q.token.seq===x.token.seq))return false;}else if(l.seq!==1||!l.active)return false;
 for(const p of owned.filter(x=>isRare(x.n))){const q=l.receipts.find(r=>r.uid===p.uid);if(!q){if(hoennRareTxn322?.state===s&&l.active?.n===p.n&&p.originRegion187==='hoenn'&&p.origin108?.method==='capture'&&p.origin108?.trainerId===s.profile.id)continue;return false;}if(p.n!==q.token.n||p.originRegion187!=='hoenn'||p.origin108?.version!==1||p.origin108.trainerId!==q.owner||p.origin108.method!=='capture'||p.origin108.verified!==true||p.origin108.recordedAt!==q.originAt||p.captureBall153?.n!==q.token.n||p.captureBall153.at!==q.at||p.captureBall153.ball!==q.ball||p.captureBall153.shiny!==q.shiny||p.shiny!==q.shiny||p.lv<q.lv||p.hoennRareOrigin322?.seq!==q.token.seq||p.hoennRareOrigin322?.enemyUid!==q.token.enemyUid)return false;}
 for(const n of caught.filter(isRare))if(!l.receipts.some(q=>q.token.n===n)&&!(hoennRareTxn322?.state===s&&l.active?.n===n))return false;
 for(const n of shinyCaught.filter(isRare))if(!l.receipts.some(q=>q.shiny&&q.token.n===n))return false;
 return true;
}catch(_){return false;}}
