import { PrismaClient } from '@prisma/client';
async function main() {
const prisma = new PrismaClient();
try {
  const now = new Date();
  const [rateLimits, refreshTokens] = await Promise.all([
    prisma.rateLimitBucket.deleteMany({ where: { resetAt: { lt: now } } }),
    prisma.mobileRefreshToken.deleteMany({ where: { OR: [{ expiresAt: { lt: now } }, { revokedAt: { lt: new Date(now.getTime() - 30 * 86400000) } }] } }),
  ]);
  console.log(`Removed ${rateLimits.count} expired rate-limit buckets and ${refreshTokens.count} expired refresh tokens.`);
} finally { await prisma.$disconnect(); }
}
main().catch((error)=>{console.error(error instanceof Error?error.message:'Maintenance cleanup failed.');process.exitCode=1});
