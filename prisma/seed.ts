import { PrismaClient, MakingType } from '@prisma/client';
const prisma = new PrismaClient();
const products = [
['Temple Bloom Anklets','temple-bloom-anklets','Anklets (Payal)','925',48.2,48.2,1200],['Antique Lakshmi Kada','antique-lakshmi-kada','Kada','925',62,62,1800],['Lotus Diya Pair','lotus-diya-pair','Pooja Items','999',35,35,850],['Heirloom Gift Box','heirloom-gift-box','Gift Articles','925',24.5,24.5,950],['Mogra Drop Earrings','mogra-drop-earrings','Earrings','925',16.8,16.8,700],['Heritage Silver Coin','heritage-silver-coin','Silver Coins','999',20,20,180],['Meenakari Toe Rings','meenakari-toe-rings','Toe Rings (Bichiya)','925',8.4,8.4,480],['Chandra Pendant','chandra-pendant','Pendants','925',28,28,980],['Filigree Chain','filigree-chain','Chains','925',32,32,1100],['Everyday Silver Ring','everyday-silver-ring','Rings','925',6.5,6.5,350],['Classic Silver Bracelet','classic-silver-bracelet','Bracelets','925',22,22,800],['Peacock Silver Idol','peacock-silver-idol','Idols','999',55,55,1500],['Lotus Serving Bowl','lotus-serving-bowl','Utensils','999',110,110,2400],['Silver Nazar Pendant','silver-nazar-pendant','Pendants','925',7.8,7.8,400],['Royal Temple Necklace','royal-temple-necklace','Necklaces','925',92,92,3200]
] as const;
async function main(){
 if(process.env.NODE_ENV==='production')throw new Error('Development seed is disabled in production. Use npm run setup:store to enter real catalog data.');
 for(const [purity,ratePerGram] of [['999',121],['925',112]] as const) if(!(await prisma.silverRate.findFirst({where:{purity}}))) await prisma.silverRate.create({data:{purity,ratePerGram}});
 for(const [name,slug,category,purity,gross,net,making] of products){const data={name,category,purity,grossWeight:gross,netWeight:net,makingType:MakingType.FIXED,makingValue:making,description:`A handcrafted ${category.toLowerCase()} in ${purity} silver.`,stock:8,sku:slug.toUpperCase(),sizes:[] as string[],images:[] as string[]};await prisma.product.upsert({where:{slug},create:{...data,slug},update:data})}
}
main().finally(()=>prisma.$disconnect());
