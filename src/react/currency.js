export const CURRENCIES = Object.freeze({
GHS:{code:'GHS',name:'Ghanaian cedi',symbol:'GH₵'}, NGN:{code:'NGN',name:'Nigerian naira',symbol:'₦'},
KES:{code:'KES',name:'Kenyan shilling',symbol:'KSh'}, ZAR:{code:'ZAR',name:'South African rand',symbol:'R'},
XOF:{code:'XOF',name:'West African CFA franc',symbol:'CFA'}, USD:{code:'USD',name:'US dollar',symbol:'$'},
GBP:{code:'GBP',name:'British pound',symbol:'£'}, EUR:{code:'EUR',name:'Euro',symbol:'€'},
CAD:{code:'CAD',name:'Canadian dollar',symbol:'CA$'}
});
export const CURRENCY_CODES=Object.freeze(Object.keys(CURRENCIES));
export const DEFAULT_CURRENCY='GHS';
export const isSupportedCurrency=code=>typeof code==='string'&&Object.hasOwn(CURRENCIES,code);
export const currencySymbol=code=>CURRENCIES[isSupportedCurrency(code)?code:DEFAULT_CURRENCY].symbol;
export const formatCurrency=(value,code=DEFAULT_CURRENCY)=>currencySymbol(code)+' '+Number(value||0).toFixed(2);
export function isCurrencyLocked(event={}) {
 return (event.pays||[]).length>0||(event.expenses||[]).length>0||(event.lines||[]).length>0
 ||(event.menu||[]).some(item=>Number(item.price||0)!==0)||Number(event.fee||0)!==0||Number(event.contributionTarget||0)!==0;
}
export const currencyOptions=()=>CURRENCY_CODES.map(code=>({value:code,label:`${CURRENCIES[code].name} (${code}) — ${CURRENCIES[code].symbol}`}));
