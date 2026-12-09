import { createHash } from 'node:crypto';
const fields=['slug','title','subtitle','excerpt','content','image','region','spoiler','sourceUrl'];
export function legacyHash(article) {
  return createHash('sha256').update(JSON.stringify(Object.fromEntries(fields.map(k=>[k,article[k]??null])))).digest('hex');
}
export function contentHash(article) {
  const keys=[...fields,'sources','aliases','tags'];
  return createHash('sha256').update(JSON.stringify(Object.fromEntries(keys.map(k=>[k,article[k]??null])))).digest('hex');
}
export function canRefreshSeed(existing,baseline={}) {
  return Boolean((existing.seedHash && contentHash(existing)===existing.seedHash) || (!existing.seedHash && baseline[existing.slug]===legacyHash(existing)));
}
