import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';
export async function GET(){const access=await requireAdmin('rates');if('error'in access)return access.error;const rows=await prisma.pendingSilverRate.findMany({orderBy:{createdAt:'desc'},take:20});return NextResponse.json(rows)}
