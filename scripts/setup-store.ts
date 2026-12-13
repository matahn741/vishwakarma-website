import { PrismaClient, MakingType } from '@prisma/client';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
const prisma=new PrismaClient();const io=createInterface({input,output});const ask=(q:string)=>io.question(q);
async function main(){
 console.log('First-run store setup · enter actual business data.');
 for(const purity of ['999','925']){const value=Number(await ask(`Current ${purity} silver rate per gram (₹): `));if(!Number.isFinite(value)||value<=0)throw new Error('Rates must be positive.');await prisma.silverRate.create({data:{purity,ratePerGram:value}})}
 while((await ask('Add a product? (y/n): ')).trim().toLowerCase()==='y'){
  const name=await ask('Name: '),slug=(await ask('URL slug: ')).trim(),sku=(await ask('SKU: ')).trim(),category=await ask('Category: '),purity=(await ask('Purity (999/925): ')).trim();if(!['999','925'].includes(purity))throw new Error('Purity must be 999 or 925.');
  const grossWeight=Number(await ask('Gross weight in grams: ')),netWeight=Number(await ask('Net silver weight in grams: ')),makingType=(await ask('Making type (FIXED/PER_GRAM/PERCENTAGE): ')).trim().toUpperCase() as MakingType,makingValue=Number(await ask('Making charge value: ')),stock=Number(await ask('Opening stock: ')),sizes=(await ask('Sizes (comma separated, optional): ')).split(',').map(x=>x.trim()).filter(Boolean),images=(await ask('Public image URLs (comma separated, optional): ')).split(',').map(x=>x.trim()).filter(Boolean);
  await prisma.product.create({data:{name,slug,sku,category,purity,grossWeight,netWeight,makingType,makingValue,stock,sizes,images,description:await ask('Description: ')}});console.log(`Added ${name}.`)
 }
 console.log('Setup is complete. Review public catalog and rates before enabling orders.')
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{io.close();await prisma.$disconnect()});
