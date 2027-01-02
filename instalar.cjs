'use strict';
const fs=require('node:fs'),path=require('node:path'),readline=require('node:readline');
const defaultRoot='D:\\JOGOS\\RPGZIN\\MU Survivor\\MU_Vael_Teste_Babylon_Offline\\OpenMU-Babylon';
const modules=[['gatefix',[]]];
function safe(root,rel){if(path.isAbsolute(rel)||rel.split(/[\\/]/).includes('..'))throw Error('Caminho invalido.');const dst=path.resolve(root,rel);if(!dst.startsWith(root+path.sep))throw Error('Caminho fora do jogo.');return dst;}
function install(input){
 const root=path.resolve(input.trim().replace(/^"|"$/g,'')||defaultRoot);
 if(JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8')).name!=='OpenMuJSClient')throw Error('Selecione a pasta OpenMU-Babylon correta.');
 const files=new Map();
 const get=rel=>{if(!files.has(rel)){const dst=safe(root,rel),old=fs.existsSync(dst)?fs.readFileSync(dst):null;files.set(rel,{rel,dst,old,next:old});}return files.get(rel);};
 const read=rel=>{const f=get(rel);if(!f.next)throw Error('Arquivo ausente: '+rel+'. Nada alterado.');return f.next.toString('utf8').replace(/\r\n/g,'\n');};
 const set=(rel,s)=>{const f=get(rel);f.next=Buffer.from(f.old?.toString('utf8').includes('\r\n')?s.replace(/\n/g,'\r\n'):s);};
 const addFile=(source,rel)=>{const p=safe(__dirname,source);if(!fs.existsSync(p)||!fs.lstatSync(p).isFile())throw Error('Pacote incompleto: '+source+'. Extraia o ZIP em uma pasta nova. Nada alterado.');const f=get(rel),next=fs.readFileSync(p);if(f.next&&!f.next.equals(next)&&f.next.toString('utf8').replace(/\r\n/g,'\n')!==next.toString('utf8').replace(/\r\n/g,'\n'))throw Error('Arquivo diferente com mesmo nome: '+rel+'. Nada alterado.');if(!f.next)f.next=next;};
 const runtime=read('src/modules/vael/runtime.ts');
 if(!['VAEL_SURVIVOR_ARENA_296','VAEL_MAP_TRAVEL_296','VAEL_PERFORMANCE_296'].every(marker=>runtime.includes(marker)))throw Error('Instale primeiro o MU Vael 2.9.6. Nada alterado.');
 // All changes staged in memory. No wildcard copying and no assets.
 for(const [name,onlyFiles] of modules){
  for(const rel of onlyFiles)addFile('modules/'+name+'/files/'+rel,rel);
  const patch=require(path.join(__dirname,'modules',name,'patch.cjs'));
  for(const rel of patch.ops)set(rel,patch.patch(rel,read(rel)));
 }
 const changes=[...files.values()].filter(f=>f.next&&(!f.old||!f.old.equals(f.next))).sort((a,b)=>Number(!!a.old)-Number(!!b.old));
 if(!changes.length){console.log('2.9.6a ja instalada.');return;}
 const backup=path.join(root,'MU_Vael_2.9.6a_Backup_'+Date.now()),done=[];
 for(const f of changes)if(f.old){const p=safe(backup,f.rel);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,f.old,{flag:'wx'});}
 try{for(const f of changes){fs.mkdirSync(path.dirname(f.dst),{recursive:true});done.push(f);fs.writeFileSync(f.dst,f.next);if(!fs.readFileSync(f.dst).equals(f.next))throw Error('Erro de gravacao: '+f.rel);}}
 catch(e){for(const f of done.reverse()){if(f.old)fs.writeFileSync(f.dst,f.old);else if(fs.existsSync(f.dst))fs.rmSync(f.dst);}throw Error('Instalacao interrompida: '+e.message+'; arquivos restaurados.');}
 console.log('MU Vael 2.9.6a instalado. '+changes.length+' arquivos atualizados.\nBackup: '+backup+'\nSaves, launcher e endereco preservados.');
}
function run(s){try{install(s)}catch(e){console.error(e.message);process.exitCode=1}}
if(require.main===module){if(process.argv[2])run(process.argv[2]);else{const q=readline.createInterface({input:process.stdin,output:process.stdout});q.question('Pasta OpenMU-Babylon (Enter usa a conhecida): ',s=>{q.close();run(s)})}}
module.exports={install};
