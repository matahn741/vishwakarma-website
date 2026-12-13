import { NextResponse } from 'next/server';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
async function run(request:Request){
 const secret=process.env.CRON_SECRET;const supplied=request.headers.get('authorization')?.replace(/^Bearer\s+/i,'');
 if(!secret||!supplied||supplied!==secret)return NextResponse.json({error:'Unauthorized'},{status:401});
 const now=new Date();const expired=await prisma.order.findMany({where:{status:OrderStatus.PENDING_PAYMENT,paymentStatus:PaymentStatus.PENDING,expiresAt:{lte:now},stockReleasedAt:null},include:{items:true},take:100});let released=0;
 for(const order of expired){const done=await prisma.$transaction(async tx=>{const changed=await tx.order.updateMany({where:{id:order.id,status:OrderStatus.PENDING_PAYMENT,stockReleasedAt:null,expiresAt:{lte:now}},data:{status:OrderStatus.EXPIRED,paymentStatus:PaymentStatus.EXPIRED,stockReleasedAt:now}});if(!changed.count)return false;for(const item of order.items)await tx.product.update({where:{id:item.productId},data:{stock:{increment:item.quantity}}});return true;});if(done)released++;}
 return NextResponse.json({expiredOrders:released});
}
export const GET=run;
export const POST=run;
