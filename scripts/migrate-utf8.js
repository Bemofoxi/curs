import 'dotenv/config';
import pg from 'pg';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const original=new URL(process.env.DATABASE_URL);
const originalName=original.pathname.slice(1);
const targetName=originalName+'_utf8';
if(!/^[a-zA-Z0-9_]+$/.test(targetName))throw new Error('Используйте имя базы из букв, цифр и подчёркиваний.');
const old=new PrismaClient({adapter:new PrismaPg({connectionString:original.toString()})});
const maintenanceUrl=new URL(original);maintenanceUrl.pathname='/postgres';maintenanceUrl.search='';
const control=new pg.Client({connectionString:maintenanceUrl.toString()});
let target;
try {
  const encoding=await old.$queryRaw`SHOW server_encoding`;
  if(encoding[0].server_encoding==='UTF8'){console.log('База уже UTF-8.');process.exitCode=0;}
  else {
    const [users,categories,articles,comments]=await old.$transaction([old.user.findMany(),old.category.findMany(),old.article.findMany(),old.comment.findMany()]);
    mkdirSync('.local/backups',{recursive:true});
    writeFileSync(`.local/backups/database-before-utf8-${Date.now()}.json`,JSON.stringify({users,categories,articles,comments},null,2));
    await control.connect();
    const exists=await control.query('SELECT 1 FROM pg_database WHERE datname=$1',[targetName]);
    if(exists.rowCount)throw new Error('Целевая БД уже существует: '+targetName+'. Она не изменена.');
    await control.query(`CREATE DATABASE "${targetName}" WITH TEMPLATE template0 ENCODING 'UTF8' LC_COLLATE 'C' LC_CTYPE 'C'`);
    const targetUrl=new URL(original);targetUrl.pathname='/'+targetName;
    const migration=spawnSync(process.execPath,['node_modules/prisma/build/index.js','migrate','deploy'],{env:{...process.env,DATABASE_URL:targetUrl.toString()},encoding:'utf8',windowsHide:true});
    if(migration.status!==0)throw new Error(migration.stderr);
    target=new PrismaClient({adapter:new PrismaPg({connectionString:targetUrl.toString()})});
    await target.$transaction(async tx=>{
      if(users.length)await tx.user.createMany({data:users});
      if(categories.length)await tx.category.createMany({data:categories});
      if(articles.length)await tx.article.createMany({data:articles});
      if(comments.length)await tx.comment.createMany({data:comments});
      for(const table of ['User','Category','Article','Comment'])await tx.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('"${table}"','id'), COALESCE((SELECT MAX(id) FROM "${table}"),1), EXISTS(SELECT 1 FROM "${table}"))`);
    },{timeout:60000});
    const sample=await target.$queryRaw`SELECT 'Нико · ワンショット → ☀'::text AS sample`;
    if(sample[0].sample!=='Нико · ワンショット → ☀')throw new Error('UTF-8 verification failed.');
    const counts=await Promise.all([target.user.count(),target.category.count(),target.article.count(),target.comment.count()]);
    if(counts.join(',')!==[users.length,categories.length,articles.length,comments.length].join(','))throw new Error('Не совпало количество записей.');
    const env=readFileSync('.env','utf8').replace(/^DATABASE_URL=.*$/m,'DATABASE_URL='+targetUrl.toString());
    writeFileSync('.env',env);
    console.log(`UTF-8: скопированы ${users.length} пользователей, ${articles.length} статей, ${comments.length} комментариев. Исходная БД ${originalName} сохранена; новая ${targetName}.`);
  }
} finally {await old.$disconnect();if(target)await target.$disconnect();await control.end();}
