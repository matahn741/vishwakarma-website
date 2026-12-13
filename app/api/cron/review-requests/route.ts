import { NextResponse } from 'next/server';
import { OrderStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { sendOrderEmail } from '@/lib/email';
export async function GET(request:Request){if(!process.env.CRON_SECRET||request.headers.get('authorization')!==`Bearer ${process.env.CRON_SECRET}`)return NextResponse.json({error:'Unauthorized'},{status:401});const cutoff=new Date(Date.now()-5*86400000),orders=await prisma.order.findMany({where:{status:OrderStatus.DELIVERED,deliveredAt:{lte:cutoff},reviewRequestedAt:null},select:{id:true},take:100});let sent=0;for(const order of orders){const claimed=await prisma.order.updateMany({where:{id:order.id,reviewRequestedAt:null},data:{reviewRequestedAt:new Date()}});if(!claimed.count)continue;const result=await sendOrderEmail(order.id,'REVIEW_REQUEST');if(result.sent)sent++;else await prisma.order.updateMany({where:{id:order.id},data:{reviewRequestedAt:null}})}return NextResponse.json({eligible:orders.length,sent})}
