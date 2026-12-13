import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { NextResponse } from 'next/server';
import type { Role } from '@prisma/client';
import { prisma } from '@/lib/prisma';
const allowed:Record<'dashboard'|'products'|'orders'|'shipping'|'payments'|'rates'|'customers'|'coupons'|'banners'|'pins'|'settings'|'audit',Role[]>={
 dashboard:['SUPER_ADMIN'],products:['SUPER_ADMIN','MANAGER'],orders:['SUPER_ADMIN','MANAGER','STAFF'],shipping:['SUPER_ADMIN','MANAGER','STAFF'],payments:['SUPER_ADMIN','MANAGER'],rates:['SUPER_ADMIN','MANAGER'],customers:['SUPER_ADMIN','MANAGER'],coupons:['SUPER_ADMIN','MANAGER'],banners:['SUPER_ADMIN','MANAGER'],pins:['SUPER_ADMIN','MANAGER'],settings:['SUPER_ADMIN'],audit:['SUPER_ADMIN']
};
export async function requireAdmin(permission:keyof typeof allowed){
 const session=await getServerSession(authOptions);const userId=session?.user?.id;
 if(!userId)return {error:NextResponse.json({error:'Unauthorized'},{status:401})};
 const user=await prisma.user.findUnique({where:{id:userId},select:{role:true}});const role=user?.role;
 if(!role||!allowed[permission].includes(role))return {error:NextResponse.json({error:'Forbidden'},{status:403})};
 return {userId,role};
}
export function permissionFor(section:string):keyof typeof allowed|null{
 const permissions:Record<string,keyof typeof allowed>={dashboard:'dashboard',products:'products',orders:'orders',shipping:'shipping',payments:'payments',rates:'rates',customers:'customers',coupons:'coupons',banners:'banners',pins:'pins',settings:'settings',audit:'audit'};
 return permissions[section]??null;
}
