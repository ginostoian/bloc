import type { Metadata } from "next";
import Link from "next/link";
import { breadcrumbSchema, faqSchema, orgRef, pageMetadata, siteUrl, webPageSchema } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { AutomationCalculator } from "@/components/automation-calculator";
import { Faq, FinalCta, PageIntro } from "@/components/ui";
import { isLocale, type Locale } from "@/lib/i18n";

const path = "/calculator-automatizare";
const meta = {
  ro: ["Cât timp pierzi cu muncă manuală? Calculator gratuit | Bloc", "Calculează câte ore și câți bani pierde echipa ta pe emailuri, copiat date, facturi și rapoarte, cât se poate automatiza cu AI și în cât timp se amortizează un pilot."],
  en: ["How much time does manual work cost you? Free calculator | Bloc", "Work out how many hours and how much money your team loses on emails, data entry, invoices and reports, how much AI can automate and how fast a pilot pays for itself."]
};

const faqs: Record<Locale, [string, string][]> = {
  ro: [
    ["Ce sarcini se pot automatiza cu AI?", "Cele repetitive, cu reguli clare: răspunsuri la cereri frecvente, copiatul datelor între aplicații, extragerea datelor din facturi și documente, ofertele din șablon, rapoartele și remindere. Deciziile importante și relația cu clienții rămân la oameni."],
    ["Cât costă o automatizare?", "Un pilot pe un singur proces pornește de la 1.900 € și durează 3 săptămâni. Rularea și mentenanța costă de la 290 € pe lună, plus costul serviciilor AI, de obicei sub 50 € pe lună."],
    ["De ce nu automatizați 100%?", "Pentru că un om verifică tot ce ajunge la clienți. Calculatorul pornește de la 60% ca scenariu realist; poți alege și varianta prudentă, de 40%."],
    ["Ce se întâmplă dacă economia e mai mică?", "Dacă pilotul nu economisește cel puțin 5 ore pe săptămână, nu plătești a doua tranșă. Iar dacă din calcul reiese că nu merită, ți-o spunem direct."]
  ],
  en: [
    ["Which tasks can AI automate?", "Repetitive ones with clear rules: replies to common enquiries, copying data between apps, extracting data from invoices and documents, quotes from templates, reports and reminders. Important decisions and customer relationships stay with people."],
    ["How much does an automation cost?", "A pilot on one process starts at €1,900 and takes 3 weeks. Running and maintenance start at €290 a month, plus AI fees, usually under €50 a month."],
    ["Why not automate 100%?", "Because a person checks everything that reaches customers. The calculator uses 60% as the realistic scenario; you can also pick the cautious 40%."],
    ["What if the saving is smaller?", "If the pilot does not save at least 5 hours a week, you skip the second payment. And if the numbers say it is not worth it, we tell you straight."]
  ]
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : "ro";
  return pageMetadata(locale, path, meta[locale][0], meta[locale][1]);
}

export default async function AutomationCalculatorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : "ro"; const ro = locale === "ro";
  const app = { "@type": "WebApplication", name: ro ? "Calculator de automatizare Bloc" : "Bloc automation calculator", url: `${siteUrl}/${locale}${path}`, applicationCategory: "BusinessApplication", operatingSystem: "Web", isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" }, provider: orgRef };
  return <>
    <JsonLd locale={locale} nodes={[webPageSchema(locale, path, meta[locale][0], meta[locale][1]), app, faqSchema(faqs[locale]), breadcrumbSchema(locale, [[ro ? "AI & Automatizări" : "AI & Automation", "/servicii/ai-automatizari"], [ro ? "Calculator de automatizare" : "Automation calculator", path]])]} />
    <PageIntro locale={locale} crumbs={[[ro ? "AI & Automatizări" : "AI & Automation", `/${locale}/servicii/ai-automatizari`], [ro ? "Calculator" : "Calculator"]]} title={ro ? "Câte ore pierde echipa ta pe muncă manuală?" : "How many hours does your team lose to manual work?"} accent={ro ? "muncă manuală?" : "manual work?"} text={ro ? "Mută cursoarele pe cifrele voastre. Vezi câte ore și câți bani se duc lunar pe sarcini repetitive, cât se poate automatiza și în cât timp se amortizează un pilot. Fără cont și fără email." : "Move the sliders to your own numbers. See how many hours and how much money go on repetitive work each month, how much can be automated and how fast a pilot pays for itself. No account, no email."} />
    <section className="shell section-tight" style={{ paddingTop: 0 }}>
      <AutomationCalculator locale={locale} />
    </section>
    <section className="shell section">
      <p className="body">{ro ? "Vrei să vezi ce include un pilot?" : "Want to see what a pilot includes?"} <Link className="link-arrow" href={`/${locale}/servicii/ai-automatizari`}>{ro ? "AI & Automatizări" : "AI & Automation"} →</Link></p>
      <div className="meta eyebrow" style={{ marginTop: 56 }}>FAQ</div>
      <h2 className="display" style={{ marginBottom: 40 }}>{ro ? "Despre automatizare." : "About automation."}</h2>
      <Faq items={faqs[locale]} />
    </section>
    <FinalCta locale={locale} title={ro ? "Alegem împreună primul proces." : "Let's pick the first process together."} text={ro ? "30 de minute, gratuit. Pleci cu procesul care merită automatizat primul și cu o estimare de timp economisit." : "30 minutes, free. You leave with the process worth automating first and an estimate of the time saved."} button={ro ? "Programează discuția" : "Book the call"} href={`/${locale}/contact?topic=ai-automatizari`} />
  </>;
}
