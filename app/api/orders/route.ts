import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { Prisma, PaymentMethod, PaymentStatus, OrderStatus, MakingType } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { calculatePrice } from '@/lib/pricing';
import { allowRequest, clientIp } from '@/lib/rate-limit';
import { sendOrderEmail } from '@/lib/email';
import { sendConsentedOrderMessage } from '@/lib/customer-messaging';
type Input = { items?: { productId: string; quantity: number }[]; address?: Record<string, unknown>; paymentMethod?: 'RAZORPAY'|'BANK_TRANSFER'; termsAccepted?: boolean; smsConsent?: boolean; bankTransferReference?:string };
const json = (message: string, status = 400) => NextResponse.json({ error: message }, { status });
export async function POST(request: Request) {
 if (!(await allowRequest(`payment:${clientIp(request.headers)}`, 5, '10 m'))) return json('Too many checkout attempts. Try again shortly.', 429);
 let body: Input;
 try { body = await request.json(); } catch { return json('Invalid request body.'); }
 if (body.termsAccepted !== true) return json('Please accept the Terms & Conditions, Privacy Policy and Return Policy.');
 if (!body.items?.length || body.items.length > 25 || !body.address || !['RAZORPAY','BANK_TRANSFER'].includes(body.paymentMethod || '')) return json('Provide items, delivery details and an online payment method.');
 const address = body.address;
 for (const key of ['fullName','phone','email','house','street','city','state','pinCode']) if (typeof address[key] !== 'string' || !(address[key] as string).trim()) return json(`Missing address field: ${key}`);
 if (!/^\d{10}$/.test(String(address.phone).replace(/\D/g,'')) || !/^\d{6}$/.test(String(address.pinCode))) return json('Enter a valid Indian mobile number and PIN code.');
 const serviceable=await prisma.serviceablePin.findUnique({where:{pinCode:String(address.pinCode)},select:{active:true}});
 if(!serviceable?.active)return json('Delivery is not available for this PIN code. Please contact customer care.',422);
 const grouped = new Map<string,number>();
 for (const row of body.items) { if (!row.productId || !Number.isInteger(row.quantity) || row.quantity < 1 || row.quantity > 10) return json('Invalid item quantity.'); grouped.set(row.productId,(grouped.get(row.productId)||0)+row.quantity); }
 if ([...grouped.values()].some(q=>q>10)) return json('Maximum quantity per product is 10.');
 const productIds=[...grouped.keys()];
 const [products, rates] = await Promise.all([prisma.product.findMany({where:{OR:[{id:{in:productIds}},{slug:{in:productIds}}],active:true}}),prisma.silverRate.findMany({orderBy:{updatedAt:'desc'}})]);
 if (products.length!==productIds.length) return json('One or more products are unavailable.',409);
 const rateMap = new Map<string,number>(); for(const rate of rates) if(!rateMap.has(rate.purity)) rateMap.set(rate.purity,Number(rate.ratePerGram));
 const rateFor=(purity:string)=>rateMap.get(purity==='999'?'999':'925');
 const priced = products.map(product=>{
  const rate=rateFor(product.purity); if(!rate) throw new Error(`Missing silver rate for ${product.purity}`);
  const amounts=calculatePrice({netWeight:Number(product.netWeight),ratePerGram:rate,making:{type:product.makingType===MakingType.PER_GRAM?'per_gram':product.makingType===MakingType.PERCENTAGE?'percentage':'fixed',value:Number(product.makingValue)},stoneCharges:Number(product.stoneCharges)});
  return {product,quantity:grouped.get(product.id)??grouped.get(product.slug)??0,rate,amounts};
 });
 const total=priced.reduce((sum,row)=>sum+row.amounts.finalPrice*row.quantity,0);
 const silverWeight=priced.reduce((sum,row)=>sum+Number(row.product.netWeight)*row.quantity,0);
 const orderNumber=`VD-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0,8).toUpperCase()}`;
 const expiresAt=new Date(Date.now()+30*60*1000);
 const order=await prisma.$transaction(async tx=>{
  for(const row of priced){const reserved=await tx.product.updateMany({where:{id:row.product.id,active:true,stock:{gte:row.quantity}},data:{stock:{decrement:row.quantity}}});if(reserved.count!==1)throw new Error(`Insufficient stock for ${row.product.name}`);}
  return tx.order.create({data:{orderNumber,status:OrderStatus.PENDING_PAYMENT,paymentStatus:PaymentStatus.PENDING,paymentMethod:body.paymentMethod as PaymentMethod,bankTransferReference:body.paymentMethod==='BANK_TRANSFER'?body.bankTransferReference?.trim()||null:null,subtotal:total,silverWeight,address:address as Prisma.InputJsonValue,rateSnapshot:Object.fromEntries(rateMap),smsConsent:body.smsConsent===true,termsAcceptedAt:new Date(),expiresAt,items:{create:priced.map(row=>({productId:row.product.id,name:row.product.name,purity:row.product.purity,weight:row.product.netWeight,rate:row.rate,silverValue:row.amounts.silverValue,makingCharges:row.amounts.makingCharges,stoneCharges:row.amounts.stoneCharges,finalPrice:row.amounts.finalPrice,quantity:row.quantity}))}}});
 });
 if (body.paymentMethod==='BANK_TRANSFER') { void sendOrderEmail(order.id,OrderStatus.PENDING_PAYMENT);void sendConsentedOrderMessage(order.id,OrderStatus.PENDING_PAYMENT); return NextResponse.json({orderId:order.id,orderNumber:order.orderNumber,status:order.status,amount:total,expiresAt:expiresAt.toISOString(),bankTransferInstructions:'Use your order number as the transfer reference.',bankDetails:{accountName:process.env.BANK_ACCOUNT_NAME||'',accountNumber:process.env.BANK_ACCOUNT_NUMBER||'',ifsc:process.env.BANK_IFSC||'',bankName:process.env.BANK_NAME||''}},{status:201}); }
 const keyId=process.env.RAZORPAY_KEY_ID, keySecret=process.env.RAZORPAY_KEY_SECRET;
 if(!keyId||!keySecret){await releaseOrder(order.id);return json('Online payments are not configured.',503);}
 try {
  const gateway=await fetch('https://api.razorpay.com/v1/orders',{method:'POST',headers:{'Authorization':`Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,'Content-Type':'application/json'},body:JSON.stringify({amount:Math.round(total*100),currency:'INR',receipt:order.orderNumber,notes:{internal_order_id:order.id}}),cache:'no-store'});
  const response=await gateway.json(); if(!gateway.ok||!response.id) throw new Error('Payment provider could not create the order.');
  await prisma.order.update({where:{id:order.id},data:{razorpayOrderId:response.id}});
  void sendOrderEmail(order.id,OrderStatus.PENDING_PAYMENT);
  void sendConsentedOrderMessage(order.id,OrderStatus.PENDING_PAYMENT);
  return NextResponse.json({orderId:order.id,orderNumber:order.orderNumber,razorpayOrderId:response.id,keyId,amount:response.amount,currency:response.currency,expiresAt:expiresAt.toISOString()},{status:201});
 } catch { await releaseOrder(order.id); return json('Could not start online payment. Please try again.',502); }
}
async function releaseOrder(orderId:string){await prisma.$transaction(async tx=>{const order=await tx.order.findUnique({where:{id:orderId},include:{items:true}});if(!order||order.stockReleasedAt)return;await tx.order.update({where:{id:orderId},data:{status:OrderStatus.EXPIRED,paymentStatus:PaymentStatus.EXPIRED,stockReleasedAt:new Date()}});for(const item of order.items)await tx.product.update({where:{id:item.productId},data:{stock:{increment:item.quantity}}});});}


