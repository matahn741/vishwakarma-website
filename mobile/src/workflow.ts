export const mobileStatusFlow=['PAYMENT_CONFIRMED','PROCESSING','QUALITY_CHECK','PACKED','SHIPPED','OUT_FOR_DELIVERY','DELIVERED'] as const;
const nextStatus:Record<string,string>={PAYMENT_CONFIRMED:'PROCESSING',PROCESSING:'QUALITY_CHECK',QUALITY_CHECK:'PACKED',SHIPPED:'OUT_FOR_DELIVERY',OUT_FOR_DELIVERY:'DELIVERED'};
export function nextMobileStatus(status:string){return nextStatus[status]}
export function canCancelMobileOrder(status:string){return ['PAYMENT_CONFIRMED','PROCESSING','QUALITY_CHECK','PACKED'].includes(status)}
