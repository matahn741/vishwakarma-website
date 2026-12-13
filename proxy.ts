import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
export async function proxy(request: NextRequest) {
 if (!request.nextUrl.pathname.startsWith('/admin')) return NextResponse.next();
 const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
 const role = token?.role;
 if (!['SUPER_ADMIN','MANAGER','STAFF'].includes(String(role))) return NextResponse.redirect(new URL('/account/sign-in', request.url));
 return NextResponse.next();
}
export const config = { matcher: ['/admin/:path*'] };

