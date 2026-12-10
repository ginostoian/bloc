import type { Metadata } from "next";
import Link from "next/link";
import { areaServed, breadcrumbSchema, faqSchema, orgRef, pageMetadata, siteUrl, webPageSchema } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { Guarantees, ProjectGrid, StartSteps, priceLabel } from "@/components/sections";
import { Faq, FinalCta, PageIntro } from "@/components/ui";
import { isLocale, type Locale } from "@/lib/i18n";
import { services, type ServiceKey } from "@/lib/content/services";

const path = "/web-design-cluj";

const meta = {
  ro: ["Web design și creare site-uri în Cluj-Napoca | Bloc", "Studio de web design din Cluj-Napoca: site-uri de prezentare de la 2.400 €, magazine online, SEO local și Google Maps. Preț fix, răspuns în 1 zi lucrătoare."],
  en: ["Web design agency in Cluj-Napoca | Bloc", "A web design studio in Cluj-Napoca: business websites from €2,400, online stores, local SEO and Google Maps. Fixed prices, a reply within 1 business day."]
};

const faqs: Record<Locale, [string, string][]> = {
  ro: [
    ["Cât costă un site în Cluj?", "La Bloc, un site de prezentare pornește de la 2.400 €, preț fix, cu texte, SEO tehnic și 90+ PageSpeed garantat, live în 3–4 săptămâni. Un landing page pornește de la 900 €, iar un magazin online de la 4.900 €. Prețul e același oriunde ai fi în țară."],
    ["Lucrați doar cu firme din Cluj?", "Nu. Suntem din Cluj-Napoca, dar lucrăm cu firme din toată România, din Marea Britanie și din restul Europei. Totul se face remote, cu întâlniri video, așa că ritmul e același pentru toți clienții."],
    ["Mă puteți ajuta să apar în Google Maps în Cluj?", "Da. Planul de SEO local, de la 490 €/lună, include optimizarea Google Business Profile, un sistem prin care să ceri recenzii și pagini locale pe site. Primele mișcări apar de obicei în 30 de zile."],
    ["Emiteți factură în lei?", "Da. Emitem factură fiscală pentru fiecare plată, în lei sau în euro, pentru firme din România și din UE."],
    ["Cât de repede putem începe?", "Îți răspundem în maximum o zi lucrătoare, vorbim 30 de minute în aceeași săptămână, iar oferta fixă vine la 48 de ore după discuție. Luăm maximum patru proiecte noi pe lună, așa că îți spunem sincer când putem începe."]
  ],
  en: [
    ["How much does a website cost in Cluj?", "At Bloc, a business website starts at €2,400, fixed, with copy, technical SEO and a guaranteed 90+ PageSpeed score, live in 3–4 weeks. A landing page starts at €900 and an online store at €4,900. The price is the same wherever you are."],
    ["Do you only work with businesses in Cluj?", "No. We're based in Cluj-Napoca, but we work with businesses across Romania, the UK and the rest of Europe. Everything runs remotely, with video calls, so every client gets the same pace."],
    ["Can you help me show up on Google Maps in Cluj?", "Yes. The local SEO plan, from €490/month, covers your Google Business Profile, a simple way to ask for reviews and local pages on your site. The first movement usually shows within 30 days."],
    ["Do you invoice in lei?", "Yes. We issue a proper invoice for every payment, in RON or EUR, for businesses in Romania and the EU."],
    ["How soon can we start?", "We reply within one business day, talk for 30 minutes the same week and send a fixed quote 48 hours after the call. We take on at most four new projects a month, so we'll tell you honestly when we can start."]
  ]
};

const picks: ServiceKey[] = ["web-development", "magazine-online", "seo-local", "mentenanta"];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : "ro";
  return pageMetadata(locale, path, meta[locale][0], meta[locale][1]);
}

export default async function WebDesignCluj({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : "ro"; const ro = locale === "ro";
  const list = services[locale].filter(s => picks.includes(s.slug));
  const service = {
    "@type": "Service",
    "@id": `${siteUrl}/${locale}${path}#service`,
    name: ro ? "Web design în Cluj-Napoca" : "Web design in Cluj-Napoca",
    serviceType: ro ? "Web design și creare site-uri" : "Web design and website development",
    provider: orgRef,
    areaServed: areaServed[0],
    url: `${siteUrl}/${locale}${path}`,
    offers: { "@type": "Offer", price: 2400, priceCurrency: "EUR", url: `${siteUrl}/${locale}/servicii/web-development` }
  };
  return <>
    <JsonLd locale={locale} nodes={[webPageSchema(locale, path, meta[locale][0], meta[locale][1]), service, faqSchema(faqs[locale]), breadcrumbSchema(locale, [[ro ? "Web design Cluj" : "Web design Cluj", path]])]} />
    <PageIntro locale={locale} crumbs={[[ro ? "Web design Cluj" : "Web design Cluj"]]} title={ro ? "Web design în Cluj-Napoca, cu preț fix." : "Web design in Cluj-Napoca, at a fixed price."} accent={ro ? "preț fix." : "fixed price."} text={ro ? "Bloc e un studio web din Cluj-Napoca. Facem site-uri de prezentare, magazine online și SEO local pentru firme din Cluj și din toată țara. Prețurile sunt publice, termenele intră în contract și îți răspundem în maximum o zi lucrătoare." : "Bloc is a web studio in Cluj-Napoca. We build business websites and online stores and handle local SEO for companies in Cluj and across Romania. Prices are public, deadlines go into the contract and we reply within one business day."}>
      <div className="cta-row" style={{ marginTop: 30 }}><Link className="btn" href={`/${locale}/contact?topic=web-development`}>{ro ? "Cere oferta fixă" : "Get a fixed quote"} →</Link><Link className="btn btn-outline" href={`/${locale}/audit`}>{ro ? "Audit gratuit al site-ului" : "Free website audit"}</Link></div>
    </PageIntro>

    <section className="shell section-tight" style={{ paddingTop: 0 }}>
      <div className="answer-box">
        <h2>{ro ? "Cât costă un site în Cluj-Napoca?" : "How much does a website cost in Cluj-Napoca?"}</h2>
        <p>{ro ? "Un site de prezentare făcut de Bloc pornește de la 2.400 €, preț fix, cu texte, SEO tehnic și 90+ PageSpeed garantat, live în 3–4 săptămâni. Un landing page pornește de la 900 €, un magazin online de la 4.900 €, iar SEO local pentru Google Maps de la 490 €/lună." : "A Bloc business website starts at €2,400, fixed, with copy, technical SEO and a guaranteed 90+ PageSpeed score, live in 3–4 weeks. A landing page starts at €900, an online store at €4,900 and local SEO for Google Maps at €490/month."}</p>
      </div>
    </section>

    <section className="shell section">
      <div className="meta eyebrow">{ro ? "Ce facem pentru firmele din Cluj" : "What we do for Cluj businesses"}</div>
      <h2 className="display" style={{ maxWidth: 900 }}>{ro ? "Un site care aduce cereri. Și te pune pe hartă." : "A site that brings enquiries. And puts you on the map."}</h2>
      <div className="service-groups" style={{ marginTop: 40 }}><div className="service-group"><div className="service-group-head"><h3>{ro ? "Pentru Cluj" : "For Cluj"}</h3><p>{ro ? "Cele mai cerute servicii de firmele locale." : "What local businesses ask us for most."}</p></div><div>{list.map(s => <Link className="service-row" key={s.slug} href={`/${locale}/servicii/${s.slug}`}><span className="number">{priceLabel(locale, s.price.from, s.price.unit)}</span><div><h4>{s.name}</h4><p>{s.short}</p></div><span className="row-arrow" aria-hidden="true"><svg viewBox="0 0 12 12" width="22" height="22"><path d="M3 9 9 3M4.2 3H9v4.8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" /></svg></span></Link>)}</div></div></div>
    </section>

    <section className="section">
      <div className="shell">
        <div className="meta eyebrow">{ro ? "Rezultate" : "Results"}</div>
        <h2 className="display" style={{ maxWidth: 900 }}>{ro ? "Site-uri live, pe care le poți deschide acum." : "Live sites you can open right now."}</h2>
        <div style={{ marginTop: 45 }}><ProjectGrid locale={locale} /></div>
      </div>
    </section>

    <Guarantees locale={locale} paper />
    <StartSteps locale={locale} />

    <section className="shell section" style={{ paddingTop: 0 }}>
      <div className="meta eyebrow">FAQ</div>
      <h2 className="display" style={{ marginBottom: 40 }}>{ro ? "Întrebări despre web design în Cluj." : "Questions about web design in Cluj."}</h2>
      <Faq items={faqs[locale]} />
    </section>

    <FinalCta locale={locale} title={ro ? "Ai o firmă în Cluj? Hai să vorbim." : "Running a business in Cluj? Let's talk."} text={ro ? "Trimite-ne adresa site-ului și două rânduri despre ce vinzi. În maximum o zi lucrătoare îți spunem ce am face primul și cât costă. Fără obligații." : "Send us your website and two lines about what you sell. Within one business day we'll tell you what we'd do first and what it costs. No obligation."} button={ro ? "Hai să vorbim 30 de minute" : "Book a 30-minute chat"} />
  </>;
}
