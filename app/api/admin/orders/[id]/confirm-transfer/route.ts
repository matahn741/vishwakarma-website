import { NextResponse } from 'next/server';
import { OrderStatus, PaymentStatus, PaymentMethod } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';
import { sendOrderEmail } from '@/lib/email';
import { writeAudit } from '@/lib/audit';
import { notifyStaffNewOrder } from '@/lib/mobile-push';
import { sendConsentedOrderMessage } from '@/lib/customer-messaging';
export async function POST(_request:Request,context:{params:Promise<{id:string}>}){
 const access=await requireAdmin('payments');if('error' in access)return access.error;
 const {id}=await context.params;const order=await prisma.order.findUnique({where:{id}});if(!order||order.paymentMethod!==PaymentMethod.BANK_TRANSFER)return NextResponse.json({error:'Bank transfer order not found'},{status:404});
 if(order.status!==OrderStatus.PENDING_PAYMENT||order.expiresAt<=new Date())return NextResponse.json({error:'Order is no longer awaiting transfer confirmation'},{status:409});
 const changed=await prisma.order.updateMany({where:{id:order.id,status:OrderStatus.PENDING_PAYMENT,paymentStatus:PaymentStatus.PENDING},data:{status:OrderStatus.PAYMENT_CONFIRMED,paymentStatus:PaymentStatus.PAID,paymentConfirmedBy:access.userId}});
 if(!changed.count)return NextResponse.json({error:'Order state changed; reload and try again'},{status:409});
 await writeAudit(prisma,{actorId:access.userId,action:'CONFIRM_BANK_TRANSFER',entity:'Order',entityId:id});void sendOrderEmail(id,OrderStatus.PAYMENT_CONFIRMED);void sendConsentedOrderMessage(id,OrderStatus.PAYMENT_CONFIRMED);void notifyStaffNewOrder(id);
 return NextResponse.json({status:'PAYMENT_CONFIRMED'});
}

