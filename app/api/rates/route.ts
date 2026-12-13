import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
export const dynamic='force-dynamic';
export async function GET(){const rows=await prisma.silverRate.findMany({orderBy:{updatedAt:'desc'}});const seen=new Set<string>();const rates=rows.filter(r=>!seen.has(r.purity)&&!!seen.add(r.purity)).map(r=>({purity:r.purity,ratePerGram:Number(r.ratePerGram),perKg:Number(r.ratePerGram)*1000}));return NextResponse.json({rates,updatedAt:rows[0]?.updatedAt??null});}
