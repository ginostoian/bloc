import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CookieConsent } from "@/components/cookie-consent";
import { isLocale, locales } from "@/lib/i18n";
import "../globals.css";
import { pageMetadata } from "@/lib/seo";
import { fontVars } from "../fonts";
import { Reveal } from "@/components/motion";

// Marks the page as motion-ready before first paint, so scroll reveals never flash. Falls back to showing everything if hydration stalls.
const revealBoot = "document.documentElement.classList.add('rv');setTimeout(function(){if(!window.__rvok)document.documentElement.classList.add('rv-all')},4000)";
export function generateStaticParams(){return locales.map(locale=>({locale}))}
export async function generateMetadata({params}:{params:Promise<{locale:string}>}):Promise<Metadata>{const {locale}=await params;return {...pageMetadata(locale==="en"?"en":"ro","",locale==="en"?"Bloc | Websites, SEO and AI search":"Bloc | Site-uri, SEO și căutare AI",locale==="en"?"Websites, SEO, AI search and automation for businesses that want customers.":"Site-uri, SEO, căutare AI și automatizări pentru afaceri care vor clienți."),applicationName:"Bloc",authors:[{name:"Bloc"}],creator:"Bloc",formatDetection:{telephone:false}}}
export const viewport:Viewport={themeColor:"#000000",colorScheme:"dark"};
export default async function LocaleLayout({children,params}:{children:React.ReactNode;params:Promise<{locale:string}>}){const {locale}=await params;if(!isLocale(locale))notFound();return <html lang={locale} className={fontVars} suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:revealBoot}}/></head><body><SiteHeader locale={locale}/><main id="main">{children}</main><SiteFooter locale={locale}/><CookieConsent locale={locale}/><Reveal/></body></html>}
