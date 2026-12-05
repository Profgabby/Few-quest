const ts=require("typescript"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const cache=new Map();
function load(name){if(cache.has(name))return cache.get(name);const file=path.join(__dirname,"../lib/storyverse",name+".ts");const js=ts.transpileModule(fs.readFileSync(file,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const mod={exports:{}};cache.set(name,mod.exports);new Function("require","module","exports",js)(n=>n.startsWith("./")?load(n.slice(2)):require(n),mod,mod.exports);return mod.exports;}
const {verifyAccess,currentPlan,canAllocateSeat}=load("authority");
const now=new Date("2026-12-05T00:00:00Z");
const s={scopeId:"p",plan:"plus",status:"active",startsAt:"2026-12-01T00:00:00Z",endsAt:"2027-01-01T00:00:00Z",cancelAtPeriodEnd:false,provider:"stripe",seatLimit:null};
const m={accountId:"a",scopeId:"p",scopeKind:"personal",role:"reader",status:"active"};
const a={sessionAccount:async()=>"a",resource:async()=>({id:"r",scopeId:"p",scopeKind:"personal"}),memberships:async()=>[m],subscription:async()=>s,relationship:async()=>true};
(async()=>{const req={resourceId:"r",action:"read_premium"};assert.equal((await verifyAccess(a,req,now)).allowed,true);
for(const override of [{sessionAccount:async()=>null},{memberships:async()=>[{...m,accountId:"b"}]},{memberships:async()=>[{...m,status:"revoked"}]},{memberships:async()=>[{...m,scopeId:"other"}]},{relationship:async()=>false},{subscription:async()=>({...s,plan:"free"})},{subscription:async()=>({...s,status:"past_due"})},{subscription:async()=>({...s,status:"suspended"})},{subscription:async()=>({...s,status:"canceled"})},{subscription:async()=>({...s,endsAt:now.toISOString()})},{subscription:async()=>({...s,endsAt:null})},{subscription:async()=>{throw Error("offline")}}])assert.equal((await verifyAccess({...a,...override},req,now)).allowed,false);
assert.equal((await verifyAccess(a,{...req,action:"publish"},now)).allowed,false);
assert.equal(currentPlan({...s,cancelAtPeriodEnd:true},"p",now),"plus");
assert.equal(canAllocateSeat({...s,plan:"family"},"p",4,now),true);
assert.equal(canAllocateSeat({...s,plan:"family"},"p",5,now),false);
assert.equal(canAllocateSeat({...s,plan:"school",seatLimit:20},"p",20,now),false);
assert.equal(canAllocateSeat({...s,plan:"school",seatLimit:null},"p",0,now),false);
console.log("StoryVerse authority: 18 assertions passed");})().catch(e=>{console.error(e);process.exitCode=1;});
