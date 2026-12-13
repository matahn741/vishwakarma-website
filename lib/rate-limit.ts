import { Redis } from '@upstash/redis';
import { Ratelimit, type Duration } from '@upstash/ratelimit';
const limiters=new Map<string,Ratelimit>();
function getLimiter(limit:number,window:Duration){
 if(!process.env.UPSTASH_REDIS_REST_URL||!process.env.UPSTASH_REDIS_REST_TOKEN)return null;
 const key=`${limit}:${window}`;let limiter=limiters.get(key);
 if(!limiter){limiter=new Ratelimit({redis:Redis.fromEnv(),limiter:Ratelimit.slidingWindow(limit,window),analytics:false,prefix:`vd:rate:${key}`});limiters.set(key,limiter)}
 return limiter;
}
export async function allowRequest(identifier:string,limit=5,window:Duration='10 m'){
 const active=getLimiter(limit,window);if(!active)return process.env.NODE_ENV!=='production';
 const {success}=await active.limit(identifier);return success;
}
export function clientIp(headers:Headers){return headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'unknown'}


