import { Prisma, PrismaClient } from '@prisma/client';
import { prisma } from '@/lib/prisma';
export type AuditTx = Prisma.TransactionClient | PrismaClient;
export async function writeAudit(tx:AuditTx,input:{actorId:string;action:string;entity:string;entityId?:string|null;payload?:Prisma.InputJsonValue}){
 return tx.auditLog.create({data:{actorId:input.actorId,action:input.action,entity:input.entity,entityId:input.entityId??null,payload:input.payload??Prisma.JsonNull}});
}
export async function recordAudit(input:Parameters<typeof writeAudit>[1]){return writeAudit(prisma,input)}
