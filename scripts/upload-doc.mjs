// 운영자 전용 단독 HTML 문서를 비공개 저장소(Vercel Blob press-private/docs/<이름>.html)에 올린다. 사용: node scripts/upload-doc.mjs <이름(영소문자·숫자·-)> <파일.html>
// 보는 곳: /api/press-private?f=docs/<이름>.html (운영자 로그인 필요)
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [name, file] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(name ?? '') || !file) { console.error('사용법: node scripts/upload-doc.mjs <이름> <파일.html>'); process.exit(1); }
if (!process.env.BLOB_READ_WRITE_TOKEN) { for (const f of ['.env.production.local', '.env.local']) { if (process.env.BLOB_READ_WRITE_TOKEN) break; try { process.loadEnvFile(join(ROOT, f)); } catch { /* 없으면 아래에서 안내 */ } } }
if (!process.env.BLOB_READ_WRITE_TOKEN) { console.error('BLOB_READ_WRITE_TOKEN 이 없어요. linux-edu 에서 vercel env pull 로 받아 두세요.'); process.exit(1); }
const { put } = await import('@vercel/blob');
await put(`press-private/docs/${name}.html`, readFileSync(file), { access: 'private', allowOverwrite: true, contentType: 'text/html' });
console.log(`올림: press-private/docs/${name}.html`);
