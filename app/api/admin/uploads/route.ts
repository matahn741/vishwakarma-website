import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { requireAdmin } from '@/lib/admin';
import { recordAudit } from '@/lib/audit';
export const runtime='nodejs';
export async function POST(req:Request){const a=await requireAdmin('products');if('error'in a)return a.error;if(!process.env.BLOB_READ_WRITE_TOKEN)return NextResponse.json({error:'Image storage is not configured. Set BLOB_READ_WRITE_TOKEN.'},{status:503});const form=await req.formData();const file=form.get('file');if(!(file instanceof File)||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024)return NextResponse.json({error:'Choose a JPG, PNG or WebP image up to 5 MB.'},{status:400});const blob=await put(`products/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`,file,{access:'public'});await recordAudit({actorId:a.userId,action:'UPLOAD',entity:'ProductImage',entityId:blob.pathname});return NextResponse.json({url:blob.url},{status:201})}
