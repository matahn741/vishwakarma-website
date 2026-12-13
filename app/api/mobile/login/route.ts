import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { allowRequest, clientIp } from '@/lib/rate-limit';
import { verifyPassword } from '@/lib/password';
import { hashMobileToken, issueMobileToken } from '@/lib/mobile-jwt';
const roles=['STAFF','MANAGER','SUPER_ADMIN'] as const;
export async function POST(request:Request){
 if(!(await allowRequest(`mobile-login:${clientIp(request.headers)}`,5,'10 m')))return NextResponse.json({error:'Too many login attempts. Try again shortly.',code:'RATE_LIMITED'},{status:429});
 const body=await request.json().catch(()=>null) as {email?:string;password?:string;rememberMe?:boolean}|null;
 if(!body?.email||!body.password||body.password.length>200)return NextResponse.json({error:'Enter your email and password.',code:'INVALID_INPUT'},{status:400});
 const user=await prisma.user.findUnique({where:{email:body.email.toLowerCase().trim()}});
 if(!user?.passwordHash||!(await verifyPassword(user.passwordHash,body.password)))return NextResponse.json({error:'Email or password is incorrect.',code:'INVALID_CREDENTIALS'},{status:401});
 if(!roles.includes(user.role as typeof roles[number]))return NextResponse.json({error:'This account does not have staff access.',code:'FORBIDDEN'},{status:403});
 const accessToken=issueMobileToken(user.id,'access',15*60);const refreshLifetime=body.rememberMe?30*24*60*60:12*60*60;const refreshToken=issueMobileToken(user.id,'refresh',refreshLifetime);const claims=JSON.parse(Buffer.from(refreshToken.split('.')[1],'base64url').toString()) as {exp:number};
 await prisma.mobileRefreshToken.create({data:{userId:user.id,tokenHash:hashMobileToken(refreshToken),expiresAt:new Date(claims.exp*1000)}});
 return NextResponse.json({accessToken,refreshToken,accessExpiresIn:900,refreshExpiresIn:refreshLifetime,user:{id:user.id,name:user.name,email:user.email,role:user.role}});
}
