import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
export const dynamic='force-dynamic';
export async function GET(){
 const products=await prisma.product.findMany({where:{active:true,stock:{gt:0}},orderBy:{createdAt:'desc'}});
 const rates=await prisma.silverRate.findMany({orderBy:{updatedAt:'desc'}});const seen=new Set<string>();
 return NextResponse.json({products,rates:rates.filter(r=>{if(seen.has(r.purity))return false;seen.add(r.purity);return true;})});
}
