export type Making = {type:'per_gram'|'fixed'|'percentage';value:number};
export type PriceInput={netWeight:number;ratePerGram:number;making:Making;stoneCharges?:number};
export function calculatePrice(input:PriceInput){
 const silverValue=input.netWeight*input.ratePerGram;
 const makingCharges=input.making.type==='per_gram'?input.netWeight*input.making.value:input.making.type==='percentage'?silverValue*input.making.value/100:input.making.value;
 const stoneCharges=input.stoneCharges??0;
 return {silverValue:Math.round(silverValue*100)/100,makingCharges:Math.round(makingCharges*100)/100,stoneCharges,finalPrice:Math.round((silverValue+makingCharges+stoneCharges)*100)/100};
}
