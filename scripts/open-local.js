import { spawn } from 'node:child_process';
import { mkdirSync,openSync,closeSync,writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const {setup}=await import('./setup.js');setup();
dotenv.config({quiet:true});
const port=Number(process.env.PORT || 3000);
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Некорректный PORT.');
const address=`http://127.0.0.1:${port}`;
async function probe(){
  try{const r=await fetch(address+'/api/health',{signal:AbortSignal.timeout(1000)});const data=await r.json();return r.ok&&data.application==='oneshot-wiki';}
  catch{return false;}
}
if(!await probe()){
  mkdirSync('.local',{recursive:true});
  const out=openSync('.local/server.log','a'),error=openSync('.local/server-error.log','a');
  const child=spawn(process.execPath,['scripts/start-local.js'],{cwd:process.cwd(),detached:true,windowsHide:true,stdio:['ignore',out,error]});
  child.unref();closeSync(out);closeSync(error);
  const deadline=Date.now()+60000;
  while(!await probe()){
    if(Date.now()>deadline)throw new Error('Не удалось запустить сервер. Подробности: .local/server-error.log');
    await new Promise(r=>setTimeout(r,350));
  }
}
writeFileSync('.local/wiki-url.txt',address);
console.log('Вики готова: '+address);
