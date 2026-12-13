import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { PrismaClient } from '@prisma/client';

async function main() {
const envFile = resolve(process.cwd(), '.env');
if (existsSync(envFile)) for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
  const match = line.match(/^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
  if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
}
const results: { name: string; ok: boolean; detail: string }[] = [];
function check(name: string, ok: boolean, detail: string) { results.push({ name, ok, detail }); }
function cli(name: string, args: string[] = ['--version']) { try { return execFileSync(name, args, { stdio: ['ignore', 'pipe', 'ignore'], encoding: 'utf8', timeout: 8000 }).trim().split(/\r?\n/)[0]; } catch { return null; } }

const nodeMajor = Number(process.versions.node.split('.')[0]);
check('Node.js 22+', nodeMajor >= 22, `found ${process.versions.node}`);
for (const [name, args] of [['git', ['--version']], ['gh', ['--version']], ['vercel', ['--version']], ['eas', ['--version']]] as const) check(`${name} CLI`, !!cli(name, [...args]), cli(name, [...args]) || 'not installed or not on PATH');
const required = ['DATABASE_URL','NEXTAUTH_SECRET','NEXTAUTH_URL','NEXT_PUBLIC_SITE_URL','CRON_SECRET','MOBILE_JWT_ACCESS_SECRET','MOBILE_JWT_REFRESH_SECRET'];
const sales = ['RAZORPAY_KEY_ID','RAZORPAY_KEY_SECRET','RAZORPAY_WEBHOOK_SECRET','SMTP_HOST','SMTP_PORT','SMTP_USER','SMTP_PASSWORD','SMTP_FROM','UPSTASH_REDIS_REST_URL','UPSTASH_REDIS_REST_TOKEN'];
const optional = ['SHIPROCKET_EMAIL','SHIPROCKET_PASSWORD','BLOB_READ_WRITE_TOKEN','SENTRY_DSN','NEXT_PUBLIC_SENTRY_DSN','SENTRY_AUTH_TOKEN','SENTRY_ORG','SENTRY_PROJECT','BACKUP_R2_ENDPOINT','BACKUP_R2_BUCKET','BACKUP_R2_ACCESS_KEY_ID','BACKUP_R2_SECRET_ACCESS_KEY','BACKUP_AGE_RECIPIENT','OWNER_ALERT_EMAIL','TELEGRAM_BOT_TOKEN','TELEGRAM_CHAT_ID','RATE_API_URL','RATE_API_KEY','RATE_API_UNIT','ORDER_UPDATE_CHANNEL','TWILIO_ACCOUNT_SID','TWILIO_AUTH_TOKEN','TWILIO_FROM','TWILIO_WHATSAPP_FROM','PRODUCT_SMOKE_SLUG','SHIPROCKET_PICKUP_LOCATION','SHIPROCKET_PARCEL_LENGTH_CM','SHIPROCKET_PARCEL_WIDTH_CM','SHIPROCKET_PARCEL_HEIGHT_CM','SHIPROCKET_DEFAULT_HSN','BANK_NAME','BANK_ACCOUNT_NAME','BANK_ACCOUNT_NUMBER','BANK_IFSC'];
for (const key of required) check(`env ${key}`, !!process.env[key], process.env[key] ? 'configured' : 'missing');
for (const key of sales) check(`sales env ${key}`, !!process.env[key], process.env[key] ? 'configured' : 'missing for complete live operation');
for (const key of optional) check(`optional env ${key}`, true, process.env[key] ? 'configured' : 'not configured');
if(existsSync(resolve(process.cwd(),'.env.example'))){const example=readFileSync(resolve(process.cwd(),'.env.example'),'utf8');const names=[...example.matchAll(/^([A-Z][A-Z0-9_]*)=/gm)].map(x=>x[1]);const known=new Set([...required,...sales,...optional]);for(const key of names)if(!known.has(key))check(`optional env ${key}`,true,process.env[key]?'configured':'not configured');}

if (process.env.DATABASE_URL) { const prisma = new PrismaClient(); try { await prisma.$queryRaw`SELECT 1`; check('PostgreSQL connection', true, 'connected'); } catch (e) { check('PostgreSQL connection', false, e instanceof Error ? e.message : 'connection failed'); } finally { await prisma.$disconnect(); } }
for (const url of ['https://vishwakarmadesigns.in/api/health','https://vishwakarmadesigns.in/checkout','https://vishwakarmadesigns.in/api/payments/webhook']) { try { const response = await fetch(url, { method: 'GET', signal: AbortSignal.timeout(10000), redirect: 'manual' }); const ok = url.endsWith('/webhook') ? [405,401].includes(response.status) : response.ok; check(url, ok, `HTTP ${response.status}`); } catch (e) { check(url, false, e instanceof Error ? e.message : 'request failed'); } }
if(process.env.UPSTASH_REDIS_REST_URL&&process.env.UPSTASH_REDIS_REST_TOKEN){try{const response=await fetch(process.env.UPSTASH_REDIS_REST_URL,{method:'POST',headers:{Authorization:`Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,'Content-Type':'application/json'},body:JSON.stringify({command:['PING']}),signal:AbortSignal.timeout(8000)});const data=await response.json() as {result?:string};check('Upstash Redis',response.ok&&data.result==='PONG',response.ok?String(data.result):`HTTP ${response.status}`)}catch(e){check('Upstash Redis',false,e instanceof Error?e.message:'connection failed')}}
if(process.env.PRODUCT_SMOKE_SLUG){const url=`https://vishwakarmadesigns.in/products/${encodeURIComponent(process.env.PRODUCT_SMOKE_SLUG)}`;try{const response=await fetch(url,{signal:AbortSignal.timeout(10000)});check('configured product page',response.ok,`HTTP ${response.status}`)}catch(e){check('configured product page',false,e instanceof Error?e.message:'request failed')}}

for (const item of results) console.log(`${item.ok ? 'PASS' : 'NEEDS ATTENTION'}  ${item.name}: ${item.detail}`);
const failed = results.filter(x => !x.ok).length;
console.log(`\nDoctor: ${results.length - failed}/${results.length} checks passed; ${failed} need attention. Secret values are never printed.`);
if (failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : 'Doctor failed.');
  process.exitCode = 1;
});

