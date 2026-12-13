import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin';
export async function GET(){const access=await requireAdmin('dashboard');if('error' in access)return access.error;return NextResponse.json({status:'ok',role:access.role});}
