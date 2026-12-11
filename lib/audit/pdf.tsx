import path from "node:path";
import { Document, Font, Link, Page, Path, Rect, StyleSheet, Svg, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { Locale } from "../i18n";
import { categories, type AuditResult, type Status } from "./types";
import { sortByPriority } from "./priority";
import { categoryCopy, checkCopy, gradeFor, impactCopy, statusCopy, tr, verdict } from "./copy";
import { siteUrl } from "../seo";

const fontDir = path.join(process.cwd(), "assets", "fonts");
let registered = false;
function registerFonts() {
  if (registered) return;
  Font.register({ family: "Inter", fonts: [
    { src: path.join(fontDir, "InterTight_400Regular.ttf"), fontWeight: 400 },
    { src: path.join(fontDir, "InterTight_600SemiBold.ttf"), fontWeight: 600 },
    { src: path.join(fontDir, "InterTight_700Bold.ttf"), fontWeight: 700 }
  ] });
  Font.register({ family: "Mono", src: path.join(fontDir, "JetBrainsMono_500Medium.ttf") });
  Font.register({ family: "Serif", src: path.join(fontDir, "InstrumentSerif_400Italic.ttf"), fontStyle: "italic" });
  Font.registerHyphenationCallback(word => [word]);
  registered = true;
}

/*
 * Brand: black, white, electric yellow. Yellow is only ever a fill with black on
 * top (never yellow text on white), so every page stays readable on screen and
 * when printed. Inner pages are white for printing; status colours are darker
 * on white and brighter on black so both pass contrast.
 */
const C = {
  y: "#ffe501", k: "#000000", w: "#ffffff", ink: "#0d0d0c", body: "#3a3a36", muted: "#6e6e68", line: "#e2e2dc", track: "#eeeee9",
  dk2: "#141413", dkLine: "#2a2a27", dkMuted: "#9a9a93"
};
const onLight: Record<Status, string> = { pass: "#18804a", warn: "#9a5b00", fail: "#cc2f25" };
const onDark: Record<Status, string> = { pass: "#3fbf73", warn: "#ff9f1a", fail: "#ff5a4a" };
const statusOf = (n: number): Status => (n >= 80 ? "pass" : n >= 55 ? "warn" : "fail");

const s = StyleSheet.create({
  page: { backgroundColor: C.w, color: C.ink, fontFamily: "Inter", fontSize: 10, paddingTop: 44, paddingBottom: 64, paddingHorizontal: 48 },
  dark: { backgroundColor: C.k, color: C.w, padding: 48 },
  meta: { fontFamily: "Mono", fontSize: 7.5, letterSpacing: 1.3, textTransform: "uppercase", color: C.muted },
  h1: { fontSize: 46, fontWeight: 700, letterSpacing: -1.6, lineHeight: 1 },
  h2: { fontSize: 25, fontWeight: 700, letterSpacing: -0.8, lineHeight: 1.08, marginTop: 10, marginBottom: 10 },
  body: { fontSize: 10, lineHeight: 1.5, color: C.body },
  footer: { position: "absolute", left: 48, right: 48, bottom: 28, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 },
  pill: { fontFamily: "Mono", fontSize: 6.5, letterSpacing: 0.8, textTransform: "uppercase", paddingVertical: 3, paddingHorizontal: 5, color: C.w }
});

/* The Bloc mark: a 3x3 grid of blocks, one missing, the top-right one yellow. */
function Mark({ size = 12, color = C.k }: { size?: number; color?: string }) {
  const c = size / 3, b = c * 0.84, o = c * 0.08;
  const on: [number, number][] = [[0, 0], [1, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]];
  return <Svg width={size} height={size}>{on.map(([x, y]) => <Rect key={`${x}${y}`} x={x * c + o} y={y * c + o} width={b} height={b} fill={color} />)}<Rect x={2 * c + o} y={o} width={b} height={b} fill={C.y} /></Svg>;
}

function Brand({ light }: { light?: boolean }) {
  return <View style={{ flexDirection: "row", alignItems: "center" }}><Mark size={13} color={light ? C.w : C.k} /><Text style={{ marginLeft: 7, fontWeight: 700, fontSize: 14, letterSpacing: -0.6, color: light ? C.w : C.k }}>Bloc</Text></View>;
}

/* Section label: yellow square, mono text. On white the square carries the colour, the text stays dark. */
function Eyebrow({ n, children, light }: { n?: string; children: React.ReactNode; light?: boolean }) {
  return <View style={{ flexDirection: "row", alignItems: "center" }}>
    {n ? <Text style={{ fontFamily: "Mono", fontSize: 7.5, color: light ? C.k : C.y, backgroundColor: light ? C.y : C.k, paddingVertical: 2.5, paddingHorizontal: 5, marginRight: 8 }}>{n}</Text> : <View style={{ width: 6, height: 6, backgroundColor: C.y, marginRight: 8 }} />}
    <Text style={[s.meta, { color: light ? C.dkMuted : C.ink }]}>{children}</Text>
  </View>;
}

/* Score as a row of 20 blocks: the brand's pixel motif, and easy to read at a glance. */
function Blocks({ score, color, width = 220, track = C.track }: { score: number; color: string; width?: number; track?: string }) {
  const n = 20, gap = 2, bw = (width - gap * (n - 1)) / n, filled = Math.round((score / 100) * n);
  return <Svg width={width} height={9}>{Array.from({ length: n }, (_, i) => <Rect key={i} x={i * (bw + gap)} y={0} width={bw} height={9} fill={i < filled ? color : track} />)}</Svg>;
}

function Gauge({ score, size = 150, label }: { score: number; size?: number; label?: string }) {
  const r = size / 2 - 10, cx = size / 2, cy = size / 2;
  const a = Math.max(0.001, Math.min(score, 99.9) / 100) * Math.PI * 2;
  const x = cx + r * Math.sin(a), y = cy - r * Math.cos(a);
  const arc = `M ${cx} ${cy - r} A ${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${x} ${y}`;
  const ring = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r}`;
  return (
    <View style={{ width: size, height: size, position: "relative" }}>
      <Svg width={size} height={size}>
        <Path d={ring} stroke={C.dkLine} strokeWidth={12} fill="none" />
        <Path d={arc} stroke={onDark[statusOf(score)]} strokeWidth={12} fill="none" />
      </Svg>
      <View style={{ position: "absolute", top: 0, left: 0, width: size, height: size, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontSize: size * 0.32, fontWeight: 700, letterSpacing: -2.5, color: C.w }}>{score}</Text>
        {label ? <Text style={[s.meta, { marginTop: 2, color: C.dkMuted }]}>{label}</Text> : null}
      </View>
    </View>
  );
}

/* Decorative block field for the cover: deterministic, so every report looks the same for the same score. */
function CoverField() {
  const cols = 14, rows = 9, cell = 15;
  const rand = (n: number) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const rects: React.ReactNode[] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const d = Math.hypot(x - cols + 2, y - 1.5) / 9; const v = rand(y * cols + x + 1);
    if (v > 0.25 + d * 0.9) rects.push(<Rect key={`${x}-${y}`} x={x * cell} y={y * cell} width={cell - 3} height={cell - 3} fill={C.y} fillOpacity={Math.max(0.12, 1 - d) * (0.45 + v * 0.55)} />);
    else rects.push(<Rect key={`${x}-${y}`} x={x * cell + cell / 2 - 2} y={y * cell + cell / 2 - 2} width={1.5} height={1.5} fill="#ffffff" fillOpacity={0.18} />);
  }
  return <Svg width={cols * cell} height={rows * cell} style={{ position: "absolute", top: 40, right: 40 }}>{rects}</Svg>;
}

function Header({ host, locale }: { host: string; locale: Locale }) {
  return <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: C.line }} fixed>
    <Brand />
    <Text style={s.meta}>{locale === "ro" ? "Audit site" : "Website audit"} · {host}</Text>
  </View>;
}

function Footer({ host }: { host: string }) {
  return (
    <View style={s.footer} fixed>
      <View style={{ flexDirection: "row", alignItems: "center" }}><View style={{ width: 5, height: 5, backgroundColor: C.y, marginRight: 6 }} /><Text style={s.meta}>bloc.ro · {host}</Text></View>
      <Text style={s.meta} render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
    </View>
  );
}

function ReportDocument({ r, name, locale }: { r: AuditResult; name: string; locale: Locale }) {
  const ro = locale === "ro";
  const date = new Intl.DateTimeFormat(ro ? "ro-RO" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(r.fetchedAt));
  const issues = r.checks.filter(c => c.status !== "pass");
  const priorities = sortByPriority(issues).slice(0, 5);
  const failCount = r.checks.filter(c => c.status === "fail").length, warnCount = r.checks.filter(c => c.status === "warn").length, passCount = r.checks.length - failCount - warnCount;
  const firstName = name.split(" ")[0];
  const contactUrl = `${siteUrl}/${locale}/contact?topic=roast&site=${encodeURIComponent(r.host)}`;
  const metrics: [string, string][] = [
    [ro ? "Răspuns server" : "Server response", `${r.metrics.ttfbMs} ms`],
    [ro ? "Încărcare 4G (est.)" : "4G load (est.)", `${r.metrics.est4gSeconds} s`],
    [ro ? "Greutate pagină" : "Page weight", `${(r.metrics.pageWeightKb / 1024).toFixed(2)} MB`],
    [ro ? "Resurse" : "Requests", `${r.metrics.requests}`],
    [ro ? "Cuvinte în HTML" : "Words in HTML", `${r.metrics.wordCount}`],
    [ro ? "Platformă" : "Platform", r.platform || (ro ? "Nedetectată" : "Not detected")]
  ];
  const counts: [string, number, Status][] = [[ro ? "Critice" : "Critical", failCount, "fail"], [ro ? "De îmbunătățit" : "To improve", warnCount, "warn"], [ro ? "În regulă" : "Passing", passCount, "pass"]];

  return (
    <Document title={`${ro ? "Audit site" : "Website audit"} · ${r.host}`} author="Bloc" subject={ro ? "Raport de audit website" : "Website audit report"} creator="Bloc" producer="Bloc" language={locale}>
      {/* Cover: black, the one dark page */}
      <Page size="A4" style={[s.page, s.dark]}>
        <CoverField />
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Brand light />
        </View>
        <Text style={[s.meta, { color: C.dkMuted, marginTop: 6 }]}>{ro ? "Raport de audit" : "Audit report"} · {date}</Text>
        <View style={{ marginTop: 112 }}>
          <Eyebrow light>{ro ? `Pregătit pentru ${name}` : `Prepared for ${name}`}</Eyebrow>
          <Text style={[s.h1, { marginTop: 18 }]}>{ro ? "Cum arată site-ul tău" : "How your website looks"}</Text>
          <Text style={s.h1}>{ro ? "pentru clienți, Google" : "to customers, Google"}</Text>
          <Text style={s.h1}>{ro ? "și " : "and "}<Text style={{ fontFamily: "Serif", fontStyle: "italic", fontWeight: 400, color: C.y, fontSize: 52 }}>AI.</Text></Text>
          <Text style={{ fontFamily: "Mono", fontSize: 10.5, marginTop: 20, color: C.dkMuted }}>{r.finalUrl}</Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 44, gap: 30 }}>
          <Gauge score={r.scores.overall} size={168} label={`${ro ? "Nota" : "Grade"} ${gradeFor(r.scores.overall)}`} />
          <View style={{ flex: 1 }}>
            <Text style={[s.meta, { color: C.dkMuted }]}>{ro ? "Verdictul pe scurt" : "The short verdict"}</Text>
            <Text style={{ fontSize: 17, lineHeight: 1.3, fontWeight: 600, marginTop: 8, color: C.w }}>{verdict(r.scores.overall, locale)}</Text>
            <View style={{ flexDirection: "row", marginTop: 16, gap: 18 }}>
              {counts.map(([label, n, st]) => <View key={label}><Text style={{ fontSize: 20, fontWeight: 700, color: onDark[st] }}>{n}</Text><Text style={[s.meta, { fontSize: 6.5, color: C.dkMuted, marginTop: 2 }]}>{label}</Text></View>)}
            </View>
          </View>
        </View>
        <View style={{ flexDirection: "row", marginTop: 40, borderTopWidth: 1, borderTopColor: C.dkLine }}>
          {categories.map(cat => (
            <View key={cat} style={{ flex: 1, paddingTop: 12, paddingRight: 6 }}>
              <Text style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.6, color: onDark[statusOf(r.scores[cat])] }}>{r.scores[cat]}</Text>
              <Text style={[s.meta, { fontSize: 6.3, marginTop: 3, color: C.dkMuted }]}>{categoryCopy[cat][locale].name}</Text>
            </View>
          ))}
        </View>
        <View style={{ position: "absolute", left: 48, right: 48, bottom: 36, flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={[s.meta, { color: C.dkMuted }]}>bloc.ro</Text>
          <Text style={[s.meta, { color: C.dkMuted }]}>salut@bloc.ro</Text>
        </View>
      </Page>

      {/* Summary */}
      <Page size="A4" style={s.page}>
        <Header host={r.host} locale={locale} />
        <View style={{ marginTop: 20 }}><Eyebrow n="01">{ro ? "Rezumat" : "Summary"}</Eyebrow></View>
        <Text style={s.h2}>{ro ? `${firstName}, iată unde câștigi cel mai mult.` : `${firstName}, here is where you gain the most.`}</Text>
        <Text style={[s.body, { maxWidth: 440 }]}>{ro ? "Am verificat pagina ta principală așa cum o văd un vizitator pe telefon, Googlebot și crawlerele asistenților AI. Scorurile de mai jos sunt ponderate după impactul asupra cererilor primite." : "We checked your main page the way a visitor on a phone, Googlebot and AI assistant crawlers see it. The scores below are weighted by their impact on the enquiries you receive."}</Text>
        <View style={{ marginTop: 10 }}>
          {categories.map(cat => {
            const st = statusOf(r.scores[cat]);
            return (
              <View key={cat} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 4.5, borderTopWidth: 1, borderTopColor: C.line }}>
                <View style={{ width: 240 }}>
                  <Text style={{ fontWeight: 600, fontSize: 11 }}>{categoryCopy[cat][locale].name}</Text>
                  <Text style={{ fontSize: 8, color: C.muted, marginTop: 2 }}>{categoryCopy[cat][locale].blurb}</Text>
                </View>
                <View style={{ flex: 1, marginHorizontal: 12 }}><Blocks score={r.scores[cat]} color={onLight[st]} width={170} /></View>
                <Text style={{ width: 34, textAlign: "right", fontWeight: 700, fontSize: 15, color: onLight[st] }}>{r.scores[cat]}</Text>
              </View>
            );
          })}
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 10, borderTopWidth: 1, borderLeftWidth: 1, borderColor: C.line }}>
          {metrics.map(([k, v]) => (
            <View key={k} style={{ width: "33.33%", paddingVertical: 6, paddingHorizontal: 10, borderRightWidth: 1, borderBottomWidth: 1, borderColor: C.line }}>
              <Text style={s.meta}>{k}</Text>
              <Text style={{ fontSize: 15, fontWeight: 700, letterSpacing: -0.3, marginTop: 4 }}>{v}</Text>
            </View>
          ))}
        </View>
        <View style={{ marginTop: 14, marginBottom: 2 }}><Eyebrow>{ro ? "Primele lucruri de reparat" : "Fix these first"}</Eyebrow></View>
        {priorities.length ? priorities.map((c, i) => {
          const copy = checkCopy[c.id]?.[locale];
          return (
            <View key={c.id} wrap={false} style={{ flexDirection: "row", paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: C.line }}>
              <View style={{ width: 18, height: 18, backgroundColor: C.y, alignItems: "center", justifyContent: "center", marginRight: 10 }}><Text style={{ fontFamily: "Mono", fontSize: 8, color: C.k }}>{i + 1}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: 600, fontSize: 10.5 }}>{copy?.t} <Text style={{ color: C.muted, fontWeight: 400 }}>· {tr(c.value, locale)}</Text></Text>
                <Text style={[s.body, { fontSize: 9, marginTop: 1 }]}>{copy?.fix}</Text>
              </View>
            </View>
          );
        }) : <Text style={s.body}>{ro ? "Nicio problemă majoră. Rafinările sunt detaliate în paginile următoare." : "No major issues. Refinements are detailed on the next pages."}</Text>}
        <Footer host={r.host} />
      </Page>

      {/* Details per category */}
      <Page size="A4" style={s.page}>
        <Header host={r.host} locale={locale} />
        <View style={{ marginTop: 26 }}><Eyebrow n="02">{ro ? "Toate verificările" : "Every check"}</Eyebrow></View>
        <Text style={s.h2}>{ro ? "Ce am găsit, de ce contează, ce faci." : "What we found, why it matters, what to do."}</Text>
        <View style={{ flexDirection: "row", gap: 14, marginBottom: 4 }}>
          {(["fail", "warn", "pass"] as Status[]).map(st => <View key={st} style={{ flexDirection: "row", alignItems: "center" }}><Text style={[s.pill, { backgroundColor: onLight[st] }]}>{statusCopy[st][locale]}</Text></View>)}
        </View>
        {categories.map(cat => {
          const list = sortByPriority(r.checks.filter(c => c.category === cat));
          const st = statusOf(r.scores[cat]);
          return (
            <View key={cat} style={{ marginTop: 16 }}>
              <View wrap={false} minPresenceAhead={60} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: C.k, paddingVertical: 8, paddingHorizontal: 10 }}>
                <View style={{ flexDirection: "row", alignItems: "center" }}><View style={{ width: 6, height: 6, backgroundColor: C.y, marginRight: 8 }} /><Text style={{ fontSize: 13, fontWeight: 700, letterSpacing: -0.3, color: C.w }}>{categoryCopy[cat][locale].name}</Text></View>
                <Text style={{ fontSize: 13, fontWeight: 700, color: onDark[st] }}>{r.scores[cat]}<Text style={{ color: C.dkMuted, fontSize: 9 }}>/100</Text></Text>
              </View>
              {cat === "compliance" ? <Text style={{ fontSize: 7.5, color: C.muted, marginTop: 5 }}>{ro ? "Verificare automată a elementelor obligatorii de pe pagină. Nu reprezintă consultanță juridică." : "An automated check for required elements on the page. Not legal advice."}</Text> : null}
              {list.map(c => {
                const copy = checkCopy[c.id]?.[locale];
                if (!copy) return null;
                return (
                  <View key={c.id} wrap={false} style={{ flexDirection: "row", paddingVertical: 7, paddingHorizontal: 2, borderBottomWidth: 1, borderBottomColor: C.line }}>
                    <View style={{ width: 66 }}><Text style={[s.pill, { backgroundColor: onLight[c.status], alignSelf: "flex-start" }]}>{statusCopy[c.status][locale]}</Text></View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                        <Text style={{ fontWeight: 600, fontSize: 10, flex: 1 }}>{copy.t}</Text>
                        <Text style={{ fontFamily: "Mono", fontSize: 7.5, color: C.muted, maxWidth: 190, textAlign: "right" }}>{tr(c.value, locale)}</Text>
                      </View>
                      {c.status !== "pass" ? <>
                        <Text style={[s.body, { fontSize: 8.5, marginTop: 2 }]}>{copy.why}</Text>
                        <View style={{ flexDirection: "row", marginTop: 4 }}>
                          <View style={{ width: 3, backgroundColor: C.y, marginRight: 7 }} />
                          <Text style={{ flex: 1, fontSize: 8.5, lineHeight: 1.45, color: C.ink }}><Text style={{ fontWeight: 700 }}>{ro ? "Soluția: " : "Fix: "}</Text>{copy.fix} <Text style={{ color: C.muted }}>({impactCopy[c.impact][locale].toLowerCase()})</Text></Text>
                        </View>
                      </> : null}
                    </View>
                  </View>
                );
              })}
            </View>
          );
        })}
        <Footer host={r.host} />
      </Page>

      {/* Next step: the yellow page, black on yellow */}
      <Page size="A4" style={[s.page, { backgroundColor: C.y, color: C.k, paddingTop: 48 }]}>
        <Brand />
        <View style={{ marginTop: 40 }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}><Text style={{ fontFamily: "Mono", fontSize: 7.5, color: C.y, backgroundColor: C.k, paddingVertical: 2.5, paddingHorizontal: 5, marginRight: 8 }}>03</Text><Text style={[s.meta, { color: C.k }]}>{ro ? "Următorul pas" : "Next step"}</Text></View>
        </View>
        <Text style={[s.h1, { fontSize: 42, marginTop: 16 }]}>{ro ? "Un raport nu repară nimic." : "A report fixes nothing."}</Text>
        <Text style={{ fontFamily: "Serif", fontStyle: "italic", fontSize: 50, lineHeight: 1, letterSpacing: -0.5 }}>{ro ? "Noi, da." : "We do."}</Text>
        <Text style={{ fontSize: 12.5, lineHeight: 1.5, marginTop: 22, maxWidth: 430 }}>{ro ? `Ai ${failCount + warnCount} lucruri de îmbunătățit. Unele durează zece minute, altele cer o decizie. În 20 de minute la telefon îți spunem ce am repara primul, cât durează și cât costă. Fără prezentări și fără obligații.` : `You have ${failCount + warnCount} things to improve. Some take ten minutes, others need a decision. In a 20-minute call we tell you what we would fix first, how long it takes and what it costs. No pitch deck, no obligation.`}</Text>
        <View style={{ marginTop: 28, borderTopWidth: 1.5, borderTopColor: C.k }}>
          {(ro ? [
            ["Răspuns în 1 zi lucrătoare", "Îți scrie direct omul care a citit raportul, nu un robot de vânzări."],
            ["Preț fix, stabilit înainte", "Știi exact ce primești și cât plătești înainte să începem."],
            ["Garanția primei etape", "Dacă după prima etapă nu ești mulțumit, îți returnăm avansul integral."],
            ["Tot ce construim e al tău", "Cod, conturi, conținut și acces rămân pe numele tău."]
          ] : [
            ["Reply within 1 business day", "You hear directly from the person who read your report, not a sales robot."],
            ["Fixed price, agreed upfront", "You know exactly what you get and what you pay before we start."],
            ["First-stage guarantee", "If you are not happy after the first stage, we refund your deposit in full."],
            ["Everything we build is yours", "Code, accounts, content and access stay in your name."]
          ]).map(([t, d]) => (
            <View key={t} style={{ flexDirection: "row", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#0000004d" }}>
              <View style={{ width: 190, flexDirection: "row", alignItems: "center" }}><View style={{ width: 6, height: 6, backgroundColor: C.k, marginRight: 8 }} /><Text style={{ fontWeight: 700, fontSize: 11 }}>{t}</Text></View>
              <Text style={{ flex: 1, fontSize: 10, lineHeight: 1.45 }}>{d}</Text>
            </View>
          ))}
        </View>
        <Link src={contactUrl} style={{ marginTop: 32, backgroundColor: C.k, color: C.y, paddingVertical: 14, paddingHorizontal: 20, alignSelf: "flex-start", textDecoration: "none", fontWeight: 700, fontSize: 13, letterSpacing: -0.2 }}>
          {ro ? "Programează discuția gratuită  ↗" : "Book the free call  ↗"}
        </Link>
        <Text style={{ marginTop: 12, fontSize: 10 }}>{ro ? "Sau răspunde direct la emailul cu acest raport." : "Or simply reply to the email this report came with."}</Text>
        <View style={{ position: "absolute", right: 48, bottom: 70 }}><Mark size={84} color={C.k} /></View>
        <View style={{ position: "absolute", left: 48, right: 48, bottom: 36, flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={[s.meta, { color: C.k }]}>bloc.ro · salut@bloc.ro</Text>
          <Text style={[s.meta, { color: C.k }]}>{ro ? "România · Europa" : "Romania · Europe"}</Text>
        </View>
      </Page>
    </Document>
  );
}

export async function renderReportPdf(r: AuditResult, name: string, locale: Locale): Promise<Buffer> {
  registerFonts();
  return renderToBuffer(<ReportDocument r={r} name={name} locale={locale} />);
}
