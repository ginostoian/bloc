"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import type { MapsPlace, MapsResult } from "@/lib/maps";

const FREE_FIXES = 2;

export function MapsTool({ locale, enabled }: { locale: Locale; enabled: boolean }) {
  const ro = locale === "ro";
  const fmt = (n: number) => new Intl.NumberFormat(ro ? "ro-RO" : "en-GB").format(n);
  const [name, setName] = useState(""), [keyword, setKeyword] = useState("");
  const [state, setState] = useState<"idle" | "running" | "error">("idle");
  const [error, setError] = useState("");
  const [data, setData] = useState<MapsResult | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const errors: Record<string, string> = ro ? {
    not_found: "Nu am găsit firma în Google Maps. Încearcă numele exact din profil, plus orașul.",
    rate_limited: "Ai făcut deja câteva verificări. Mai încearcă peste o oră.",
    quota: "Am atins limita de verificări pentru azi. Revino mâine sau scrie-ne și facem verificarea manual.",
    not_configured: "Verificatorul nu este încă activ.",
    invalid_fields: "Completează numele firmei și o căutare de cel puțin 3 litere."
  } : {
    not_found: "We could not find the business on Google Maps. Try the exact profile name plus the town.",
    rate_limited: "You have already run a few checks. Try again in an hour.",
    quota: "We have reached today's check limit. Come back tomorrow or message us and we'll check it by hand.",
    not_configured: "The checker is not active yet.",
    invalid_fields: "Enter the business name and a search of at least 3 letters."
  };

  async function run(placeId?: string) {
    setState("running"); setError("");
    try {
      const res = await fetch("/api/audit/maps", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, keyword, placeId, locale }) });
      const body = await res.json();
      if (!res.ok) { setError(errors[body.error] || (ro ? "Google nu a răspuns. Mai încearcă o dată." : "Google did not respond. Please try again.")); setState("error"); return; }
      setData(body); setState("idle");
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch {
      setError(ro ? "Conexiunea a eșuat. Mai încearcă o dată." : "The connection failed. Please try again."); setState("error");
    }
  }

  if (!enabled) return <div className="panel alt">
    <div className="meta accent">{ro ? "În curând" : "Coming soon"}</div>
    <h3>{ro ? "Verificatorul Google Maps se activează în curând." : "The Google Maps check goes live soon."}</h3>
    <p>{ro ? "Până atunci, îți verificăm profilul manual, gratuit, și îți trimitem comparația cu primii 3 concurenți." : "Until then, we will check your profile by hand, for free, and send you the comparison with your top 3 competitors."}</p>
    <Link className="btn" style={{ marginTop: 22 }} href={`/${locale}/contact?topic=seo-local`}>{ro ? "Cere verificarea manuală" : "Request a manual check"} →</Link>
  </div>;

  const brief = data ? [
    ro ? "Rezultat din verificatorul Google Maps" : "Result from the Google Maps check",
    `${ro ? "Firmă" : "Business"}: ${data.you.name} (${data.you.address})`,
    `${ro ? "Căutare" : "Search"}: ${data.keyword} — ${data.rank ? `${ro ? "locul" : "position"} ${data.rank}` : (ro ? "nu apare în primele 10" : "not in the top 10")}`,
    `${ro ? "Scor profil" : "Profile score"}: ${data.score}/100`,
    `${ro ? "Recenzii" : "Reviews"}: ${data.you.reviews} (${ro ? "mediana concurenților" : "competitor median"} ${data.medianReviews})`
  ].join("\n") : "";

  const row = (label: string, get: (p: MapsPlace) => string, better?: (p: MapsPlace) => boolean) => data ? <tr>
    <th scope="row">{label}</th>
    {[data.you, ...data.competitors].map((p, i) => <td key={p.id} className={i === 0 && better && !better(p) ? "weak" : ""}>{get(p)}</td>)}
  </tr> : null;
  const yes = (b: boolean) => (b ? "✓" : "—");

  return <div>
    <form className="maps-form" onSubmit={e => { e.preventDefault(); run(); }}>
      <label className="field-line"><span>{ro ? "Numele firmei și orașul" : "Business name and town"}</span><input value={name} onChange={e => setName(e.target.value)} placeholder={ro ? "Clinica Veterinară Exemplu, Cluj-Napoca" : "Example Vet Clinic, Cluj-Napoca"} required maxLength={120} /></label>
      <label className="field-line"><span>{ro ? "Ce caută clienții tăi" : "What your customers search for"}</span><input value={keyword} onChange={e => setKeyword(e.target.value)} placeholder={ro ? "veterinar Cluj" : "vet Cluj"} required minLength={3} maxLength={80} /></label>
      <button className="btn" type="submit" disabled={state === "running"}>{state === "running" ? (ro ? "Verificăm…" : "Checking…") : (ro ? "Verifică gratuit" : "Check for free")} →</button>
    </form>
    <p className="meta" style={{ marginTop: 14 }}>{ro ? "Date publice din Google · ~10 secunde · fără cont" : "Public Google data · ~10 seconds · no account"}</p>
    {state === "error" ? <p role="alert" className="audit-error">{error}</p> : null}

    {data ? <div className="maps-result" ref={resultRef}>
      <div className="maps-head">
        <div>
          <div className="meta">{ro ? "Scorul profilului" : "Profile score"}</div>
          <div className="calc-figure est-figure">{data.score}<span className="muted">/100</span></div>
        </div>
        <div>
          <h3 className="maps-name">{data.you.name}</h3>
          <p className="body">{data.you.address}{data.you.category ? ` · ${data.you.category}` : ""}</p>
          <p className="body">{ro ? "Poziția în hartă pentru" : "Map position for"} „{data.keyword}”: <strong className="ink">{data.rank ? `#${data.rank}` : (ro ? "nu apare în primele 10" : "not in the top 10")}</strong></p>
          {data.candidates.length ? <p className="body maps-alt">{ro ? "Nu e firma ta?" : "Not your business?"} {data.candidates.map(c => <button key={c.id} type="button" className="link-arrow" onClick={() => run(c.id)}>{c.name}</button>)}</p> : null}
        </div>
      </div>

      {data.competitors.length ? <div className="maps-table-wrap"><table className="maps-table">
        <thead><tr><th scope="col"><span className="sr-only">{ro ? "Criteriu" : "Measure"}</span></th><th scope="col" className="you">{ro ? "Tu" : "You"}</th>{data.competitors.map((c, i) => <th scope="col" key={c.id}>#{i + 1} {c.name}</th>)}</tr></thead>
        <tbody>
          {row(ro ? "Notă" : "Rating", p => (p.rating === null ? "—" : p.rating.toLocaleString(ro ? "ro-RO" : "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 })), p => (p.rating ?? 0) >= 4.5)}
          {row(ro ? "Recenzii" : "Reviews", p => fmt(p.reviews), p => p.reviews >= data.medianReviews)}
          {row(ro ? "Fotografii" : "Photos", p => (p.photos >= 10 ? "10+" : String(p.photos)), p => p.photos >= 10)}
          {row(ro ? "Program" : "Hours", p => yes(p.hours), p => p.hours)}
          {row(ro ? "Site" : "Website", p => yes(p.website), p => p.website)}
          {row(ro ? "Telefon" : "Phone", p => yes(p.phone), p => p.phone)}
        </tbody>
      </table></div> : null}

      <div className="meta eyebrow" style={{ marginTop: 44 }}>{ro ? `Ce să repari (${data.fixes.length})` : `What to fix (${data.fixes.length})`}</div>
      {data.fixes.length ? <ul className="issue-list">{data.fixes.slice(0, FREE_FIXES).map(f => <li key={f.id} className="fail"><span className="pill">{ro ? "De reparat" : "Fix"}</span><div><strong>{f.title}</strong><p>{f.text}</p></div></li>)}</ul>
        : <p className="body">{ro ? "Profilul arată foarte bine. Următorul pas este să rămâi acolo: recenzii constante și postări lunare." : "Your profile looks very good. The next step is staying there: steady reviews and monthly posts."}</p>}
      {data.fixes.length > FREE_FIXES ? <div className="panel alt" style={{ marginTop: 22 }}>
        <div className="meta accent">{ro ? (data.fixes.length - FREE_FIXES === 1 ? "Încă o problemă găsită" : `Încă ${data.fixes.length - FREE_FIXES} probleme găsite`) : `${data.fixes.length - FREE_FIXES} more ${data.fixes.length - FREE_FIXES === 1 ? "issue" : "issues"} found`}</div>
        <h3>{ro ? "Primește planul complet pentru primele 3 din hartă." : "Get the full plan for the map's top 3."}</h3>
        <p>{ro ? "Îți trimitem toate reparațiile, în ordinea impactului, plus ce fac diferit primii trei concurenți. Gratuit, în maximum o zi lucrătoare." : "We send every fix in order of impact, plus what the top three competitors do differently. Free, within one business day."}</p>
        <Link className="btn" style={{ marginTop: 22 }} href={`/${locale}/contact?${new URLSearchParams({ topic: "seo-local", brief, budget: ro ? "Plan lunar" : "Monthly plan" }).toString()}`}>{ro ? "Trimite-mi planul complet" : "Send me the full plan"} →</Link>
      </div> : null}
    </div> : null}
  </div>;
}
