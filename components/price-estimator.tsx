"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import {
  careOptions, identityQuestion, projectTypes, urgencyQuestion,
  RANGE_SPREAD, RUSH_MULTIPLIER, RUSH_TIME, SEO_BUNDLE_DISCOUNT, SEO_FROM,
  type EstimatorQuestion, type ProjectType
} from "@/lib/content/estimator";

type Answers = Record<string, string[]>;

const round50 = (n: number) => Math.round(n / 50) * 50;

const defaults = (type: ProjectType): Answers => {
  const a: Answers = {};
  for (const q of [...type.questions, identityQuestion, urgencyQuestion]) a[q.id] = q.multi ? [] : [q.options[0].id];
  return a;
};

export function budgetBand(locale: Locale, high: number) {
  const ro = locale === "ro";
  if (high < 1500) return ro ? "Sub 1.500 €" : "Under €1,500";
  if (high <= 4000) return ro ? "1.500–4.000 €" : "€1,500–4,000";
  if (high <= 10000) return ro ? "4.000–10.000 €" : "€4,000–10,000";
  return ro ? "Peste 10.000 €" : "€10,000+";
}

export function PriceEstimator({ locale }: { locale: Locale }) {
  const ro = locale === "ro";
  const fmt = (n: number) => new Intl.NumberFormat(ro ? "ro-RO" : "en-GB").format(n);
  const eur = (n: number) => (ro ? `${fmt(n)} €` : `€${fmt(n)}`);

  const [typeId, setTypeId] = useState<ProjectType["id"]>("site");
  const type = projectTypes.find(p => p.id === typeId)!;
  const [answers, setAnswers] = useState<Answers>(() => defaults(type));
  const [care, setCare] = useState("none");
  const [seo, setSeo] = useState(false);

  const questions = [...type.questions, identityQuestion, urgencyQuestion];

  const pickType = (id: ProjectType["id"]) => {
    setTypeId(id);
    setAnswers(defaults(projectTypes.find(p => p.id === id)!));
  };

  const toggle = (q: EstimatorQuestion, id: string) => setAnswers(prev => {
    const cur = prev[q.id] || [];
    if (!q.multi) return { ...prev, [q.id]: [id] };
    return { ...prev, [q.id]: cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id] };
  });

  const result = useMemo(() => {
    let price = type.base;
    let [wMin, wMax] = type.weeks;
    const chosen: { q: EstimatorQuestion; labels: string[] }[] = [];
    for (const q of questions) {
      const picked = q.options.filter(o => (answers[q.id] || []).includes(o.id));
      for (const o of picked) { price += o.add; wMin += o.weeks || 0; wMax += o.weeks || 0; }
      chosen.push({ q, labels: picked.map(o => o.label[locale]) });
    }
    const rush = (answers.urgency || [])[0] === "rush";
    if (rush) { price *= RUSH_MULTIPLIER; wMin = Math.max(1, Math.ceil(wMin * RUSH_TIME)); wMax = Math.max(wMin, Math.ceil(wMax * RUSH_TIME)); }
    const discount = seo ? Math.round(price * SEO_BUNDLE_DISCOUNT / 10) * 10 : 0;
    const low = round50(price - discount);
    const high = round50((price - discount) * RANGE_SPREAD);
    const monthly = (careOptions.find(c => c.id === care)?.monthly || 0) + (seo ? SEO_FROM : 0);
    return { low, high, wMin, wMax, discount, monthly, chosen, rush };
  }, [answers, care, seo, type, questions, locale]);

  const weeksText = result.wMin === result.wMax
    ? `${result.wMin} ${ro ? (result.wMin === 1 ? "săptămână" : "săptămâni") : (result.wMin === 1 ? "week" : "weeks")}`
    : `${result.wMin}–${result.wMax} ${ro ? "săptămâni" : "weeks"}`;

  const brief = [
    ro ? "Estimare din configuratorul de preț" : "Estimate from the price configurator",
    `${ro ? "Proiect" : "Project"}: ${type.label[locale]}`,
    ...result.chosen.map(c => `${c.q.title[locale].replace(/\?$/, "")}: ${c.labels.length ? c.labels.join(", ") : "-"}`),
    `${ro ? "După lansare" : "After launch"}: ${careOptions.find(c => c.id === care)!.label[locale]}`,
    seo ? (ro ? "Vreau și 3 luni de SEO (–10% la proiect)" : "I also want 3 months of SEO (10% off the project)") : "",
    `${ro ? "Estimare" : "Estimate"}: ${eur(result.low)}–${eur(result.high)}, ${weeksText}`
  ].filter(Boolean).join("\n");

  const contactHref = `/${locale}/contact?${new URLSearchParams({ topic: type.service, brief, budget: budgetBand(locale, result.high) }).toString()}`;

  return <div className="est">
    <div className="est-steps">
      <fieldset className="est-step">
        <legend><span className="meta">01</span>{ro ? "Ce construim?" : "What are we building?"}</legend>
        <div className="est-options three">{projectTypes.map(p =>
          <button key={p.id} type="button" className="est-opt" aria-pressed={p.id === typeId} onClick={() => pickType(p.id)}>
            <strong>{p.label[locale]}</strong><span>{p.hint[locale]}</span><em>{ro ? "de la" : "from"} {eur(p.base)}</em>
          </button>)}
        </div>
      </fieldset>

      {questions.map((q, i) => <fieldset className="est-step" key={`${type.id}-${q.id}`}>
        <legend><span className="meta">{String(i + 2).padStart(2, "0")}</span>{q.title[locale]}{q.multi ? <span className="est-multi">{ro ? "Alege oricâte" : "Pick any"}</span> : null}</legend>
        <div className="est-options">{q.options.map(o => {
          const on = (answers[q.id] || []).includes(o.id);
          const extra = q.id === "urgency" && o.id === "rush" ? "+25%" : o.add ? `+${eur(o.add)}` : (ro ? "inclus" : "included");
          return <button key={o.id} type="button" className="est-opt" aria-pressed={on} onClick={() => toggle(q, o.id)}>
            <strong>{o.label[locale]}</strong>{o.hint ? <span>{o.hint[locale]}</span> : null}<em>{extra}</em>
          </button>;
        })}</div>
      </fieldset>)}

      <fieldset className="est-step">
        <legend><span className="meta">{String(questions.length + 2).padStart(2, "0")}</span>{ro ? "După lansare" : "After launch"}</legend>
        <div className="est-options">{careOptions.map(c =>
          <button key={c.id} type="button" className="est-opt" aria-pressed={care === c.id} onClick={() => setCare(c.id)}>
            <strong>{c.label[locale]}</strong><em>{c.monthly ? `${eur(c.monthly)} / ${ro ? "lună" : "month"}` : "—"}</em>
          </button>)}
          <button type="button" className="est-opt" aria-pressed={seo} onClick={() => setSeo(!seo)}>
            <strong>{ro ? "Vreau și 3 luni de SEO" : "Add 3 months of SEO"}</strong><span>{ro ? "Primești 10% reducere la proiect" : "You get 10% off the project"}</span><em>{ro ? `de la ${eur(SEO_FROM)} / lună` : `from ${eur(SEO_FROM)} / month`}</em>
          </button>
        </div>
      </fieldset>
    </div>

    <aside className="panel est-summary" id="estimare" aria-live="polite">
      <div className="meta">{ro ? "Estimarea ta" : "Your estimate"}</div>
      <div className="calc-figure est-figure">{eur(result.low)}</div>
      <p className="body est-range">{ro ? "Interval realist" : "Realistic range"}: <strong className="ink tnum">{eur(result.low)}–{eur(result.high)}</strong></p>
      <p className="body">{ro ? "Termen" : "Timeline"}: <strong className="ink">{weeksText}</strong>{result.rush ? (ro ? " (urgent)" : " (rush)") : ""}</p>
      {result.discount ? <p className="body">{ro ? "Reducere pachet SEO" : "SEO bundle discount"}: <strong className="ink">−{eur(result.discount)}</strong></p> : null}
      {result.monthly ? <p className="body">{ro ? "Lunar, după lansare" : "Monthly, after launch"}: <strong className="ink">{ro ? "de la" : "from"} {eur(result.monthly)}</strong></p> : null}
      <div className="rule" style={{ margin: "24px 0" }} />
      <div className="meta">{ro ? "Inclus în preț" : "Included in the price"}</div>
      <ul className="est-included">{type.included.map(x => <li key={x.en}>{x[locale]}</li>)}</ul>
      <Link className="btn" href={contactHref}>{ro ? "Primește oferta fixă în 48 de ore" : "Get a fixed quote in 48 hours"} →</Link>
      <p className="body est-note">{ro ? "Estimare orientativă. Prețul final îl primești în scris după o discuție de 30 de minute și nu se schimbă pe parcurs. Răspunsurile tale ajung direct în formular." : "An indicative estimate. You get the final price in writing after a 30-minute call, and it does not change along the way. Your answers go straight into the form."}</p>
    </aside>
    <a className="est-bar" href="#estimare"><span className="meta">{ro ? "Estimare" : "Estimate"}</span><strong className="tnum">{eur(result.low)}–{eur(result.high)}</strong><span aria-hidden="true">↓</span></a>
  </div>;
}
