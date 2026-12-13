import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
export const dynamic = 'force-dynamic';
export async function GET() { try { await prisma.$queryRaw`SELECT 1`; return NextResponse.json({ status: 'ok', database: 'ok', service: 'vishwakarma-designs', timestamp: new Date().toISOString() }, { headers: { 'Cache-Control': 'no-store' } }); } catch { return NextResponse.json({ status: 'error', database: 'unavailable', service: 'vishwakarma-designs' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); } }
