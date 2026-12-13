import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { PaymentStatus, OrderStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { allowRequest, clientIp } from '@/lib/rate-limit';
import { sendOrderEmail } from '@/lib/email';
import { notifyStaffNewOrder } from '@/lib/mobile-push';
import { sendConsentedOrderMessage } from '@/lib/customer-messaging';
type CapturedEvent={event?:string;payload?:{payment?:{entity?:{order_id?:string;id?:string;status?:string;amount?:number|string}}}};
const safeEqual=(a:string,b:string)=>{const aa=Buffer.from(a,'hex'),bb=Buffer.from(b,'hex');return aa.length===bb.length&&timingSafeEqual(aa,bb)};
export async function POST(request:Request){
 if(!(await allowRequest(`webhook:${clientIp(request.headers)}`,120,'1 m')))return NextResponse.json({error:'Rate limit exceeded'},{status:429});
 const secret=process.env.RAZORPAY_WEBHOOK_SECRET;if(!secret)return NextResponse.json({error:'Webhook is not configured'},{status:503});
 const raw=Buffer.from(await request.arrayBuffer());const signature=request.headers.get('x-razorpay-signature')||'';
 const expected=createHmac('sha256',secret).update(raw).digest('hex');if(!/^[a-f0-9]{64}$/i.test(signature)||!safeEqual(signature,expected))return NextResponse.json({error:'Invalid webhook signature'},{status:401});
 let event:CapturedEvent;try{event=JSON.parse(raw.toString('utf8')) as CapturedEvent}catch{return NextResponse.json({error:'Invalid JSON'},{status:400});}
 if(event.event!=='payment.captured')return NextResponse.json({received:true});
 const payment=event.payload?.payment?.entity;const razorpayOrderId=payment?.order_id;const eventId=request.headers.get('x-razorpay-event-id');
 if(!razorpayOrderId||!eventId||!payment?.id)return NextResponse.json({error:'Missing payment identifiers'},{status:400});
 const order=await prisma.order.findUnique({where:{razorpayOrderId}});if(!order)return NextResponse.json({error:'Order not found'},{status:404});
 if(order.status===OrderStatus.PAYMENT_CONFIRMED)return NextResponse.json({received:true});
 if(order.status!==OrderStatus.PENDING_PAYMENT||order.expiresAt<=new Date())return NextResponse.json({error:'Order expired; payment needs manual review'},{status:409});
 if(payment.status!=='captured'||Number(payment.amount)!==Math.round(Number(order.subtotal)*100))return NextResponse.json({error:'Payment does not match order'},{status:400});
 try{const result=await prisma.order.updateMany({where:{id:order.id,status:OrderStatus.PENDING_PAYMENT,expiresAt:{gt:new Date()}},data:{status:OrderStatus.PAYMENT_CONFIRMED,paymentStatus:PaymentStatus.PAID,razorpayPaymentId:payment.id,webhookEventId:eventId,paymentConfirmedBy:'RAZORPAY'}});if(result.count){void sendOrderEmail(order.id,OrderStatus.PAYMENT_CONFIRMED);void sendConsentedOrderMessage(order.id,OrderStatus.PAYMENT_CONFIRMED);void notifyStaffNewOrder(order.id);}}catch{return NextResponse.json({received:true});}
 return NextResponse.json({received:true});
}
