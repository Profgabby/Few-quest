import Link from "next/link";
import {notFound} from "next/navigation";
import {isLocale} from "@/lib/i18n";
import {StudioShell,Notice} from "@/components/storyverse/studio-shell";
export default async function Page({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();
 return <StudioShell locale={locale} title="My StoryVerse Bookshelf" eyebrow="STORYVERSE · PERSONAL LIBRARY PREVIEW">
 <Notice>Device-local prototype. No account, paid entitlement, or manuscript download is enabled.</Notice>
 <div className="sv-grid" style={{gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))"}}>
 <article className="sv-card" style={{padding:24}}><h2>Online Library</h2><p>Explore existing editorial reading previews.</p><Link href={`/${locale}/storyverse/library`}>Explore stories →</Link></article>
 <article className="sv-card" style={{padding:24}}><h2>My Offline Library</h2><p>Manage downloaded test books, resume saved scenes and view device-local reading progress.</p><a href="/storyverse-offline/index.html">Open offline bookshelf →</a></article>
 <article className="sv-card" style={{padding:24}}><h2>Reading Dashboard</h2><p>Return to the existing StoryVerse reading dashboard.</p><Link href={`/${locale}/storyverse/dashboard`}>My Dashboard →</Link></article>
 </div><p>Offline progress is stored separately in this browser. Account synchronization and cross-device reading history are not available.</p>
 </StudioShell>;
}