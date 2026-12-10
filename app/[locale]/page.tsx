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
            <p className="lead">{ro ? "Îți facem un site rapid care spune clar ce vinzi, apoi te ajutăm să apari acolo unde clienții tăi caută și întreabă: Google, ChatGPT, Perplexity și AI Overviews." : "We build you a fast website that says clearly what you sell, then help you show up where your customers search and ask: Google, ChatGPT, Perplexity and AI Overviews."}</p>
            <p className="body">{ro ? "Preț fix, termene în contract și avansul înapoi dacă prima etapă nu te convinge. Lucrăm cu firme de servicii, clinici, magazine online și B2B din România, UK și Europa." : "Fixed prices, deadlines in the contract and your deposit back if the first stage doesn't convince you. We work with service businesses, clinics, online stores and B2B firms across Romania, the UK and Europe."}</p>
          </div>
          <div className="hero-audit">
            <div className="meta">{ro ? "Curios cum stă site-ul tău? Află în 30 de secunde." : "Curious how your site is doing? Find out in 30 seconds."}</div>
            <AuditStart locale={locale} />
            <div className="hero-audit-foot"><span className="meta">{ro ? "Gratuit · Fără cont · 60+ verificări" : "Free · No sign-up · 60+ checks"}</span><Link className="link-arrow" href={`/${locale}/contact`}>{ro ? "Preferi să vorbești cu un om?" : "Rather talk to a person?"} →</Link></div>
          </div>
        </div>
        <StatStrip locale={locale} />
      </div>
    </section>

    <Ticker items={ro ? ["Preț fix, în scris", "Live în 3–4 săptămâni", "Găsit în Google și ChatGPT", "90+ PageSpeed garantat", "Tot ce construim e al tău", "Avansul înapoi după prima etapă"] : ["Fixed price, in writing", "Live in 3–4 weeks", "Found on Google and ChatGPT", "90+ PageSpeed guaranteed", "Everything we build is yours", "Deposit back after stage one"]} />

    <section className="shell"><PlatformRow locale={locale} /></section>

    <section className="shell section problem">
      <div className="problem-head">
        <Eyebrow>{ro ? "Trei lucruri pe care puțini ți le spun" : "Three things few people will tell you"}</Eyebrow>
        <h2 className="display">{ro ? <>Ai un site. Îți aduce și <em className="serif accent">clienți</em>?</> : <>You have a site. Is it bringing you <em className="serif accent">customers</em>?</>}</h2>
        <PixelMark size={56} className="problem-mark" />
      </div>
      <div className="problem-grid">{(ro ? [
        ["Un redesign nu e o strategie.", "Un site mai frumos, cu aceleași argumente în aceeași ordine, aduce de obicei aceleași rezultate. Aproape mereu, problema e mesajul, nu culorile.", "layers"],
        ["Clienții tăi întreabă AI-ul.", "Tot mai mulți oameni cer o recomandare de la ChatGPT înainte să caute pe Google. Dacă AI-ul nu știe cine ești, nu are cum să te recomande.", "chat"],
        ["Fiecare secundă contează.", "Peste jumătate din vizitatorii de pe mobil pleacă dacă pagina se încarcă în peste 3 secunde. Dacă plătești reclame, o parte din oameni nici nu apucă să-ți vadă oferta.", "bolt"]
      ] : [
        ["A redesign is not a strategy.", "A prettier site with the same arguments in the same order usually brings the same results. The problem is almost always the message, not the colours.", "layers"],
        ["Your customers ask AI.", "More and more people ask ChatGPT for a recommendation before they search Google. If AI doesn't know who you are, it can't recommend you.", "chat"],
        ["Every second counts.", "More than half of mobile visitors leave when a page takes over 3 seconds. If you run ads, some of those people never even see your offer.", "bolt"]
      ]).map(([t, d, icon], i) => <article className="problem-card" key={t}><div><span className="number">0{i + 1}</span><h3>{t}</h3><p>{d}</p></div><PixelIcon name={icon} className="problem-icon" /></article>)}</div>
    </section>

    <section className="statement">
      <div className="shell">
        <p className="statement-text"><span>{ro ? "Un site frumos nu e scopul." : "A beautiful site isn't the goal."}</span> <em className="serif accent">{ro ? "Telefonul care sună este." : "The phone ringing is."}</em></p>
      </div>
    </section>

    <section className="shell section" style={{ paddingTop: 0 }}>
      <Eyebrow>{ro ? "Ce facem" : "What we do"}</Eyebrow>
      <h2 className="display" style={{ maxWidth: 900 }}>{ro ? "Nouă servicii. Un singur scop: mai mulți clienți pentru tine." : "Nine services. One goal: more customers for you."}</h2>
      <p className="lead">{ro ? "Construim site-ul, te ajutăm să fii găsit și avem grijă să rămână în formă. Nu trebuie să le iei pe toate: alegi doar ce rezolvă problema ta. Fiecare serviciu are prețul public." : "We build the site, help you get found and keep it in shape. You don't need all of it: just pick what solves your problem. Every service has a public price."}</p>
      <div style={{ marginTop: 45 }}><ServiceGroups locale={locale} /></div>
    </section>

    <ConversionCalculator locale={locale} />

    <section id="rezultate" className="section">
      <div className="shell">
        <Eyebrow>{ro ? "Rezultate" : "Results"}</Eyebrow>
        <h2 className="display" style={{ maxWidth: 950 }}>{ro ? <>Site-uri live, nu <em className="serif accent">mockup-uri</em> pe Dribbble.</> : <>Live sites, not <em className="serif accent">mockups</em> on Dribbble.</>}</h2>
        <p className="lead">{ro ? "Nu-ți cerem să ne crezi pe cuvânt. Deschide-le pe telefon, verifică viteza, citește textele. Așa arată munca noastră în lumea reală." : "Don't take our word for it. Open them on your phone, check the speed, read the copy. This is what our work looks like in the real world."}</p>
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
      <h2 className="display" style={{ marginBottom: 45 }}>{ro ? "Ce ne întreabă oamenii cel mai des." : "What people ask us most."}</h2>
      <Faq items={homeFaqs[locale]} />
    </section>

    <FinalCta locale={locale} title={ro ? "Hai să vedem împreună ce poate face site-ul tău." : "Let's look at what your site could be doing for you."} text={ro ? "Trimite-ne adresa și două rânduri despre ce vinzi. În maximum o zi lucrătoare îți spunem sincer ce am repara primul, cât durează și cât costă. Fără obligații." : "Send us your URL and two lines about what you sell. Within one business day we'll tell you honestly what we'd fix first, how long it takes and what it costs. No obligation."} button={ro ? "Hai să vorbim 30 de minute" : "Book a 30-minute chat"} />
  </>;
}
