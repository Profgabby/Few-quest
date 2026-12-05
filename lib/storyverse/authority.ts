import {evaluateMembershipPolicy,type Action,type Membership,type ScopeKind,type Decision} from "./membership-policy";
import type {StoryVersePlan} from "./entitlements";
export type Subscription={scopeId:string;plan:StoryVersePlan;status:"active"|"trialing"|"past_due"|"canceled"|"expired"|"suspended";startsAt:string;endsAt:string|null;cancelAtPeriodEnd:boolean;provider:"internal"|"stripe"|"paystack";seatLimit:number|null};
export type Resource={id:string;scopeId:string;scopeKind:ScopeKind};
export interface Authority {
 sessionAccount():Promise<string|null>;
 resource(id:string):Promise<Resource|null>;
 memberships(accountId:string,scopeId:string):Promise<Membership[]>;
 subscription(scopeId:string):Promise<Subscription|null>;
 relationship(accountId:string,resource:Resource,action:Action,membership:Membership):Promise<boolean>;
}
const deny=(reason:string):Decision=>({allowed:false,reason});
export function currentPlan(s:Subscription|null,scopeId:string,now:Date):StoryVersePlan|null{
 if(!s||s.scopeId!==scopeId||!["active","trialing"].includes(s.status)||!["free","plus","family","school"].includes(s.plan))return null;
 const start=Date.parse(s.startsAt),end=s.endsAt===null?NaN:Date.parse(s.endsAt),t=now.getTime();
 if(!Number.isFinite(t)||!Number.isFinite(start)||start>t)return null;
 if(s.plan==="free"&&s.provider==="internal"&&s.endsAt===null&&!s.cancelAtPeriodEnd)return "free";
 if(!Number.isFinite(end)||end<=t||end<=start)return null;
 return s.plan;
}
/** Server adapter must use authenticated session and trusted storage. No client claims accepted. */
export async function verifyAccess(authority:Authority,request:{resourceId:string;action:Action},now=new Date()):Promise<Decision>{
 try{
 const account=await authority.sessionAccount();if(!account)return deny("authentication_required");
 const resource=await authority.resource(request.resourceId);if(!resource||resource.id!==request.resourceId)return deny("resource_missing");
 const memberships=await authority.memberships(account,resource.scopeId);
 const subscription=await authority.subscription(resource.scopeId);
 const plan=currentPlan(subscription,resource.scopeId,now);
 if(!plan)return deny("subscription_unavailable");
 if((resource.scopeKind==="family"&&plan!=="family")||(resource.scopeKind==="school"&&plan!=="school"))return deny("workspace_plan_mismatch");
 for(const m of memberships){
 if(m.accountId!==account||m.scopeId!==resource.scopeId||m.scopeKind!==resource.scopeKind||m.status!=="active")continue;
 const relationshipVerified=await authority.relationship(account,resource,request.action,m);
 const result=evaluateMembershipPolicy({actorId:account,membership:m,resourceScopeId:resource.scopeId,resourceScopeKind:resource.scopeKind,action:request.action,plan,relationshipVerified});
 if(result.allowed)return result;
 }
 return deny("access_denied");
 }catch{return deny("authority_unavailable");}
}
/** Advisory capacity check; actual insertion must use a locked transaction. */
export function canAllocateSeat(s:Subscription,scopeId:string,occupied:number,now=new Date()):boolean{
 const plan=currentPlan(s,scopeId,now);
 if(!Number.isSafeInteger(occupied)||occupied<0)return false;
 const limit=plan==="family"?5:plan==="school"?s.seatLimit:null;
 return typeof limit==="number"&&Number.isSafeInteger(limit)&&limit>0&&occupied<limit;
}
