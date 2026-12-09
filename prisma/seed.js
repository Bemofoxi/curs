import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { db } from '../src/config/db.js';
import { categories, articles } from './content.js';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { contentHash, canRefreshSeed } from './seed-sync.js';

try {
  const email = process.env.ADMIN_EMAIL || 'keeper@oneshot.local';
  let admin = await db.user.findUnique({ where: { email } });
  if (!admin) {
    if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 10 || process.env.ADMIN_PASSWORD.startsWith('REPLACE')) throw new Error('Задайте ADMIN_PASSWORD (не менее 10 символов) в .env.');
    admin = await db.user.create({ data: { email, name: process.env.ADMIN_NAME || 'Хранитель', role: 'admin', passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12) } });
  }
  const baseline=JSON.parse(readFileSync(new URL('./seed-baseline.json',import.meta.url),'utf8'));
  const before=await db.article.findMany();
  mkdirSync('.local/backups',{recursive:true});
  writeFileSync(`.local/backups/articles-${Date.now()}.json`,JSON.stringify(before,null,2));
  for (const category of categories) await db.category.upsert({ where: { slug: category.slug }, update: {description:category.description}, create: category });
  const saved = await db.category.findMany();
  let added=0,updated=0;
  const preserved=[];
  for (const { category, ...data } of articles) {
    const existing=before.find(a=>a.slug===data.slug);
    const value={...data,seedHash:contentHash(data),categoryId:saved.find(c=>c.slug===category).id};
    if(!existing) { await db.article.create({data:{...value,authorId:admin.id}}); added++; }
    else if(canRefreshSeed(existing,baseline)) {
      if(existing.seedHash!==value.seedHash){await db.article.update({where:{id:existing.id},data:value});updated++;}
    } else preserved.push(data.slug);
  }
  writeFileSync('.local/seed-report.json',JSON.stringify({catalogue:articles.length,added,updated,preserved},null,2));
  console.log(`Справочник: ${articles.length} статей, ${categories.length} разделов. Добавлено: ${added}; обновлено: ${updated}; пользовательских правок сохранено: ${preserved.length}.`);
} finally { await db.$disconnect(); }
