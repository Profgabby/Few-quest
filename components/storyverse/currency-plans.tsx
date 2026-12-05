"use client";
import {useState,useEffect} from "react";
import {CURRENCIES,formatPrice,isCurrency,type Currency} from "@/lib/storyverse/pricing";
const plans=[
 {name:"Free",id:"free",period:"forever",audience:"Try StoryVerse",features:["Selected editorially approved free stories","Basic comprehension activities","Local reading progress","Introductory reading challenges"]},
 {name:"Plus",id:"plus",period:"per month",audience:"Individual readers",features:["Approved standard story library","Expanded learning activities","Selected licensed offline downloads","Premium narration when available"]},
 {name:"Family",id:"family",period:"per month",audience:"Households",features:["Up to five managed reader profiles","Plus reading benefits","Guardian dashboard and reports","Family reading challenges"]},
 {name:"Schools",id:"school",period:"per year (pilot hypothesis)",audience:"Teachers and schools",features:["Seat-limited classroom access","Teacher assignments and reports","School reading activities","Managed offline reading packs"]}
] as const;

export function CurrencyPlans(){const [currency,setCurrency]=useState<Currency>("NGN");useEffect(()=>{try{const saved=localStorage.getItem("sv-price-currency");if(isCurrency(saved))setCurrency(saved);}catch{}},[]);return <><label>Display currency <select value={currency} onChange={e=>{const v=e.target.value;if(isCurrency(v)){setCurrency(v);try{localStorage.setItem("sv-price-currency",v);}catch{}}}}>{CURRENCIES.map(v=><option key={v} value={v}>{v}</option>)}</select></label><p>Fixed proposed regional prices. Currency selection is a preview only and does not establish billing eligibility.</p> <div className="sv-grid" style={{gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))"}}>
 {plans.map(plan=><article className="sv-card" key={plan.name} style={{padding:22,display:"flex",flexDirection:"column",gap:12}}>
 <span className="sv-tag">{plan.audience}</span><h2 style={{margin:0}}>{plan.name}</h2><p style={{margin:0,fontSize:26,fontWeight:800}}>{plan.id==="school"?"From ":""}{formatPrice(currency,plan.id)} <small style={{fontSize:13,fontWeight:400}}>{plan.period}</small></p>
 <ul style={{paddingLeft:20,flex:1}}>{plan.features.map(feature=><li key={feature} style={{marginBottom:9}}>{feature}</li>)}</ul>
 <span aria-label={plan.name+" is not yet available"} style={{display:"block",padding:12,border:"1px solid #b7c9bc",borderRadius:10,textAlign:"center",color:"#4c6052"}}>Coming later · no checkout</span>
 </article>)}</div>
</>;}
