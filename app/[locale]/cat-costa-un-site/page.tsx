import type { Metadata } from "next";
import Link from "next/link";
import { breadcrumbSchema, faqSchema, orgRef, pageMetadata, siteUrl, webPageSchema } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { PriceEstimator } from "@/components/price-estimator";
import { Faq, FinalCta, PageIntro } from "@/components/ui";
import { isLocale, type Locale } from "@/lib/i18n";

const path = "/cat-costa-un-site";
const meta = {
  ro: ["Cât costă un site? Calculator de preț gratuit | Bloc", "Află în 60 de secunde cât costă site-ul, magazinul online sau landing page-ul tău. Prețuri de la 400 €, interval realist, termen de livrare și oferta fixă în 48 de ore."],
  en: ["How much does a website cost? Free price calculator | Bloc", "Find out in 60 seconds what your website, online store or landing page will cost. Prices from €400, a realistic range, a delivery timeline and a fixed quote within 48 hours."]
};

const faqs: Record<Locale, [string, string][]> = {
  ro: [
    ["Cât costă un site de prezentare în 2026?", "La Bloc, un site de prezentare pornește de la 900 € pentru până la 6 pagini, cu texte în română și engleză, design pe măsură și SEO tehnic. Un site de 7–10 pagini, cu blog și programări online, ajunge de obicei la 1.750–2.300 €. Prețul crește cu numărul de pagini, limbile și funcțiile speciale."],
    ["Cât costă un magazin online?", "De la 3.000 € pe Shopify, pentru până la 100 de produse, cu plăți, facturare și curierat integrate. Un catalog mai mare, mai multe limbi, sincronizarea stocurilor sau o platformă construită pe măsură în Next.js cresc prețul."],
    ["Cât de precisă este estimarea?", "Prima cifră este prețul de pornire pentru ce ai ales. Intervalul acoperă conținutul, numărul de revizii și detaliile pe care le aflăm abia după prima discuție. Oferta finală o primești în scris, fixă, în 48 de ore după o discuție de 30 de minute."],
    ["De ce variază prețul unui site?", "Din patru motive: câte pagini sau produse are, în câte limbi este, ce trebuie să facă în plus (programări, cont de client, integrări) și cât de repede îți trebuie. Designul, textele și SEO-ul tehnic sunt incluse de la început."],
    ["Există costuri ascunse?", "Nu. Separat plătești doar domeniul, găzduirea dacă alegi una plătită, abonamentul platformei (de exemplu Shopify) și comisioanele procesatorului de plăți. Ți le spunem în ofertă, înainte să începem."]
  ],
  en: [
    ["How much does a business website cost in 2026?", "At Bloc, a business website starts at €900 for up to 6 pages, with copy in English and Romanian, custom design and technical SEO. A 7–10 page site with a blog and online booking usually lands at €1,750–2,300. The price rises with the number of pages, languages and special features."],
    ["How much does an online store cost?", "From €3,000 on Shopify for up to 100 products, with payments, invoicing and shipping built in. A bigger catalogue, more languages, stock sync or a custom-built Next.js platform increase the price."],
    ["How accurate is the estimate?", "The first figure is the starting price for what you picked. The range covers content, revision rounds and details we only learn after the first call. You get the final, fixed price in writing within 48 hours of a 30-minute call."],
    ["Why do website prices vary?", "For four reasons: how many pages or products, how many languages, what else it needs to do (booking, client logins, integrations) and how soon you need it. Design, copy and technical SEO are included from the start."],
    ["Are there hidden costs?", "No. You only pay separately for your domain, hosting if you choose a paid plan, the platform subscription (for example Shopify) and payment processing fees. We list them in the quote before we start."]
  ]
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : "ro";
  return pageMetadata(locale, path, meta[locale][0], meta[locale][1]);
}

export default async function PriceCalculatorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : "ro"; const ro = locale === "ro";
  const app = { "@type": "WebApplication", name: ro ? "Calculator de preț pentru site-uri Bloc" : "Bloc website price calculator", url: `${siteUrl}/${locale}${path}`, applicationCategory: "BusinessApplication", operatingSystem: "Web", isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" }, provider: orgRef };
  return <>
    <JsonLd locale={locale} nodes={[webPageSchema(locale, path, meta[locale][0], meta[locale][1]), app, faqSchema(faqs[locale]), breadcrumbSchema(locale, [[ro ? "Prețuri" : "Pricing", "/preturi"], [ro ? "Calculator de preț" : "Price calculator", path]])]} />
    <PageIntro locale={locale} crumbs={[[ro ? "Prețuri" : "Pricing", `/${locale}/preturi`], [ro ? "Calculator de preț" : "Price calculator"]]} title={ro ? "Cât costă site-ul tău? Află în 60 de secunde." : "What will your website cost? Find out in 60 seconds."} accent={ro ? "60 de secunde." : "60 seconds."} text={ro ? "Alege ce îți trebuie și vezi pe loc prețul de pornire, un interval realist și termenul de livrare. Fără cont și fără email. Când ești gata, trimiți răspunsurile și primești oferta fixă în 48 de ore." : "Pick what you need and instantly see the starting price, a realistic range and the delivery timeline. No account, no email. When you are ready, send your answers and get a fixed quote within 48 hours."} />
    <section className="shell section-tight" style={{ paddingTop: 0 }}>
      <PriceEstimator locale={locale} />
    </section>
    <section className="shell section">
      <div className="meta eyebrow">{ro ? "Cum calculăm" : "How we calculate"}</div>
      <div className="grid3" style={{ marginTop: 30 }}>{(ro ? [
        ["Pornim de la prețul public", "Landing page de la 400 €, site de prezentare de la 900 €, magazin online de la 3.000 €. Aceleași prețuri ca pe pagina de prețuri."],
        ["Adăugăm doar ce alegi", "Fiecare pagină, limbă sau funcție în plus are prețul ei, afișat lângă opțiune. Nimic nu apare din senin."],
        ["Fixăm prețul în scris", "După o discuție de 30 de minute primești oferta fixă, cu livrabile și termene. Nu se schimbă pe parcurs."]
      ] : [
        ["We start from the public price", "Landing pages from €400, business websites from €900, online stores from €3,000. The same prices as on our pricing page."],
        ["We add only what you pick", "Every extra page, language or feature has its own price, shown next to the option. Nothing appears out of nowhere."],
        ["We fix the price in writing", "After a 30-minute call you get a fixed quote with deliverables and deadlines. It does not change along the way."]
      ]).map(([title, text], i) => <div className="panel" key={title}><span className="number">0{i + 1}</span><h3>{title}</h3><p>{text}</p></div>)}</div>
      <p className="body" style={{ marginTop: 26 }}>{ro ? "Vrei să vezi întâi unde pierde clienți site-ul actual?" : "Want to see where your current site loses customers first?"} <Link className="link-arrow" href={`/${locale}/audit`}>{ro ? "Rulează auditul gratuit" : "Run the free audit"} →</Link></p>
    </section>
    <section className="shell section" style={{ paddingTop: 0 }}>
      <div className="meta eyebrow">FAQ</div>
      <h2 className="display" style={{ marginBottom: 40 }}>{ro ? "Despre prețul unui site." : "About website pricing."}</h2>
      <Faq items={faqs[locale]} />
    </section>
    <FinalCta locale={locale} title={ro ? "Ai o cifră. Vrei oferta fixă?" : "Got a figure. Want the fixed quote?"} text={ro ? "Spune-ne ce ai ales și primești oferta în scris, cu livrabile și termene, în 48 de ore." : "Tell us what you picked and get the quote in writing, with deliverables and deadlines, within 48 hours."} button={ro ? "Cere oferta fixă" : "Get a fixed quote"} />
  </>;
}
