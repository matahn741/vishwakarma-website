import CredentialsProvider from 'next-auth/providers/credentials';
import type { NextAuthOptions } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { allowRequest } from '@/lib/rate-limit';
import { verifyPassword } from '@/lib/password';
export const authOptions: NextAuthOptions = {
 session: { strategy: 'jwt' },
 providers: [CredentialsProvider({ name: 'Email and password', credentials: { email: {}, password: {} }, async authorize(credentials, req) {
  const forwarded=req.headers?.['x-forwarded-for']; const ip=Array.isArray(forwarded)?forwarded[0]:(typeof forwarded==='string'?forwarded.split(',')[0]:'unknown');
  if (!(await allowRequest(`login:${ip}`, 5, '10 m'))) return null;
  if (!credentials?.email || !credentials.password || credentials.password.length > 200) return null;
  const user = await prisma.user.findUnique({ where: { email: credentials.email.toLowerCase().trim() } });
  if (!user?.passwordHash || !(await verifyPassword(user.passwordHash, credentials.password))) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
 } })],
 callbacks: {
  async jwt({ token, user }) { if (user) { token.sub = user.id; token.role = (user as typeof user & { role: string }).role; } return token; },
  async session({ session, token }) { if (session.user) { session.user.id = token.sub!; session.user.role = token.role as string; } return session; }
 },
 pages: { signIn: '/account/sign-in' }
};



