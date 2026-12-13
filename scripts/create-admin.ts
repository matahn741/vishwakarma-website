import { PrismaClient, Role } from '@prisma/client';
import { randomBytes, scryptSync } from 'node:crypto';
import { stdin, stdout } from 'node:process';
const prisma=new PrismaClient();
async function hiddenPassword(){if(!stdin.isTTY||!stdin.setRawMode)throw new Error('Run this command in a private interactive terminal.');return new Promise<string>((resolve,reject)=>{let value='';stdout.write('Password (14+ characters): ');stdin.setRawMode(true);stdin.resume();stdin.setEncoding('utf8');const onData=(key:string)=>{if(key==='\u0003'){stdin.setRawMode(false);stdin.pause();reject(new Error('Cancelled'));return}if(key==='\r'||key==='\n'){stdin.setRawMode(false);stdin.pause();stdin.off('data',onData);stdout.write('\n');resolve(value);return}if(key==='\u007f'||key==='\b'){value=value.slice(0,-1);return}value+=key};stdin.on('data',onData)})}
async function main(){const [emailRaw,roleRaw='SUPER_ADMIN']=process.argv.slice(2);const email=emailRaw?.trim().toLowerCase();if(!email||!['SUPER_ADMIN','MANAGER','STAFF'].includes(roleRaw))throw new Error('Usage: npm run admin:create -- owner@example.com [SUPER_ADMIN|MANAGER|STAFF]');const password=await hiddenPassword();if(password.length<14)throw new Error('Use at least 14 characters.');const salt=randomBytes(16).toString('hex');const passwordHash=`${salt}:${scryptSync(password,salt,64).toString('hex')}`;await prisma.user.upsert({where:{email},create:{email,passwordHash,role:roleRaw as Role},update:{passwordHash,role:roleRaw as Role}});console.log(`Updated ${roleRaw} account for ${email}`)}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>prisma.$disconnect());


