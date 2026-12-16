import type { Locale } from "../i18n";
import type { ServiceKey } from "./services";

/**
 * Price configurator data. Every figure here is a starting price in EUR.
 * Base prices must match lib/content/services.ts; extras are Bloc's own list.
 */
export type Text = Record<Locale, string>;
export type EstimatorOption = { id: string; label: Text; hint?: Text; add: number; weeks?: number };
export type EstimatorQuestion = { id: string; title: Text; multi?: boolean; options: EstimatorOption[] };
export type ProjectType = {
  id: "landing" | "site" | "store";
  service: ServiceKey;
  label: Text;
  hint: Text;
  base: number;
  weeks: [number, number];
  included: Text[];
  questions: EstimatorQuestion[];
};

const t = (ro: string, en: string): Text => ({ ro, en });

export const projectTypes: ProjectType[] = [
  {
    id: "landing", service: "landing-pages", base: 400, weeks: [2, 2],
    label: t("Landing page", "Landing page"),
    hint: t("O pagină pentru o ofertă sau o campanie", "One page for one offer or campaign"),
    included: [t("Copy persuasiv", "Persuasive copy"), t("Design și dezvoltare", "Design and build"), t("Măsurare GA4, Meta și Google Ads", "GA4, Meta and Google Ads tracking"), t("O variantă de test A/B", "One A/B test variant")],
    questions: [
      { id: "size", title: t("Câte pagini de campanie?", "How many campaign pages?"), options: [
        { id: "1", label: t("Una", "One"), add: 0 },
        { id: "2", label: t("Două, pentru oferte diferite", "Two, for different offers"), add: 300, weeks: 1 },
        { id: "3", label: t("Trei sau mai multe", "Three or more"), add: 600, weeks: 1 }
      ] },
      { id: "lang", title: t("În câte limbi?", "In how many languages?"), options: [
        { id: "1", label: t("O limbă", "One language"), add: 0 },
        { id: "2", label: t("Două limbi", "Two languages"), add: 100 },
        { id: "3", label: t("Trei sau mai multe", "Three or more"), add: 200 }
      ] },
      { id: "features", multi: true, title: t("Ce mai trebuie să facă pagina?", "What else should the page do?"), options: [
        { id: "booking", label: t("Programare în calendar", "Calendar booking"), add: 100 },
        { id: "crm", label: t("Leaduri direct în CRM sau newsletter", "Leads straight into your CRM or newsletter"), add: 100 },
        { id: "steps", label: t("Formular în mai mulți pași", "Multi-step form"), add: 150 },
        { id: "thanks", label: t("Pagină de mulțumire cu ofertă extra", "Thank-you page with an upsell"), add: 100 },
        { id: "motion", label: t("Animații sau video personalizat", "Custom animation or video"), add: 200 }
      ] }
    ]
  },
  {
    id: "site", service: "web-development", base: 900, weeks: [3, 4],
    label: t("Site de prezentare", "Business website"),
    hint: t("Site pentru firmă, servicii sau cabinet", "A site for your company, services or practice"),
    included: [t("Până la 6 pagini", "Up to 6 pages"), t("Texte scrise de noi, în română și engleză", "Copy written by us, in English and Romanian"), t("Design pe măsură, gândit pentru telefon", "Custom, mobile-first design"), t("SEO tehnic, schema și 90+ PageSpeed", "Technical SEO, schema and 90+ PageSpeed"), t("30 de zile de suport", "30 days of support")],
    questions: [
      { id: "size", title: t("Câte pagini?", "How many pages?"), options: [
        { id: "6", label: t("Până la 6", "Up to 6"), hint: t("Acasă, servicii, despre, contact…", "Home, services, about, contact…"), add: 0 },
        { id: "10", label: t("7–10 pagini", "7–10 pages"), add: 300, weeks: 1 },
        { id: "20", label: t("11–20 pagini", "11–20 pages"), add: 800, weeks: 2 },
        { id: "20+", label: t("Peste 20 de pagini", "More than 20 pages"), add: 1500, weeks: 3 }
      ] },
      { id: "lang", title: t("În câte limbi?", "In how many languages?"), options: [
        { id: "2", label: t("Una sau două", "One or two"), hint: t("Română și engleză sunt incluse", "English and Romanian are included"), add: 0 },
        { id: "3", label: t("Trei limbi", "Three languages"), add: 300, weeks: 1 },
        { id: "4", label: t("Patru sau mai multe", "Four or more"), add: 600, weeks: 1 }
      ] },
      { id: "features", multi: true, title: t("De ce mai ai nevoie pe site?", "What else does the site need?"), options: [
        { id: "blog", label: t("Blog sau secțiune de articole", "Blog or articles section"), add: 250 },
        { id: "booking", label: t("Programări online", "Online booking"), add: 300 },
        { id: "portfolio", label: t("Portofoliu sau galerie cu filtre", "Filterable portfolio or gallery"), add: 200 },
        { id: "crm", label: t("Legătură cu CRM sau newsletter", "CRM or newsletter integration"), add: 200 },
        { id: "calc", label: t("Calculator sau configurator de preț", "Price calculator or configurator"), add: 500, weeks: 1 },
        { id: "portal", label: t("Zonă de clienți cu cont", "Client area with logins"), add: 1200, weeks: 2 },
        { id: "migrate", label: t("Mutăm conținutul din site-ul vechi", "Move content from your old site"), add: 200 }
      ] }
    ]
  },
  {
    id: "store", service: "magazine-online", base: 3000, weeks: [6, 8],
    label: t("Magazin online", "Online store"),
    hint: t("Vânzări online cu plăți, facturare și curierat", "Online sales with payments, invoicing and shipping"),
    included: [t("Până la 100 de produse importate", "Up to 100 products imported"), t("Checkout pe o pagină, card, Apple Pay, Google Pay", "One-page checkout, card, Apple Pay, Google Pay"), t("Facturare (SmartBill, Oblio) și curierat", "Invoicing (SmartBill, Oblio) and couriers"), t("SEO pentru produse și categorii", "Product and category SEO"), t("60 de zile de suport", "60 days of support")],
    questions: [
      { id: "size", title: t("Câte produse?", "How many products?"), options: [
        { id: "100", label: t("Până la 100", "Up to 100"), add: 0 },
        { id: "500", label: t("101–500", "101–500"), add: 600, weeks: 1 },
        { id: "2000", label: t("501–2.000", "501–2,000"), add: 1500, weeks: 2 },
        { id: "2000+", label: t("Peste 2.000", "More than 2,000"), add: 3000, weeks: 3 }
      ] },
      { id: "lang", title: t("În câte limbi vinzi?", "In how many languages do you sell?"), options: [
        { id: "1", label: t("O limbă", "One language"), add: 0 },
        { id: "2", label: t("Două limbi", "Two languages"), add: 600, weeks: 1 },
        { id: "3", label: t("Trei sau mai multe", "Three or more"), add: 1200, weeks: 2 }
      ] },
      { id: "platform", title: t("Pe ce platformă?", "Which platform?"), options: [
        { id: "shopify", label: t("Shopify", "Shopify"), hint: t("Recomandat pentru majoritatea magazinelor", "Our pick for most stores"), add: 0 },
        { id: "next", label: t("Next.js, construit pe măsură", "Custom-built on Next.js"), hint: t("Viteză maximă și logică de preț specială", "Maximum speed and custom pricing logic"), add: 2500, weeks: 3 },
        { id: "unsure", label: t("Nu știu, recomandați voi", "Not sure, you recommend"), add: 0 }
      ] },
      { id: "features", multi: true, title: t("Ce mai trebuie să facă magazinul?", "What else should the store do?"), options: [
        { id: "erp", label: t("Sincronizare stocuri cu ERP sau depozit", "Stock sync with your ERP or warehouse"), add: 900, weeks: 1 },
        { id: "marketplace", label: t("Feed pentru eMAG sau alte marketplace-uri", "Feeds for marketplaces"), add: 400 },
        { id: "variants", label: t("Configurator de produs sau variante complexe", "Product configurator or complex variants"), add: 600, weeks: 1 },
        { id: "b2b", label: t("Prețuri B2B diferite pe client", "B2B pricing per customer"), add: 800, weeks: 1 },
        { id: "subs", label: t("Abonamente sau program de fidelitate", "Subscriptions or loyalty programme"), add: 700, weeks: 1 },
        { id: "blog", label: t("Blog", "Blog"), add: 250 },
        { id: "migrate", label: t("Mutăm produsele și clienții din magazinul vechi", "Move products and customers from your old store"), add: 500, weeks: 1 }
      ] }
    ]
  }
];

/** Questions shared by every project type. */
export const identityQuestion: EstimatorQuestion = { id: "identity", title: t("Ai deja logo și identitate vizuală?", "Do you already have a logo and visual identity?"), options: [
  { id: "yes", label: t("Da, le avem", "Yes, we have them"), add: 0 },
  { id: "no", label: t("Nu, avem nevoie și de branding", "No, we need branding too"), hint: t("Branding de la 500 €, în paralel cu site-ul", "Branding from €500, alongside the site"), add: 500 }
] };

export const urgencyQuestion: EstimatorQuestion = { id: "urgency", title: t("Cât de repede îți trebuie?", "How soon do you need it?"), options: [
  { id: "standard", label: t("Termen standard", "Standard timeline"), add: 0 },
  { id: "rush", label: t("Urgent", "Rush"), hint: t("Aproape jumătate din timp, +25%", "Roughly half the time, +25%"), add: 0 }
] };

export const careOptions: { id: string; label: Text; monthly: number }[] = [
  { id: "none", label: t("Ne descurcăm singuri", "We'll handle it ourselves"), monthly: 0 },
  { id: "essential", label: t("Mentenanță Esențial", "Essential care"), monthly: 69 },
  { id: "pro", label: t("Mentenanță Profesional, 3 ore incluse", "Professional care, 3 hours included"), monthly: 180 }
];

export const RUSH_MULTIPLIER = 1.25;
export const RUSH_TIME = 0.6;
/** The estimate range: the upper figure covers content, revisions and details we only see after the first call. */
export const RANGE_SPREAD = 1.3;
export const SEO_BUNDLE_DISCOUNT = 0.1;
export const SEO_FROM = 690;
