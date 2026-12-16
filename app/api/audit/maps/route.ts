import { NextRequest, NextResponse } from "next/server";
import { checkMaps, MapsError } from "@/lib/maps";
import { clientIp, rateLimited } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 30;

const reply = (status: number, error: string) => NextResponse.json({ error }, { status });
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: NextRequest) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return reply(403, "forbidden");
  if (rateLimited(`maps:${clientIp(request)}`, 5, 60 * 60 * 1000)) return reply(429, "rate_limited");
  let input: Record<string, unknown>;
  try { input = await request.json(); } catch { return reply(400, "invalid_payload"); }
  const locale = input.locale === "en" ? "en" : "ro";
  const name = text(input.name, 120), keyword = text(input.keyword, 80), placeId = text(input.placeId, 200);
  if ((!name && !placeId) || keyword.length < 3 || (placeId && !/^[A-Za-z0-9_-]+$/.test(placeId))) return reply(400, "invalid_fields");
  try {
    return NextResponse.json(await checkMaps({ name: placeId ? undefined : name, placeId: placeId || undefined, keyword }, locale));
  } catch (e) {
    if (e instanceof MapsError) return reply(e.code === "not_configured" ? 503 : e.code === "not_found" ? 404 : e.code === "quota" ? 429 : 502, e.code);
    return reply(502, "upstream");
  }
}
