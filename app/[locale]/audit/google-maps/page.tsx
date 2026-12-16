import type { Metadata } from "next";
import Link from "next/link";
import { breadcrumbSchema, faqSchema, orgRef, pageMetadata, siteUrl, webPageSchema } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { MapsTool } from "@/components/maps-tool";
import { Faq, FinalCta, PageIntro } from "@/components/ui";
import { isLocale, type Locale } from "@/lib/i18n";
import { mapsEnabled } from "@/lib/maps";

const path = "/audit/google-maps";
const meta = {
  ro: ["Verificare Google Maps gratuită: tu vs. primii 3 | Bloc", "Compară gratuit profilul tău Google Business cu primii 3 concurenți din hartă: notă, recenzii, fotografii, program și poziția pentru căutarea clienților tăi."],
  en: ["Free Google Maps check: you vs. the top 3 | Bloc", "Compare your Google Business Profile with the top 3 competitors on the map for free: rating, reviews, photos, hours and your position for your customers' search."]
};

const faqs: Record<Locale, [string, string][]> = {
  ro: [
    ["Ce verifică instrumentul?", "Caută profilul tău Google Business și primele rezultate din hartă pentru căutarea pe care o introduci, în jurul adresei tale. Compară nota, numărul de recenzii, fotografiile, programul, site-ul și telefonul și îți arată poziția ta."],
    ["De unde vin datele?", "Din datele publice Google Maps, prin API-ul oficial Google Places. Nu ne conectăm la contul tău și nu modificăm nimic."],
    ["De ce poziția diferă de ce văd eu în Google?", "Rezultatele din hartă depind de locul din care cauți. Noi căutăm în jurul adresei firmei tale, cum ar face un client din apropiere. De pe telefonul tău, din alt cartier, ordinea poate fi alta."],
    ["Cât costă să ajung în primele 3?", "Planul de SEO local pornește de la 290 € pe lună pentru o locație și include profilul complet, sistemul de recenzii, postări lunare și pagini locale pe site. Fără contract lung, cu banii înapoi după prima lună dacă nu ești mulțumit."]
  ],
  en: [
    ["What does the tool check?", "It finds your Google Business Profile and the top map results for the search you enter, around your address. It compares rating, review count, photos, hours, website and phone, and shows your position."],
    ["Where does the data come from?", "From public Google Maps data, through Google's official Places API. We never connect to your account or change anything."],
    ["Why does the position differ from what I see on Google?", "Map results depend on where you search from. We search around your business address, as a nearby customer would. From your phone in another area, the order can differ."],
    ["What does it cost to reach the top 3?", "The local SEO plan starts at €290 a month for one location and covers a complete profile, a review system, monthly posts and local pages on your site. No long contract, money back after the first month if you are not happy."]
  ]
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : "ro";
  return pageMetadata(locale, path, meta[locale][0], meta[locale][1]);
}

export default async function MapsCheckPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : "ro"; const ro = locale === "ro";
  const app = { "@type": "WebApplication", name: ro ? "Verificare Google Maps Bloc" : "Bloc Google Maps check", url: `${siteUrl}/${locale}${path}`, applicationCategory: "BusinessApplication", operatingSystem: "Web", isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" }, provider: orgRef };
  return <>
    <JsonLd locale={locale} nodes={[webPageSchema(locale, path, meta[locale][0], meta[locale][1]), app, faqSchema(faqs[locale]), breadcrumbSchema(locale, [[ro ? "Audit gratuit" : "Free audit", "/audit"], ["Google Maps", path]])]} />
    <PageIntro locale={locale} crumbs={[[ro ? "Audit gratuit" : "Free audit", `/${locale}/audit`], ["Google Maps"]]} title={ro ? "Cum stai în Google Maps față de primii 3 concurenți?" : "How do you compare with the top 3 on Google Maps?"} accent={ro ? "primii 3 concurenți?" : "the top 3"} text={ro ? "Scrie numele firmei și ce caută clienții tăi. În 10 secunde vezi poziția ta în hartă, nota, recenziile și fotografiile tale lângă ale primilor trei. Fără cont și fără card." : "Enter your business name and what your customers search for. In 10 seconds you see your map position, rating, reviews and photos next to the top three. No account, no card."}>
      <div style={{ marginTop: 40 }}><MapsTool locale={locale} enabled={mapsEnabled()} /></div>
    </PageIntro>
    <section className="shell section">
      <p className="body">{ro ? "Vrei să verifici și site-ul?" : "Want to check your website too?"} <Link className="link-arrow" href={`/${locale}/audit`}>{ro ? "Rulează auditul gratuit" : "Run the free audit"} →</Link></p>
      <div className="meta eyebrow" style={{ marginTop: 56 }}>FAQ</div>
      <h2 className="display" style={{ marginBottom: 40 }}>{ro ? "Despre verificarea Google Maps." : "About the Google Maps check."}</h2>
      <Faq items={faqs[locale]} />
    </section>
    <FinalCta locale={locale} title={ro ? "Vrei să fii tu primul din hartă?" : "Want to be first on the map?"} text={ro ? "Îți spunem ce ar trebui reparat primul și în cât timp se vede diferența. Gratuit, fără obligații." : "We'll tell you what to fix first and how soon you'll see a difference. Free, no obligation."} button={ro ? "Programează discuția gratuită" : "Book the free call"} href={`/${locale}/contact?topic=seo-local`} />
  </>;
}
