/** SV-M3.2 policy foundation. Pure policy evaluation, NOT an authentication boundary.
 * Call only with server-verified identity, membership and resource relationships.
 * No production routes are wired to this module.
 */
import {planIncludes,type StoryVersePlan,type StoryVerseCapability,type StoryVerseRole} from "./entitlements";
export type MembershipRole=StoryVerseRole|"author"|"platform_admin";
export type ScopeKind="personal"|"family"|"school"|"publisher";
export type Membership={accountId:string;scopeId:string;scopeKind:ScopeKind;role:MembershipRole;status:"active"|"invited"|"suspended"|"revoked"};
export type Action="read_free"|"read_premium"|"download_selected"|"manage_family"|"view_guardian_report"|"assign_classwork"|"view_teacher_report"|"manage_school"|"write_private"|"review_editorial"|"publish"|"manage_platform";
type Rule={roles:readonly MembershipRole[];scopes:readonly ScopeKind[];capability?:StoryVerseCapability;relationship:boolean};
const RULES:Record<Action,Rule>={
 read_free:{roles:["reader","guardian","teacher"],scopes:["personal","family","school"],capability:"read_free",relationship:true},
 read_premium:{roles:["reader","guardian","teacher"],scopes:["personal","family","school"],capability:"read_premium",relationship:true},
 download_selected:{roles:["reader","guardian","teacher"],scopes:["personal","family","school"],capability:"offline_selected",relationship:true},
 manage_family:{roles:["guardian"],scopes:["family"],capability:"family_profiles",relationship:true},
 view_guardian_report:{roles:["guardian"],scopes:["family"],capability:"guardian_reports",relationship:true},
 assign_classwork:{roles:["teacher"],scopes:["school"],capability:"classroom_assignments",relationship:true},
 view_teacher_report:{roles:["teacher"],scopes:["school"],capability:"teacher_reports",relationship:true},
 manage_school:{roles:["school_admin"],scopes:["school"],relationship:true},
 write_private:{roles:["reader","author","guardian"],scopes:["personal","family"],capability:"private_drafts",relationship:true},
 review_editorial:{roles:["editor"],scopes:["publisher"],relationship:true},
 publish:{roles:["publisher_admin"],scopes:["publisher"],relationship:true},
 manage_platform:{roles:["platform_admin"],scopes:["publisher"],relationship:true}
};
export type PolicyInput={actorId:string;membership:Membership;resourceScopeId:string;resourceScopeKind:ScopeKind;action:Action;plan:StoryVersePlan;relationshipVerified:boolean};
export type Decision={allowed:boolean;reason:string};
export function evaluateMembershipPolicy(input:PolicyInput):Decision{
 const {actorId,membership:m,resourceScopeId,resourceScopeKind,action,plan,relationshipVerified}=input;
 const deny=(reason:string):Decision=>({allowed:false,reason});
 if(!actorId||!m||m.accountId!==actorId||m.status!=="active")return deny("inactive_or_unverified_membership");
 if(!resourceScopeId||m.scopeId!==resourceScopeId||m.scopeKind!==resourceScopeKind)return deny("scope_mismatch");
 if(!Object.prototype.hasOwnProperty.call(RULES,action))return deny("unknown_action");
 const rule=RULES[action];
 if(!rule.roles.includes(m.role)||!rule.scopes.includes(m.scopeKind))return deny("role_or_scope_denied");
 if(rule.relationship&&!relationshipVerified)return deny("resource_relationship_required");
 if(!["free","plus","family","school"].includes(plan))return deny("unknown_plan");
 if(rule.capability&&!planIncludes(plan,rule.capability))return deny("plan_capability_missing");
 return {allowed:true,reason:"policy_match_only"};
}
