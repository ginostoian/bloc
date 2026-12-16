"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";

type Task = { id: string; ro: string; en: string; hintRo: string; hintEn: string; hours: number };

/** Hours per week, for the whole team. Defaults reflect a typical 5–15 person service business. */
const tasks: Task[] = [
  { id: "email", ro: "Răspunsuri la emailuri și cereri repetitive", en: "Replying to repetitive emails and enquiries", hintRo: "Prețuri, disponibilitate, întrebări frecvente", hintEn: "Prices, availability, common questions", hours: 5 },
  { id: "data", ro: "Copiat date între aplicații și Excel", en: "Copying data between apps and spreadsheets", hintRo: "Comenzi, clienți, stocuri, CRM", hintEn: "Orders, customers, stock, CRM", hours: 4 },
  { id: "docs", ro: "Facturi și documente de procesat", en: "Processing invoices and documents", hintRo: "Extras date, verificat, arhivat", hintEn: "Extracting, checking, filing", hours: 3 },
  { id: "quotes", ro: "Oferte și contracte din șablon", en: "Quotes and contracts from templates", hintRo: "Completat manual, trimis, urmărit", hintEn: "Filled in by hand, sent, chased", hours: 3 },
  { id: "reports", ro: "Rapoarte și centralizări", en: "Reports and roll-ups", hintRo: "Vânzări, ore, campanii", hintEn: "Sales, hours, campaigns", hours: 2 },
  { id: "followup", ro: "Follow-up, programări și remindere", en: "Follow-ups, bookings and reminders", hintRo: "Telefoane, SMS-uri, emailuri", hintEn: "Calls, texts, emails", hours: 2 }
];

const scenarios = [
  { id: "careful", ro: "Prudent", en: "Cautious", share: 0.4 },
  { id: "realistic", ro: "Realist", en: "Realistic", share: 0.6 },
  { id: "ambitious", ro: "Ambițios", en: "Ambitious", share: 0.75 }
];

const PILOT = 1900, RUNNING = 290, API = 50, WEEKS_PER_MONTH = 4.33, GUARANTEE_HOURS = 5;

export function AutomationCalculator({ locale }: { locale: Locale }) {
  const ro = locale === "ro";
  const fmt = (n: number) => new Intl.NumberFormat(ro ? "ro-RO" : "en-GB").format(Math.round(n));
  const eur = (n: number) => (ro ? `${fmt(n)} €` : `€${fmt(n)}`);

  const [hours, setHours] = useState<Record<string, number>>(() => Object.fromEntries(tasks.map(t => [t.id, t.hours])));
  const [rate, setRate] = useState(ro ? 10 : 25);
  const [scenario, setScenario] = useState("realistic");
  const share = scenarios.find(s => s.id === scenario)!.share;

  const r = useMemo(() => {
    const weekly = tasks.reduce((a, t) => a + hours[t.id], 0);
    const savedWeek = weekly * share;
    const savedMonth = savedWeek * WEEKS_PER_MONTH;
    const moneyMonth = savedMonth * rate;
    const top = [...tasks].sort((a, b) => hours[b.id] - hours[a.id])[0];
    const topSavedWeek = hours[top.id] * share;
    const topNet = topSavedWeek * WEEKS_PER_MONTH * rate - RUNNING - API;
    const payback = topNet > 0 ? PILOT / topNet : null;
    const breakEvenWeek = Math.ceil((RUNNING + API) / (rate * share * WEEKS_PER_MONTH));
    return { weekly, savedWeek, savedMonth, moneyMonth, top, topSavedWeek, topNet, payback, breakEvenWeek };
  }, [hours, rate, share]);

  const brief = [
    ro ? "Estimare din calculatorul de automatizare" : "Estimate from the automation calculator",
    ...tasks.filter(t => hours[t.id] > 0).map(t => `${ro ? t.ro : t.en}: ${hours[t.id]} ${ro ? "ore/săpt." : "h/week"}`),
    `${ro ? "Cost pe oră" : "Hourly cost"}: ${eur(rate)}`,
    `${ro ? "Ore recuperabile" : "Recoverable hours"}: ~${fmt(r.savedMonth)} ${ro ? "pe lună" : "a month"} (${ro ? scenarios.find(s => s.id === scenario)!.ro.toLowerCase() : scenarios.find(s => s.id === scenario)!.en.toLowerCase()})`,
    `${ro ? "Vreau un pilot pentru" : "I'd like a pilot for"}: ${ro ? r.top.ro : r.top.en}`
  ].join("\n");
  const contactHref = `/${locale}/contact?${new URLSearchParams({ topic: "ai-automatizari", brief, budget: ro ? "1.500–4.000 €" : "€1,500–4,000" }).toString()}`;

  return <div className="est">
    <div className="est-steps">
      <fieldset className="est-step">
        <legend><span className="meta">01</span>{ro ? "Câte ore pe săptămână merg pe…" : "Hours a week your team spends on…"}</legend>
        <p className="body" style={{ margin: "-6px 0 22px" }}>{ro ? "Adună orele întregii echipe. Dacă trei colegi fac câte 2 ore, pune 6." : "Add up the whole team. If three people spend 2 hours each, enter 6."}</p>
        <div style={{ display: "grid", gap: 26 }}>{tasks.map(t => <label key={t.id}>
          <span className="meta" style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><span>{ro ? t.ro : t.en}</span><span className="tnum ink">{hours[t.id]} {ro ? "ore" : "h"}</span></span>
          <span className="body" style={{ display: "block", fontSize: 14, marginTop: -4 }}>{ro ? t.hintRo : t.hintEn}</span>
          <input className="range" type="range" min={0} max={40} step={1} value={hours[t.id]} onChange={e => setHours(h => ({ ...h, [t.id]: Number(e.target.value) }))} />
        </label>)}</div>
      </fieldset>
      <fieldset className="est-step">
        <legend><span className="meta">02</span>{ro ? "Cât costă o oră de muncă?" : "What does an hour of work cost?"}</legend>
        <label>
          <span className="meta" style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><span>{ro ? "Cost total pe oră, cu taxe" : "Total cost per hour, with taxes"}</span><span className="tnum ink">{eur(rate)}</span></span>
          <input className="range" type="range" min={5} max={60} step={1} value={rate} onChange={e => setRate(Number(e.target.value))} />
        </label>
        <p className="body" style={{ fontSize: 14 }}>{ro ? "Pentru un salariu net de 4.000 lei, costul total pentru firmă este în jur de 8–9 € pe oră." : "Include salary, taxes and overheads, not just the take-home pay."}</p>
      </fieldset>
      <fieldset className="est-step">
        <legend><span className="meta">03</span>{ro ? "Cât din muncă se poate automatiza?" : "How much of it can be automated?"}</legend>
        <div className="est-options three">{scenarios.map(s => <button key={s.id} type="button" className="est-opt" aria-pressed={scenario === s.id} onClick={() => setScenario(s.id)}>
          <strong>{ro ? s.ro : s.en}</strong><em>{Math.round(s.share * 100)}%</em>
        </button>)}</div>
        <p className="body" style={{ fontSize: 14, marginTop: 14 }}>{ro ? "Un om verifică mereu ce pleacă spre clienți, așa că nu automatizăm niciodată 100%. În proiectele noastre, 60% este o țintă realistă." : "A person always checks what goes out to customers, so we never automate 100%. In our projects, 60% is a realistic target."}</p>
      </fieldset>
    </div>

    <aside className="panel est-summary" aria-live="polite">
      <div className="meta">{ro ? "Timp recuperabil" : "Recoverable time"}</div>
      <div className="calc-figure est-figure">{fmt(r.savedMonth)} {ro ? "ore" : "h"}</div>
      <p className="body">{ro ? "pe lună, din" : "a month, out of"} <strong className="ink">{fmt(r.weekly * WEEKS_PER_MONTH)} {ro ? "ore de muncă manuală" : "hours of manual work"}</strong></p>
      <p className="body">{ro ? "Valoare" : "Worth"}: <strong className="ink">{eur(r.moneyMonth)} / {ro ? "lună" : "month"}</strong> ≈ <strong className="ink">{eur(r.moneyMonth * 12)} / {ro ? "an" : "year"}</strong></p>
      <div className="rule" style={{ margin: "24px 0" }} />
      <div className="meta">{ro ? "Unde începem" : "Where we would start"}</div>
      <p className="body"><strong className="ink">{ro ? r.top.ro : r.top.en}</strong>: {ro ? "cel mai mare câștig, cam" : "the biggest win, about"} {fmt(r.topSavedWeek)} {ro ? "ore pe săptămână" : "hours a week"}.</p>
      {r.payback !== null
        ? <p className="body">{ro ? "Un pilot de 1.900 € pe acest proces se amortizează în" : "A €1,900 pilot on this process pays for itself in"} <strong className="ink">{r.payback < 1 ? (ro ? "sub o lună" : "under a month") : `${Math.ceil(r.payback)} ${ro ? (Math.ceil(r.payback) === 1 ? "lună" : "luni") : (Math.ceil(r.payback) === 1 ? "month" : "months")}`}</strong>{ro ? `, inclusiv rularea de 290 €/lună și costul AI. După aceea câștigi net ${eur(r.topNet)} pe lună.` : `, including the €290/month running cost and AI fees. After that you gain ${eur(r.topNet)} a month, net.`}</p>
        : <p className="body">{ro ? `La volumul ăsta, costul lunar al automatizării e mai mare decât economia, deci încă nu merită. Ca să merite, procesul trebuie să ia echipei cel puțin ${r.breakEvenWeek} ore pe săptămână.` : `At this volume, the monthly cost of automation is higher than the saving, so it is not worth it yet. To pay off, the process needs to take your team at least ${r.breakEvenWeek} hours a week.`}</p>}
      {r.topSavedWeek >= GUARANTEE_HOURS ? <p className="body accent">{ro ? "Intră în garanția noastră: dacă pilotul nu economisește 5 ore pe săptămână, nu plătești a doua tranșă." : "Covered by our guarantee: if the pilot does not save 5 hours a week, you skip the second payment."}</p> : null}
      <Link className="btn" href={contactHref}>{ro ? "Discută un pilot gratuit, 30 de minute" : "Book a free 30-minute pilot call"} →</Link>
      <p className="body est-note">{ro ? "Calcul orientativ, pe cifrele tale. Măsurăm timpul real în prima săptămână a pilotului, înainte să construim ceva." : "An indicative calculation using your numbers. We measure the real time in the pilot's first week, before we build anything."}</p>
    </aside>
  </div>;
}
