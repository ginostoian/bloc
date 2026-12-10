import type { Metadata } from "next";
import type { Locale } from "./i18n";
import { services } from "./content/services";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://bloc.ro").replace(/\/$/, "");
export const brand = {
  name: "Bloc",
  email: "salut@bloc.ro",
  founder: "Gino Stoian",
  city: "Cluj-Napoca",
  region: "Cluj",
  country: "RO",
  areaServed: ["RO", "GB", "DE", "AT", "NL", "IE", "EU"],
  /*
   * Local SEO entity details. Fill these in when they are confirmed: every field left empty is
   * simply left out of the schema. They must match Google Business Profile and every directory
   * listing character for character (name, address, phone = "NAP").
   */
  phone: "",            // e.g. "+40 7xx xxx xxx"
  streetAddress: "",    // e.g. "Strada Exemplu 1"
  postalCode: "",       // e.g. "400000"
  geo: null as null | { latitude: number; longitude: number },
  openingHours: [] as string[], // e.g. ["Mo-Fr 09:00-18:00"]
  googleBusinessProfile: "",    // the share link of the Google Business Profile
  sameAs: [] as string[]        // LinkedIn, Instagram, Facebook, Clutch, Brig, etc.
};

const countryNames: Record<string, string> = { RO: "Romania", GB: "United Kingdom", DE: "Germany", AT: "Austria", NL: "Netherlands", IE: "Ireland" };
/** Where Bloc works: its home city first (local SEO), then the countries it serves. */
export const areaServed = [
  { "@type": "City", name: "Cluj-Napoca", containedInPlace: { "@type": "AdministrativeArea", name: "Cluj" } },
  ...brand.areaServed.map(c => c === "EU" ? { "@type": "Place", name: "European Union" } : { "@type": "Country", name: countryNames[c], identifier: c })
];

const priceNum = (p: string) => Number(p.replace(/[^\d]/g, ""));

export function pageMetadata(locale: Locale, path: string, title: string, description: string, opts: { type?: "website" | "article"; publishedTime?: string; noIndex?: boolean } = {}): Metadata {
  const urlPath = `/${locale}${path}`;
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: {
      canonical: urlPath,
      languages: { ro: `/ro${path}`, en: `/en${path}`, "x-default": `/ro${path}` }
    },
    openGraph: {
      title, description, url: urlPath, siteName: "Bloc", type: opts.type || "website", locale: locale === "ro" ? "ro_RO" : "en_GB",
      alternateLocale: locale === "ro" ? "en_GB" : "ro_RO",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Bloc" }],
      ...(opts.publishedTime ? { publishedTime: opts.publishedTime } : {})
    },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
    robots: opts.noIndex ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 }
  };
}

// ---------- JSON-LD ----------
const orgId = `${siteUrl}/#organization`;
const siteId = `${siteUrl}/#website`;

export function organizationSchema(locale: Locale) {
  const ro = locale === "ro";
  return {
    "@type": ["Organization", "ProfessionalService"],
    "@id": orgId,
    name: brand.name,
    url: siteUrl,
    logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` },
    image: `${siteUrl}/opengraph-image`,
    email: brand.email,
    description: ro
      ? "Bloc construiește site-uri rapide, SEO, optimizare pentru căutarea AI și automatizări AI pentru afaceri din România, Marea Britanie și Europa. Preț fix, termene scrise și garanție pe prima etapă."
      : "Bloc builds fast websites, SEO, AI search optimisation and AI automation for businesses in Romania, the UK and Europe. Fixed prices, written timelines and a first-stage guarantee.",
    slogan: ro ? "Construim, nu promitem." : "We build, not promise.",
    founder: { "@type": "Person", "@id": `${siteUrl}/#founder`, name: brand.founder, jobTitle: "Founder" },
    foundingLocation: { "@type": "Place", name: "Cluj-Napoca, Romania" },
    address: { "@type": "PostalAddress", addressLocality: brand.city, addressRegion: brand.region, addressCountry: brand.country, ...(brand.streetAddress ? { streetAddress: brand.streetAddress } : {}), ...(brand.postalCode ? { postalCode: brand.postalCode } : {}) },
    ...(brand.phone ? { telephone: brand.phone } : {}),
    ...(brand.geo ? { geo: { "@type": "GeoCoordinates", ...brand.geo } } : {}),
    ...(brand.openingHours.length ? { openingHours: brand.openingHours } : {}),
    ...(brand.googleBusinessProfile ? { hasMap: brand.googleBusinessProfile } : {}),
    ...(brand.sameAs.length || brand.googleBusinessProfile ? { sameAs: [...brand.sameAs, ...(brand.googleBusinessProfile ? [brand.googleBusinessProfile] : [])] } : {}),
    areaServed,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: ro ? "Servicii Bloc" : "Bloc services",
      itemListElement: services[locale].map(sv => ({
        "@type": "Offer",
        url: `${siteUrl}/${locale}/servicii/${sv.slug}`,
        priceSpecification: { "@type": "PriceSpecification", minPrice: priceNum(sv.price.from), priceCurrency: "EUR" },
        itemOffered: { "@type": "Service", "@id": `${siteUrl}/${locale}/servicii/${sv.slug}#service`, name: sv.name, description: sv.short }
      }))
    },
    knowsLanguage: ["ro", "en"],
    priceRange: "€€",
    contactPoint: { "@type": "ContactPoint", contactType: "sales", email: brand.email, availableLanguage: ["Romanian", "English"] },
    knowsAbout: ["Web development", "Next.js", "Search engine optimisation", "Answer engine optimisation", "Generative engine optimisation", "Local SEO", "E-commerce", "Conversion rate optimisation", "AI automation", "Branding"]
  };
}

export function websiteSchema(locale: Locale) {
  return {
    "@type": "WebSite",
    "@id": siteId,
    url: siteUrl,
    name: "Bloc",
    inLanguage: locale,
    publisher: { "@id": orgId },
    about: { "@id": orgId }
  };
}

export function breadcrumbSchema(locale: Locale, items: [string, string][]) {
  const ro = locale === "ro";
  const all: [string, string][] = [[ro ? "Acasă" : "Home", ""], ...items];
  return {
    "@type": "BreadcrumbList",
    itemListElement: all.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${siteUrl}/${locale}${path}` }))
  };
}

export function faqSchema(items: [string, string][]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))
  };
}

export function webPageSchema(locale: Locale, path: string, name: string, description: string, type = "WebPage") {
  return {
    "@type": type,
    "@id": `${siteUrl}/${locale}${path}#webpage`,
    url: `${siteUrl}/${locale}${path}`,
    name,
    description,
    inLanguage: locale,
    isPartOf: { "@id": siteId },
    about: { "@id": orgId },
    publisher: { "@id": orgId }
  };
}

export const orgRef = { "@id": orgId };
