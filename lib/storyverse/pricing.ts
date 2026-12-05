import type {StoryVersePlan} from "./entitlements";
export const CURRENCIES=["NGN","USD","GBP","EUR","CAD"] as const;
export type Currency=typeof CURRENCIES[number];
// Proposed fixed regional prices in minor units; not approved offers.
export const PRICES:Record<Currency,Record<StoryVersePlan,number>>={
 NGN:{free:0,plus:250000,family:500000,school:6000000},
 USD:{free:0,plus:399,family:799,school:9900},
 GBP:{free:0,plus:349,family:699,school:7900},
 EUR:{free:0,plus:399,family:799,school:9900},
 CAD:{free:0,plus:549,family:1099,school:13900}
};
export function formatPrice(currency:Currency,plan:StoryVersePlan){return new Intl.NumberFormat("en",{style:"currency",currency,currencyDisplay:"code",maximumFractionDigits:2}).format(PRICES[currency][plan]/100);}
export function isCurrency(value:unknown):value is Currency{return typeof value==="string"&&(CURRENCIES as readonly string[]).includes(value);}
