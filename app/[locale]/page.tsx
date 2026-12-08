import Link from "next/link";
import type { Metadata } from "next";
import { faqSchema, pageMetadata, webPageSchema } from "@/lib/seo";
import { ConversionCalculator } from "@/components/conversion-calculator";
import { AuditStart } from "@/components/audit-tool";
import { JsonLd } from "@/components/json-ld";
import { Beliefs, Comparison, FounderNote, Guarantees, PlatformRow, PricingTeaser, ProjectGrid, ServiceGroups, StartSteps, StatStrip } from "@/components/sections";
import { Eyebrow, Faq, FinalCta } from "@/components/ui";
import { PixelField } from "@/components/motion";
import { PixelIcon, PixelMark, Ticker } from "@/components/pixel";
import { isLocale, type Locale } from "@/lib/i18n";
import { homeFaqs } from "@/lib/content/common";

const meta = {
  ro: ["Bloc | Site-uri, SEO și căutare AI care aduc clienți", "Construim site-uri rapide, SEO și optimizare pentru ChatGPT și AI Overviews, cu preț fix și garanție. Site de la 2.400 €, live în 3–4 săptămâni. Audit gratuit în 30 de secunde."],
  en: ["Bloc | Websites, SEO and AI search that bring customers", "We build fast websites, SEO and optimisation for ChatGPT and AI Overviews, with fixed prices and a guarantee. Websites from €2,400, live in 3–4 weeks. Free audit in 30 seconds."]
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : "ro";
  return pageMetadata(locale, "", meta[locale][0], meta[locale][1]);
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : "ro"; const ro = locale === "ro";
  return <>
    <JsonLd locale={locale} nodes={[webPageSchema(locale, "", meta[locale][0], meta[locale][1]), faqSchema(homeFaqs[locale])]} />

    <section className="hero-home">
      <PixelField />
      <div className="shell hero-inner">
        <div className="meta live-dot hero-kicker">{ro ? "Web · SEO · Căutare AI · Automatizări" : "Web · SEO · AI search · Automation"}</div>
        <h1 className="hero-title">
          <span className="line"><span>{ro ? "Fii găsit." : "Get found."}</span></span>
          <span className="line"><span>{ro ? "Fii ales." : "Get chosen."}</span></span>
          <span className="line"><span><em className="serif accent">{ro ? "Fii sunat." : "Get the call."}</em></span></span>
        </h1>
        <div className="hero-split">
          <div className="hero-copy">
            <p className="lead">{ro ? "Construim site-uri rapide care spun clar ce vinzi, apoi te ducem acolo unde întreabă clienții: în Google, ChatGPT, Perplexity și AI Overviews." : "We build fast websites that say clearly what you sell, then put you where buyers ask: Google, ChatGPT, Perplexity and AI Overviews."}</p>
            <p className="body">{ro ? "Preț fix, termene în contract și avansul înapoi dacă nu ești mulțumit după prima etapă. Pentru firme de servicii, clinici, magazine online și B2B din România, UK și Europa." : "Fixed prices, deadlines in the contract and your deposit back if you are not happy after the first stage. For service businesses, clinics, online stores and B2B firms across Romania, the UK and Europe."}</p>
          </div>
          <div className="hero-audit">
            <div className="meta">{ro ? "Vezi în 30 de secunde ce te costă site-ul actual" : "See in 30 seconds what your current site is costing you"}</div>
            <AuditStart locale={locale} />
            <div className="hero-audit-foot"><span className="meta">{ro ? "Gratuit · 60+ verificări · Raport PDF" : "Free · 60+ checks · PDF report"}</span><Link className="link-arrow" href={`/${locale}/contact`}>{ro ? "Sau vorbește cu un om" : "Or talk to a person"} →</Link></div>
          </div>
        </div>
        <StatStrip locale={locale} />
      </div>
    </section>

    <Ticker items={ro ? ["Preț fix, în scris", "Live în 3–4 săptămâni", "Găsit în Google și ChatGPT", "90+ PageSpeed garantat", "Tot ce construim e al tău", "Avansul înapoi după prima etapă"] : ["Fixed price, in writing", "Live in 3–4 weeks", "Found on Google and ChatGPT", "90+ PageSpeed guaranteed", "Everything we build is yours", "Deposit back after stage one"]} />

    <section className="shell"><PlatformRow locale={locale} /></section>

    <section className="shell section problem">
      <div className="problem-head">
        <Eyebrow>{ro ? "Trei lucruri pe care agențiile nu ți le spun" : "Three things agencies will not tell you"}</Eyebrow>
        <h2 className="display">{ro ? <>Ai un site. Dar ai <em className="serif accent">clienți</em> de pe el?</> : <>You have a site. Does it bring <em className="serif accent">customers</em>?</>}</h2>
        <PixelMark size={56} className="problem-mark" />
      </div>
      <div className="problem-grid">{(ro ? [
        ["Redesign-ul nu e o strategie.", "Un site mai frumos, cu aceleași argumente în aceeași ordine, aduce aceleași rezultate. Problema e aproape mereu mesajul, nu culoarea.", "layers"],
        ["Clienții tăi întreabă AI-ul.", "Tot mai mulți cumpărători cer o recomandare de la ChatGPT înainte să caute pe Google. Dacă AI-ul nu te cunoaște, nu te recomandă.", "chat"],
        ["Fiecare secundă te costă.", "Peste jumătate din vizitatorii de pe mobil pleacă dacă pagina durează peste 3 secunde. Plătești reclame pentru oameni care nu văd niciodată oferta.", "bolt"]
      ] : [
        ["A redesign is not a strategy.", "A prettier site with the same arguments in the same order brings the same results. The problem is almost always the message, not the colours.", "layers"],
        ["Your buyers ask AI.", "More and more buyers ask ChatGPT for a recommendation before they search Google. If AI does not know you, it will not recommend you.", "chat"],
        ["Every second costs you.", "More than half of mobile visitors leave when a page takes over 3 seconds. You pay for ads that people never see the offer behind.", "bolt"]
      ]).map(([t, d, icon], i) => <article className="problem-card" key={t}><div><span className="number">0{i + 1}</span><h3>{t}</h3><p>{d}</p></div><PixelIcon name={icon} className="problem-icon" /></article>)}</div>
    </section>

    <section className="statement">
      <div className="shell">
        <p className="statement-text"><span>{ro ? "Un site frumos nu e scopul." : "A beautiful site isn't the goal."}</span> <em className="serif accent">{ro ? "Telefonul care sună este." : "The phone ringing is."}</em></p>
      </div>
    </section>

    <section className="shell section" style={{ paddingTop: 0 }}>
      <Eyebrow>{ro ? "Ce facem" : "What we do"}</Eyebrow>
      <h2 className="display" style={{ maxWidth: 900 }}>{ro ? "Nouă servicii. Un singur scop: mai mulți clienți." : "Nine services. One goal: more customers."}</h2>
      <p className="lead">{ro ? "Construim site-ul, îl facem găsit și îl ținem în formă. Alegi doar piesele care rezolvă problema ta. Fiecare are preț public." : "We build the site, get it found and keep it in shape. You only pick the pieces that solve your problem. Every one has a public price."}</p>
      <div style={{ marginTop: 45 }}><ServiceGroups locale={locale} /></div>
    </section>

    <ConversionCalculator locale={locale} />

    <section id="rezultate" className="section">
      <div className="shell">
        <Eyebrow>{ro ? "Rezultate" : "Results"}</Eyebrow>
        <h2 className="display" style={{ maxWidth: 950 }}>{ro ? <>Site-uri live, nu <em className="serif accent">mockup-uri</em> pe Dribbble.</> : <>Live sites, not <em className="serif accent">mockups</em> on Dribbble.</>}</h2>
        <p className="lead">{ro ? "Deschide-le pe telefon. Așa arată munca noastră în lumea reală, nu într-o prezentare." : "Open them on your phone. This is what our work looks like in the real world, not in a pitch deck."}</p>
        <div style={{ marginTop: 50 }}><ProjectGrid locale={locale} /></div>
        <p style={{ marginTop: 28 }}><Link className="link-arrow" href={`/${locale}/rezultate`}>{ro ? "Vezi poveștile din spatele proiectelor" : "See the stories behind the projects"} →</Link></p>
      </div>
    </section>

    <Beliefs locale={locale} />
    <Comparison locale={locale} />
    <PricingTeaser locale={locale} />
    <Guarantees locale={locale} paper />
    <StartSteps locale={locale} />

    <section className="shell section" style={{ paddingTop: 0 }}><FounderNote locale={locale} /></section>

    <section className="shell section" style={{ paddingTop: 0 }}>
      <Eyebrow>FAQ</Eyebrow>
      <h2 className="display" style={{ marginBottom: 45 }}>{ro ? "Răspunsuri pe șleau." : "Straight answers."}</h2>
      <Faq items={homeFaqs[locale]} />
    </section>

    <FinalCta locale={locale} title={ro ? "Hai să vedem ce te costă site-ul actual." : "Let's see what your current site is costing you."} text={ro ? "Trimite-ne adresa și două rânduri despre ce vinzi. În maximum o zi lucrătoare îți spunem ce am repara primul, cât durează și cât costă." : "Send us your URL and two lines about what you sell. Within one business day we will tell you what we would fix first, how long it takes and what it costs."} button={ro ? "Programează discuția gratuită" : "Book the free call"} />
  </>;
}
