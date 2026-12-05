import Link from "next/link";
import {notFound} from "next/navigation";
import {isLocale} from "@/lib/i18n";
import {StudioShell,Notice} from "@/components/storyverse/studio-shell";

import {CurrencyPlans} from "@/components/storyverse/currency-plans";
export default async function Page({params}:{params:Promise<{locale:string}>}) {
 const {locale}=await params;if(!isLocale(locale))notFound();
 return <StudioShell locale={locale} title="Reading Plans" eyebrow="STORYVERSE · PRICING PROTOTYPE">
 <Notice>Development-only pricing preview. No subscriptions, checkout, paid entitlements or account upgrades are active. Prices are research hypotheses, not offers.</Notice>
 <p className="sv-lead">Choose how you might read, listen, learn and create. Final plans will depend on reader feedback, approved content and sustainable operating costs.</p>
 <CurrencyPlans/>
 <section className="sv-panel"><h2>Access with or without internet</h2><p>Online reading will support discovery, account services and live learning. Selected approved and licensed books may be downloadable for offline reading when that feature is implemented. Offline access is not yet available.</p></section>
 <p><Link href={`/${locale}/storyverse/ecosystem`}>Explore the StoryVerse services →</Link></p>
 </StudioShell>;
}