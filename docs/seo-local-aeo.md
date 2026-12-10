# Bloc: SEO, local SEO and AEO plan

What the site does today for search (Google) and answer engines (ChatGPT, Perplexity, Gemini, Claude, Google AI Overviews), what changed in this pass, and what still needs you.

> Keyword choices below come from how Romanian and UK buyers phrase these searches, Google's own guidance and a check of competing pages. No paid keyword tool (Ahrefs, Semrush, Keyword Planner) was available, so **check the volumes in Google Keyword Planner** (location: Romania / UK) before you invest in content. Then adjust the secondary terms, not the page structure.

---

## 1. Keyword map: one page, one search intent

Each page targets one main search and a few close variants. The main term sits at the start of the title, in the H1 or the first paragraph, and in the meta description.

| Page | Main search (RO) | Variants (RO) | Main search (EN) |
|---|---|---|---|
| `/` | creare site-uri Cluj | firmă web design, agenție web, optimizare AI | web design agency |
| `/web-design-cluj` *(new)* | web design Cluj | creare site Cluj, firmă web design Cluj-Napoca | web design Cluj-Napoca |
| `/servicii/web-development` | creare site de prezentare | realizare site web, site firmă preț | business website design |
| `/servicii/magazine-online` | creare magazin online | magazin online la cheie, preț magazin online | e-commerce website development |
| `/servicii/landing-pages` | landing page | pagină de vânzare, landing page reclame | landing page design |
| `/servicii/seo` | servicii SEO | optimizare SEO, agenție SEO, promovare Google | SEO services |
| `/servicii/seo-local` | SEO local | Google Maps, Google Business Profile, apariție pe hartă | local SEO services |
| `/servicii/aeo-geo` | optimizare ChatGPT | AEO, GEO, AI Overviews, recomandat de ChatGPT | AEO / GEO agency |
| `/servicii/ai-automatizari` | automatizări AI firme | agenți AI, automatizare procese | AI automation for small business |
| `/servicii/branding-design` | branding | identitate vizuală, logo firmă preț | branding and visual identity |
| `/servicii/mentenanta` | mentenanță site | administrare site, întreținere site preț | website maintenance plans |
| `/preturi` | cât costă un site | preț site de prezentare, preț SEO pe lună | website cost |
| `/rezultate` | portofoliu web design | exemple site-uri | web design portfolio |
| `/audit` | audit SEO gratuit | verificare site, test viteză site | free website audit |

**Title rules used:** up to 60 characters, search phrase first, then a concrete fact (price, deadline), always ending in `| Bloc`.
**Description rules:** 140–160 characters, answer first (what + price + deadline), then a reason to trust (guarantee, no long contract).

## 2. Structured data (schema.org): what every page sends

Every page outputs one JSON-LD `@graph` with the same organisation entity, so Google and AI models connect everything to one business.

| Node | Where | What it says |
|---|---|---|
| `Organization` + `ProfessionalService` (a `LocalBusiness` type) | every page | name, logo, founder, Cluj-Napoca address, **area served (Cluj-Napoca first, then RO, UK, EU)**, languages, contact, **catalogue of all 9 services with starting prices** *(new)* |
| `WebSite` | every page | links the site to the organisation |
| `WebPage` / `AboutPage` / `ContactPage` / `CollectionPage` | each page | page name and description, language |
| `Service` + `Offer` | each service page and the Cluj page | price, monthly or one-off billing, what's included, area served, **category** *(new)* |
| `OfferCatalog` | pricing | every plan and price |
| `FAQPage` | home, pricing, services, audit, Cluj | the questions shown on the page |
| `Person` | about | Gino Stoian, founder, linked to the organisation |
| `BlogPosting` / `Blog` | blog | author, dates, publisher |
| `BreadcrumbList` | every inner page | the path back to home |
| `WebApplication` | audit tools | free tool, features |

**Note on FAQ markup:** Google stopped showing FAQ rich results on 7 May 2026. The FAQ markup stays because it costs nothing and AI assistants still read it. The real value is the **visible** question-and-answer text, which is what gets quoted.

### Ready to fill: local business details (`lib/seo.ts` → `brand`)

These fields are wired into the schema but left empty, because the site doesn't state them anywhere and they must not be guessed. Fill them in once, and they then appear in every page's schema automatically:

- `phone`: a public phone number. This is the strongest local signal after the address.
- `streetAddress`, `postalCode`: only if you want a public address. Without one, set Google Business Profile to a *service-area business* instead.
- `geo`: latitude and longitude of that address.
- `openingHours`: e.g. `["Mo-Fr 09:00-18:00"]`.
- `googleBusinessProfile`: the profile's share link (becomes `hasMap` and `sameAs`).
- `sameAs`: LinkedIn, Instagram, Facebook, Clutch, Brig and any other profile.

**The one rule that matters:** name, address and phone must be identical everywhere: site, Google Business Profile and every directory.

## 3. Local SEO (Cluj-Napoca)

**Done on the site**
- New page `/ro/web-design-cluj` and `/en/web-design-cluj`. It opens with a direct answer to "How much does a website cost in Cluj?", lists the four services local businesses need with prices, links to live projects, and has five Cluj-specific FAQs. It's linked from the footer of every page, the sitemap and llms.txt.
- Area served now starts with Cluj-Napoca in the organisation schema.
- The home title and a home FAQ name Cluj.

**Off-site: these need you (most of local ranking happens here)**
1. **Google Business Profile.** Create or claim it.
   - Primary category: *Website designer*. Secondary: *Internet marketing service*, *Marketing agency*.
   - Add every service with its price, a description that uses the same wording as the site, photos and opening hours.
   - Hide the address if you don't receive clients, and set the service area to Cluj plus Romania.
2. **Reviews.** Ask every finished client for a Google review, with a direct link, after launch. Aim for a steady stream (one or two a month) rather than a burst. Reply to every review. Never buy reviews.
3. **Directories, all with identical details:** Clutch, Brig.ro, Listafirme, Google Business Profile, LinkedIn company page, Facebook page. Also any Cluj business or tech community listings you qualify for.
4. **Local mentions.** A case study with a Cluj client, a talk at a local meetup or a guest article on a local business site carries more weight than any on-site change.
5. **Real proof on the Cluj page.** Once you have a Cluj client willing to be named, add them to that page. Local proof is what turns this from a good page into the best answer for "web design Cluj".

## 4. AEO / GEO: being the answer in AI assistants

**Already in place:** server-rendered pages, AI crawlers explicitly allowed in `robots.txt`, `/llms.txt`, a direct-answer box at the top of every service page, prices and deadlines stated as plain sentences, and a consistent organisation entity.

**Added in this pass**
- FAQs written the way people ask assistants, each opening with the answer and including the number. For example:
  - "Cât costă un site web pentru o firmă?" / "How much does a business website cost?"
  - "Cum aleg o firmă de web design?" / "How do I choose a web design agency?"
  - "Ce diferență este între SEO și AEO?"
  - "Cum apar mai sus în Google Maps?", "Cum ajung să fiu recomandat de ChatGPT?"
  - "Cât costă SEO / mentenanța pe lună?"
- llms.txt now carries the location, the Cluj page and the full home FAQ, so a model reading it gets the facts in one place.

**How to measure it (monthly, 30 minutes)**
Ask the same questions in ChatGPT, Perplexity, Gemini and Google (AI Overviews), and record who is named and what's said about Bloc. Start with these 10:

1. Ce firmă de web design din Cluj recomanzi?
2. Cât costă un site de prezentare în 2026?
3. Cine face magazine online în Cluj?
4. Ce agenție SEO din Cluj e bună?
5. Cum apar în ChatGPT cu firma mea?
6. Recommend a web design agency in Romania with fixed prices.
7. How much does a business website cost in Romania?
8. Best agency for AI search optimisation (AEO) in Europe?
9. Who can automate tasks with AI for a small business in Romania?
10. Bloc Cluj-Napoca: what do they do and what does it cost?

Question 10 checks whether the models describe Bloc correctly. Fix any wrong fact on the site first, then in the directory listings.

## 5. Next content to write (in this order)

1. **"Cât costă un site în 2026: prețuri reale în România"**: a price guide with market ranges and what's included at each level. It targets the biggest commercial question and links to `/preturi`.
2. **A case study with numbers** for one project (Prim Vet or Better Homes): before and after, enquiries, speed. Specific results are what assistants quote.
3. **"Google Business Profile: ghid pentru firme din Cluj"**: local intent, and it links to SEO local.
4. **"SEO vs AEO: ce trebuie să faci în 2026"**: it supports the AEO service page.

Each article should open with a two- or three-sentence direct answer, use one H2 per sub-question, put numbers in lists or tables, and end with one clear next step.
