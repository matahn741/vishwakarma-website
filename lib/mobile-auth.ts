import { NextResponse } from 'next/server';
import type { Role } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { verifyMobileToken } from '@/lib/mobile-jwt';
export type MobilePermission='dashboard'|'orders'|'shipping'|'payments'|'rates';
type MobileUser={id:string;email:string;name:string|null;phone:string|null;role:Role};
type MobileAccess={user:MobileUser}|{error:NextResponse};
const grants:Record<MobilePermission,Role[]>={dashboard:['SUPER_ADMIN','MANAGER','STAFF'],orders:['SUPER_ADMIN','MANAGER','STAFF'],shipping:['SUPER_ADMIN','MANAGER','STAFF'],payments:['SUPER_ADMIN','MANAGER'],rates:['SUPER_ADMIN','MANAGER']};
export async function requireMobile(permission:MobilePermission,request:Request):Promise<MobileAccess>{const bearer=request.headers.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1];if(!bearer)return{error:NextResponse.json({error:'Sign in to continue',code:'UNAUTHENTICATED'},{status:401})};const claims=verifyMobileToken(bearer,'access');if(!claims)return{error:NextResponse.json({error:'Your session expired. Sign in again.',code:'SESSION_EXPIRED'},{status:401})};const user=await prisma.user.findUnique({where:{id:claims.sub},select:{id:true,email:true,name:true,phone:true,role:true}});if(!user||!grants[permission].includes(user.role))return{error:NextResponse.json({error:'This account cannot use that feature',code:'FORBIDDEN'},{status:403})};return{user}}
