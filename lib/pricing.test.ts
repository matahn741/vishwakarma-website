import { calculatePrice } from './pricing';
const result=calculatePrice({netWeight:10,ratePerGram:100,making:{type:'per_gram',value:5},stoneCharges:20});
if(result.silverValue!==1000||result.makingCharges!==50||result.finalPrice!==1070) throw new Error('Per gram price calculation failed');
const fixed=calculatePrice({netWeight:5,ratePerGram:100,making:{type:'fixed',value:125}});
if(fixed.finalPrice!==625) throw new Error('Fixed price calculation failed');
const percent=calculatePrice({netWeight:5,ratePerGram:100,making:{type:'percentage',value:10}});
if(percent.finalPrice!==550) throw new Error('Percentage price calculation failed');
