import type { Locale } from "./i18n";

/**
 * Google Maps / Google Business Profile check, on the Places API (New).
 * Each check costs two API calls (the business, then the local results for the keyword).
 * Results are cached for a day and capped per day to stay inside Google's free monthly usage.
 */

export type MapsPlace = {
  id: string; name: string; address: string; rating: number | null; reviews: number; photos: number;
  hours: boolean; website: boolean; phone: boolean; category: string; mapsUrl: string;
};
export type MapsFix = { id: string; title: string; text: string };
export type MapsResult = {
  you: MapsPlace; candidates: { id: string; name: string; address: string }[];
  keyword: string; competitors: MapsPlace[]; rank: number | null; score: number;
  medianReviews: number; fixes: MapsFix[];
};

export class MapsError extends Error { constructor(public code: "not_configured" | "not_found" | "quota" | "upstream" | "invalid") { super(code); } }

const API = "https://places.googleapis.com/v1";
const FIELDS = ["id", "displayName", "formattedAddress", "location", "rating", "userRatingCount", "primaryTypeDisplayName", "websiteUri", "nationalPhoneNumber", "regularOpeningHours", "photos", "googleMapsUri"];
const TTL = 24 * 60 * 60 * 1000;
const cache = new Map<string, { at: number; result: Promise<MapsResult> }>();
let day = "", used = 0;

type RawPlace = {
  id: string; displayName?: { text?: string }; formattedAddress?: string; location?: { latitude: number; longitude: number };
  rating?: number; userRatingCount?: number; primaryTypeDisplayName?: { text?: string }; websiteUri?: string;
  nationalPhoneNumber?: string; regularOpeningHours?: unknown; photos?: unknown[]; googleMapsUri?: string;
};

function key() {
  const k = process.env.GOOGLE_PLACES_API_KEY;
  if (!k) throw new MapsError("not_configured");
  return k;
}

export const mapsEnabled = () => Boolean(process.env.GOOGLE_PLACES_API_KEY);

function spend() {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; used = 0; }
  const limit = Number(process.env.MAPS_DAILY_LIMIT || 15);
  if (used >= limit) throw new MapsError("quota");
  used++;
}

async function call<T>(path: string, init: { method: "GET" | "POST"; body?: unknown; fields: string }): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: init.method,
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key(), "X-Goog-FieldMask": init.fields },
    body: init.body ? JSON.stringify(init.body) : undefined,
    signal: AbortSignal.timeout(10000),
    cache: "no-store"
  });
  if (res.status === 404) throw new MapsError("not_found");
  if (res.status === 429) throw new MapsError("quota");
  if (!res.ok) throw new MapsError("upstream");
  return res.json() as Promise<T>;
}

const searchText = (textQuery: string, locale: Locale, pageSize: number, center?: { latitude: number; longitude: number }) =>
  call<{ places?: RawPlace[] }>("/places:searchText", {
    method: "POST",
    fields: FIELDS.map(f => `places.${f}`).join(","),
    body: { textQuery, languageCode: locale, regionCode: "RO", pageSize, ...(center ? { locationBias: { circle: { center, radius: 5000 } } } : {}) }
  }).then(r => r.places || []);

const details = (id: string, locale: Locale) =>
  call<RawPlace>(`/places/${encodeURIComponent(id)}?languageCode=${locale}`, { method: "GET", fields: FIELDS.join(",") });

const toPlace = (p: RawPlace): MapsPlace => ({
  id: p.id, name: p.displayName?.text || "", address: p.formattedAddress || "", rating: p.rating ?? null,
  reviews: p.userRatingCount || 0, photos: Math.min(p.photos?.length || 0, 10), hours: Boolean(p.regularOpeningHours),
  website: Boolean(p.websiteUri), phone: Boolean(p.nationalPhoneNumber), category: p.primaryTypeDisplayName?.text || "", mapsUrl: p.googleMapsUri || ""
});

const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};

export function scorePlace(you: MapsPlace, medianReviews: number) {
  const rating = you.rating === null ? 0 : Math.max(0, Math.min(1, (you.rating - 3.5) / 1.2)) * 25;
  const reviews = Math.min(1, you.reviews / Math.max(medianReviews, 30)) * 25;
  const photos = (you.photos / 10) * 15;
  return Math.round(rating + reviews + photos + (you.hours ? 10 : 0) + (you.website ? 10 : 0) + (you.phone ? 10 : 0) + (you.category ? 5 : 0));
}

function buildFixes(locale: Locale, you: MapsPlace, competitors: MapsPlace[], medianReviews: number, rank: number | null, keyword: string): MapsFix[] {
  const ro = locale === "ro";
  const fmt = (n: number) => new Intl.NumberFormat(ro ? "ro-RO" : "en-GB").format(n);
  const leader = competitors[0];
  const one = (n: number) => n.toLocaleString(ro ? "ro-RO" : "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const fixes: MapsFix[] = [];
  if (rank === null || rank > 3) fixes.push({ id: "rank", title: ro ? `Nu ești în primele 3 pentru „${keyword}”` : `You are not in the top 3 for "${keyword}"`, text: ro ? "Primele trei rezultate din hartă primesc majoritatea apelurilor. Categoria principală, serviciile din profil, recenziile care pomenesc serviciul și o pagină locală pe site te mută în sus." : "The top three map results get most of the calls. Your primary category, the services in your profile, reviews that mention the service and a local page on your site move you up." });
  if (you.reviews < medianReviews) fixes.push({ id: "reviews", title: ro ? `Ai ${fmt(you.reviews)} recenzii, concurenții au în medie ${fmt(medianReviews)}` : `You have ${fmt(you.reviews)} reviews, competitors have ${fmt(medianReviews)} on median`, text: ro ? "Numărul și ritmul recenziilor contează direct în clasament. Un link scurt trimis după fiecare client mulțumit dublează de obicei ritmul în 2–3 luni." : "Review count and velocity feed the ranking directly. A short link sent after every happy customer usually doubles the pace within 2–3 months." });
  if (you.rating !== null && you.rating < 4.5) fixes.push({ id: "rating", title: ro ? `Nota ${one(you.rating)} e sub pragul de 4,5` : `A ${one(you.rating)} rating is below the 4.5 threshold`, text: ro ? "Mulți oameni filtrează după 4,5+. Răspunde la fiecare recenzie, mai ales la cele negative, și cere recenzii constant, nu în valuri." : "Many people filter for 4.5+. Reply to every review, especially negative ones, and ask for reviews steadily, not in bursts." });
  if (you.rating === null) fixes.push({ id: "norating", title: ro ? "Profilul nu are încă nicio notă" : "Your profile has no rating yet", text: ro ? "Fără recenzii, Google are puține motive să te arate. Primele 10 recenzii schimbă cel mai mult." : "With no reviews, Google has little reason to show you. The first 10 reviews make the biggest difference." });
  if (you.photos < 10) fixes.push({ id: "photos", title: ro ? `Doar ${you.photos} fotografii vizibile` : `Only ${you.photos} photos visible`, text: ro ? "Profilurile cu fotografii reale ale locului, echipei și lucrărilor primesc mult mai multe cereri de traseu și click-uri. Adaugă cel puțin 10 și câteva noi în fiecare lună." : "Profiles with real photos of the place, team and work get far more direction requests and clicks. Add at least 10, and a few new ones every month." });
  if (!you.hours) fixes.push({ id: "hours", title: ro ? "Programul nu este completat" : "Opening hours are missing", text: ro ? "Google arată mai rar afacerile fără program, iar clienții sună la concurentul care e „Deschis acum”." : "Google shows businesses without hours less often, and customers call the competitor marked “Open now”." });
  if (!you.website) fixes.push({ id: "website", title: ro ? "Profilul nu are site" : "No website on your profile", text: ro ? "Un site rapid, cu o pagină pentru fiecare serviciu și oraș, este unul dintre cele mai puternice semnale pentru hartă." : "A fast site with a page for each service and area is one of the strongest signals for the map." });
  if (!you.phone) fixes.push({ id: "phone", title: ro ? "Lipsește numărul de telefon" : "Phone number is missing", text: ro ? "Butonul de apel este cel mai folosit buton din profil. Fără el pierzi exact clienții care vor să sune acum." : "The call button is the most used button on a profile. Without it you lose exactly the customers who want to call now." });
  if (leader && leader.id !== you.id && leader.reviews > you.reviews * 2) fixes.push({ id: "leader", title: ro ? `${leader.name} are de ${Math.max(2, Math.round(leader.reviews / Math.max(you.reviews, 1)))} ori mai multe recenzii` : `${leader.name} has ${Math.max(2, Math.round(leader.reviews / Math.max(you.reviews, 1)))}x your reviews`, text: ro ? "Diferența nu se recuperează într-o lună, dar se recuperează. Un sistem constant de recenzii plus pagini locale pe site închid distanța în 3–6 luni." : "That gap does not close in a month, but it closes. A steady review system plus local pages on your site close it within 3–6 months." });
  return fixes;
}

async function compute(input: { name?: string; placeId?: string; keyword: string }, locale: Locale): Promise<MapsResult> {
  let candidates: RawPlace[] = [];
  let mine: RawPlace;
  spend();
  if (input.placeId) {
    mine = await details(input.placeId, locale);
  } else {
    candidates = await searchText(input.name!, locale, 3);
    if (!candidates.length) throw new MapsError("not_found");
    mine = candidates[0];
  }
  const local = await searchText(input.keyword, locale, 10, mine.location);
  const you = toPlace(mine);
  const idx = local.findIndex(p => p.id === you.id);
  const competitors = local.filter(p => p.id !== you.id).slice(0, 3).map(toPlace);
  const medianReviews = median(competitors.map(c => c.reviews));
  return {
    you, keyword: input.keyword, competitors, medianReviews,
    candidates: candidates.slice(1).map(c => ({ id: c.id, name: c.displayName?.text || "", address: c.formattedAddress || "" })),
    rank: idx >= 0 ? idx + 1 : null,
    score: scorePlace(you, medianReviews),
    fixes: buildFixes(locale, you, competitors, medianReviews, idx >= 0 ? idx + 1 : null, input.keyword)
  };
}

export function checkMaps(input: { name?: string; placeId?: string; keyword: string }, locale: Locale) {
  const k = [locale, input.placeId || input.name, input.keyword].join("|").toLowerCase();
  const hit = cache.get(k);
  if (hit && Date.now() - hit.at < TTL) return hit.result;
  const result = compute(input, locale);
  cache.set(k, { at: Date.now(), result });
  result.catch(() => cache.delete(k));
  if (cache.size > 500) cache.delete(cache.keys().next().value!);
  return result;
}
