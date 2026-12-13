import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { PaymentStatus, OrderStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { allowRequest, clientIp } from '@/lib/rate-limit';
import { sendOrderEmail } from '@/lib/email';
import { notifyStaffNewOrder } from '@/lib/mobile-push';
import { sendConsentedOrderMessage } from '@/lib/customer-messaging';
export async function POST(request:Request){
 if(!(await allowRequest(`verify:${clientIp(request.headers)}`,10,'10 m')))return NextResponse.json({error:'Too many attempts'},{status:429});
 const secret=process.env.RAZORPAY_KEY_SECRET;if(!secret)return NextResponse.json({error:'Payment verification unavailable'},{status:503});
 const body=await request.json().catch(()=>null) as {orderId?:string;razorpay_order_id?:string;razorpay_payment_id?:string;razorpay_signature?:string}|null;
 if(!body?.orderId||!body.razorpay_order_id||!body.razorpay_payment_id||!body.razorpay_signature)return NextResponse.json({error:'Missing payment signature details'},{status:400});
 const order=await prisma.order.findUnique({where:{id:body.orderId}});if(!order||order.razorpayOrderId!==body.razorpay_order_id)return NextResponse.json({error:'Order mismatch'},{status:400});
 const expected=createHmac('sha256',secret).update(`${body.razorpay_order_id}|${body.razorpay_payment_id}`).digest();const supplied=Buffer.from(body.razorpay_signature,'hex');
 if(supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return NextResponse.json({error:'Invalid Razorpay signature'},{status:401});
 if(order.status!==OrderStatus.PENDING_PAYMENT||order.expiresAt<=new Date())return NextResponse.json({error:'Order expired; payment needs manual review'},{status:409});
 const changed=await prisma.order.updateMany({where:{id:order.id,status:OrderStatus.PENDING_PAYMENT,expiresAt:{gt:new Date()}},data:{status:OrderStatus.PAYMENT_CONFIRMED,paymentStatus:PaymentStatus.PAID,razorpayPaymentId:body.razorpay_payment_id,paymentConfirmedBy:"RAZORPAY"}});
 if(!changed.count)return NextResponse.json({error:'Order state changed during verification'},{status:409});
 void sendOrderEmail(order.id,OrderStatus.PAYMENT_CONFIRMED);
 void sendConsentedOrderMessage(order.id,OrderStatus.PAYMENT_CONFIRMED);
 void notifyStaffNewOrder(order.id);
 return NextResponse.json({status:'PAYMENT_CONFIRMED',orderNumber:order.orderNumber});
}

