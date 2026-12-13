import{describe,it}from'node:test';import{strict as assert}from'node:assert';import{canCancelMobileOrder,nextMobileStatus}from'./workflow';
describe('staff order transitions',()=>{
 it('advances orders through the pack, ship, and delivery steps',()=>{assert.equal(nextMobileStatus('PAYMENT_CONFIRMED'),'PROCESSING');assert.equal(nextMobileStatus('PROCESSING'),'QUALITY_CHECK');assert.equal(nextMobileStatus('QUALITY_CHECK'),'PACKED');assert.equal(nextMobileStatus('SHIPPED'),'OUT_FOR_DELIVERY');assert.equal(nextMobileStatus('OUT_FOR_DELIVERY'),'DELIVERED')});
 it('keeps shipment creation separate from a status-only change',()=>{assert.equal(nextMobileStatus('PACKED'),undefined)});
 it('only permits cancellation before shipment',()=>{assert.equal(canCancelMobileOrder('PACKED'),true);assert.equal(canCancelMobileOrder('SHIPPED'),false);assert.equal(canCancelMobileOrder('DELIVERED'),false)});
});
