# Kapendo.nl — Keukenmontage, Maatwerk & Meubelbeslag Webshop

Moderne, snelle Nederlandse website en webshop voor **Kapendo.nl**, gebouwd met **Next.js 14 (App Router)**, **TypeScript** en **Tailwind CSS**. Ontworpen om als een **volledig zelfstandig project op Vercel Hobby** gedeployed te worden zonder bestaande projecten te raken.

---

## 1. Lokaal starten

Zorg dat Node.js (v18.17 of nieuwer) is geïnstalleerd en voer in deze map uit:

```bash
npm install
npm run dev
```

Open vervolgens [http://localhost:3000](http://localhost:3000) in uw browser.

Productie-build testen:

```bash
npm run build
npm run start
```

---

## 2. Afbeeldingen plaatsen (`public/images/`)

- **Productfoto's (`public/images/products/`)**:
  - De 15 startproducten in `src/data/products.ts` verwijzen naar:
    - `IMG_0481.jpeg`, `IMG_0480.jpeg`, `IMG_0479.jpeg`, `IMG_0473.jpg` (Geborsteld nikkel / messing-goud stanggrepen & zwarte greep)
    - `IMG_0483.jpeg`, `IMG_0482.jpeg`, `IMG_0484.png` (Antiek brons / verouderd messing komgrepen)
    - `IMG_0475.jpg`, `IMG_0474.jpg` (Extra starter keukengrepen)
    - SVG-studio-illustraties voor de soft-close scharnieren en knoppen (`hinge-softclose-110.svg`, `hinge-half-overlay.svg`, `hinge-wide-155.svg`, `knob-antique-brass.svg`, `push-to-open-latch.svg`).
  - U kunt uw originele foto's met exact deze bestandsnamen direct in `public/images/products/` kopiëren (overschrijven). Dankzij de `SafeProductImage` component toont de site nooit een kapot `[?]` icoon als een afbeelding nog ontbreekt.
- **Projectfoto's (`public/images/projects/`)**:
  - Plaats uw keukenmontage- en renovatiefoto's in `public/images/projects/` en pas het pad aan in `src/data/projects.ts`.

---

## 3. KvK-nummer, Btw-nummer en Bedrijfsgegevens invullen (één centrale plek)

Open [`src/config/site.ts`](./src/config/site.ts). Hier staan alle zakelijke gegevens overzichtelijk bij elkaar (zonder privételefoonnummer, privé-e-mailadres of woonadres):

```ts
legal: {
  kvkNumber: "TODO_KVK", // Vervang door uw 8-cijferige KvK-nummer
  btwNumber: "TODO_BTW", // Vervang door uw btw-id (bijv. NL000000000B01)
},
```

Zodra u `TODO_KVK` en `TODO_BTW` in `src/config/site.ts` aanpast, worden deze direct bijgewerkt in de footer, op `/contact`, `/retourbeleid` en `/privacy`.

---

## 4. Boormaat (Hart-op-hart afstand) en nieuwe producten toevoegen

Open [`src/data/products.ts`](./src/data/products.ts).

Elk product heeft een optioneel veld `boormaatMm?: number | string | null`:

- Zolang `boormaatMm: null` staat, toont de webshop automatisch een nette Nederlandse badge: **"Boormaat: Maatvoering volgt binnenkort"**.
- Zodra u een greep heeft opgemeten, vult u het getal in millimeters in, bijvoorbeeld:
  ```ts
  boormaatMm: 128, // Toont automatisch: "128 mm (hart-op-hart)"
  ```
  of een tekst voor meerdere maten:
  ```ts
  boormaatMm: "128 mm / 160 mm",
  ```

Om later uit te breiden naar 100–500 producten voegt u extra objecten toe aan de `products` array in `src/data/products.ts` (of vervangt u de import door een database/Firebase fetch).

---

## 5. Als apart tweede project deployen op Vercel Hobby (zonder bestaande projecten te raken)

Op een **Vercel Hobby** account kunt u meerdere losse projecten naast elkaar hosten, elk met een eigen domeinnaam:

1. **Maak een aparte GitHub/GitLab repository aan** voor Kapendo (bijv. `kapendo-nl`) en push deze map naar die nieuwe repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit Kapendo.nl Next.js webshop"
   git branch -M main
   git remote add origin https://github.com/<uw-gebruikersnaam>/kapendo-nl.git
   git push -u origin main
   ```
2. Log in op het [Vercel Dashboard](https://vercel.com/dashboard).
3. Klik rechtsboven op **"Add New..."** &rarr; **"Project"** (bewerk **niet** uw bestaande project).
4. Importeer de nieuwe repository `kapendo-nl`.
5. Laat Framework Preset op **Next.js** staan en klik op **Deploy**.
6. Ga in het nieuwe Vercel-project naar **Settings** &rarr; **Domains** en voeg `kapendo.nl` en `www.kapendo.nl` toe. Uw bestaande Vercel-projecten blijven 100% onaangeraakt.

---

## 6. Mollie iDEAL Betalingen activeren

De afrekenroute (`src/app/api/mollie/create-payment/route.ts`) werkt direct uit de doos:

- **Zonder API-sleutel**: De checkout draait in een veilige demonstratiemodus zodat u de volledige bestelflow kunt testen.
- **Met Mollie API-sleutel**:
  1. Kopieer in uw Mollie Dashboard onder **Ontwikkelaars &rarr; API-sleutels** uw Test- of Live-sleutel (`test_...` of `live_...`).
  2. Voeg in Vercel onder uw `kapendo-nl` project bij **Settings &rarr; Environment Variables** toe:
     - `MOLLIE_API_KEY` = `test_...` (of `live_...`)
     - `NEXT_PUBLIC_SITE_URL` = `https://kapendo.nl`
  3. Herstart/redeploy het project in Vercel. Bestellingen worden nu rechtstreeks doorgestuurd naar Mollie Checkout.
# kapendo-nl
