export type ProductCategory =
  | "Keukengrepen"
  | "Komgrepen"
  | "Scharnieren";

export interface ProductVariant {
  id: string;
  label: string;
  boormaatMm?: number | string | null;
  lengthMm?: number | null;
  priceEur?: number;
  sku?: string;
}

export interface ProductDimension {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  shortDescription: string;
  description: string;
  category: ProductCategory;
  finish: string;
  material: string;
  priceEur: number; // Prijs inclusief 21% BTW
  inStock: boolean;
  stockCount?: number; // Voorraadaantal (bijv. 25)
  featured?: boolean;
  /**
   * Hart-op-hart boormaat in millimeters (bijv. 128, 160, 192, "128 / 160")
   * Laat op `null` of `undefined` staan zolang de exacte maat nog wordt opgemeten;
   * de webshop toont dan automatisch een nette badge: "Maatvoering volgt binnenkort".
   */
  boormaatMm?: number | string | null;
  totalLengthMm?: number | null;
  projectionMm?: number | null;
  variants?: ProductVariant[];
  dimensions?: ProductDimension[];
  images: string[];
  includedFasteners: string;
  updatedAt?: number;
  adminWriteToken?: string;
}

export const PRODUCT_CATEGORIES: Array<"Alle" | ProductCategory> = [
  "Alle",
  "Keukengrepen",
  "Komgrepen",
  "Scharnieren",
];

/**
 * Hulpfunctie voor een nette weergave van de boormaat (hart-op-hart afstand).
 */
export function formatBoormaat(boormaatMm?: number | string | null): {
  label: string;
  isAvailable: boolean;
} {
  if (boormaatMm === null || boormaatMm === undefined || boormaatMm === "") {
    return {
      label: "Maatvoering volgt binnenkort",
      isAvailable: false,
    };
  }
  if (typeof boormaatMm === "number") {
    return {
      label: `${boormaatMm} mm (hart-op-hart)`,
      isAvailable: true,
    };
  }
  return {
    label: `${boormaatMm}`,
    isAvailable: true,
  };
}

export const products: Product[] = [
  {
    id: "kap-001",
    slug: "design-profielgreep-geborsteld-nikkel-goud-inleg",
    sku: "KAP-KG-0481",
    name: "Design Profielgreep Geborsteld Nikkel & Messing Mozaïek Inleg",
    shortDescription:
      "Exclusieve massieve meubelgreep in geborsteld nikkel met een fijn geciseleerde goud-/messingkleurige inlegstrip.",
    description:
      "Deze karaktervolle tweekleurige keukengreep combineert een strak geborsteld nikkel profiel met een verfijnde goudkleurige blokjes-inleg over de volledige lengte. Zowel horizontaal op brede keukenlades als verticaal op hoge kastenwanden zorgt deze greep voor een tijdloos en ambachtelijk accent.",
    category: "Keukengrepen",
    finish: "Geborsteld nikkel / Goud-accent",
    material: "Massieve metaallegering",
    priceEur: 15.95,
    inStock: true,
    stockCount: 30,
    featured: true,
    boormaatMm: null, // Vul hier later eenvoudig bijv. 128 of 160 in
    totalLengthMm: null,
    projectionMm: 32,
    dimensions: [
      { label: "Uitsteekmaat (diepte)", value: "ca. 32 mm" },
      { label: "Montagedraad", value: "M4 binnendraad (achterzijde)" },
    ],
    images: [
      "/images/products/studio/greep-nikkel-goud-studio-1.jpg",
      "/images/products/studio/greep-nikkel-goud-studio-2.jpg",
      "/images/products/studio/greep-nikkel-goud-kast-donker.jpg",
      "/images/products/studio/greep-nikkel-goud-kast-wit.jpg",
      "/images/products/studio/greep-nikkel-goud-achterkant.jpg",
    ],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-003",
    slug: "komgreep-antiek-messing-verouderd-brons",
    sku: "KAP-KM-0484",
    name: "Komgreep Antiek Messing / Verouderd Brons",
    shortDescription:
      "Sierlijke klassieke komgreep in warm verouderd messing, ideaal voor shaker-keukens en eiken fronten.",
    description:
      "Geef uw keukenlades, apothekerskasten of dressoir direct warmte en karakter met deze komgreep in verouderd messing. De zachte, satijnmatte glans combineert prachtig met zowel lichte landelijke keukenfronten als massief eikenhout.",
    category: "Komgrepen",
    finish: "Antiek messing / Brons",
    material: "Gegoten metaallegering met messing patina",
    priceEur: 12.5,
    inStock: true,
    stockCount: 25,
    featured: true,
    boormaatMm: null,
    projectionMm: 26,
    dimensions: [
      { label: "Uitsteekmaat (diepte)", value: "ca. 26 mm" },
      { label: "Bevestiging", value: "Verborgen achterzijde M4" },
    ],
    images: [
      "/images/products/studio/komgreep-antiek-messing-studio.jpg",
      "/images/products/studio/komgreep-antiek-messing-kast-wit.jpg",
      "/images/products/studio/komgreep-antiek-messing-kast-eiken.jpg",
    ],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-004",
    slug: "design-keukengreep-hout-mozaiek-donker-brons",
    sku: "KAP-KG-0450",
    name: "Ambachtelijke Keukengreep Houtmozaïek & Donker Brons",
    shortDescription:
      "Unieke meubelgreep met zeven ingelegde segmenten natuurlijk structuurhout in een donkerbrons metalen frame.",
    description:
      "Een bijzonder sieraad voor uw keuken of maatwerk meubel: in het slanke, donkerbronzen metalen profiel zijn zeven vierkante segmenten met natuurlijke houtnerf- en kokosstructuur met de hand ingelegd. Elk exemplaar heeft hierdoor een subtiel eigen karakter en brengt natuurlijke warmte in moderne en landelijke interieurs.",
    category: "Keukengrepen",
    finish: "Natuurhout mozaïek / Donker brons",
    material: "Metaal met natuurlijke houtinleg",
    priceEur: 16.95,
    inStock: true,
    stockCount: 20,
    featured: true,
    boormaatMm: null,
    projectionMm: 30,
    dimensions: [
      { label: "Uitsteekmaat (diepte)", value: "ca. 30 mm" },
      { label: "Inleg", value: "7 segmenten natuurlijk structuurhout" },
    ],
    images: [
      "/images/products/studio/greep-hout-mozaiek-voor.jpg",
      "/images/products/studio/greep-hout-mozaiek-schuin.jpg",
      "/images/products/studio/greep-hout-mozaiek-perspectief.jpg",
      "/images/products/studio/greep-hout-mozaiek-kast.jpg",
    ],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-005",
    slug: "keukengreep-mat-zwart-strak-model",
    sku: "KAP-KG-0456",
    name: "Keukengreep Mat Zwart – Strakke Beugelgreep",
    shortDescription:
      "Tijdloze matzwarte keukengreep met slijtvaste fijnstructuur poedercoating en comfortabele greepruimte.",
    description:
      "Deze strak vormgegeven matzwarte meubelgreep past in vrijwel elk modern keukenontwerp. De rechte lijnen met licht afgeschuinde hoeken zorgen voor een prettige ergonomie bij zware pannenlades, koelkastdeuren en vaatwasserfronten.",
    category: "Keukengrepen",
    finish: "Mat zwart",
    material: "Massief metaal met poedercoating",
    priceEur: 11.95,
    inStock: true,
    stockCount: 40,
    featured: true,
    boormaatMm: null,
    projectionMm: 32,
    dimensions: [
      { label: "Uitsteekmaat (diepte)", value: "ca. 32 mm" },
      { label: "Oppervlak", value: "Krasvaste matzwarte coating" },
    ],
    images: [
      "/images/products/studio/greep-mat-zwart-schuin.jpg",
      "/images/products/studio/greep-mat-zwart-profiel.jpg",
      "/images/products/studio/greep-mat-zwart-kast.jpg",
      "/images/products/studio/greep-mat-zwart-onderzijde.jpg",
    ],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-006",
    slug: "design-keukengreep-gepolijst-chroom-golfprofiel",
    sku: "KAP-KG-0461",
    name: "Design Keukengreep Gepolijst Chroom – Organisch Golfprofiel",
    shortDescription:
      "Elegante, vloeiend gebogen keukengreep in hoogglans chroom met ergonomische handligging.",
    description:
      "Dankzij het subtiel golvende profiel en de afgeronde uiteinden ligt deze verchroomde designgreep bijzonder prettig in de hand. De spiegelglanzende afwerking sluit naadloos aan bij chromen keukenkranen en moderne lichte of hoogglans keukenfronten.",
    category: "Keukengrepen",
    finish: "Gepolijst chroom",
    material: "Massief verchroomd metaal",
    priceEur: 13.5,
    inStock: true,
    stockCount: 25,
    featured: false,
    boormaatMm: null,
    projectionMm: 28,
    dimensions: [
      { label: "Uitsteekmaat (diepte)", value: "ca. 28 mm" },
      { label: "Vormgeving", value: "Ergonomisch gebogen booggreep" },
    ],
    images: [
      "/images/products/studio/greep-chroom-golf-voor.jpg",
      "/images/products/studio/greep-chroom-golf-zijkant.jpg",
      "/images/products/studio/greep-chroom-golf-achter.jpg",
      "/images/products/studio/greep-chroom-golf-kast.jpg",
    ],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-007",
    slug: "meubelgreep-chroom-schuine-voet-modern",
    sku: "KAP-KG-0465",
    name: "Moderne Meubelgreep Hoogglans Chroom – Schuine Aanzet",
    shortDescription:
      "Slanke architectonische beugelgreep in gepolijst chroom met schuin oplopende uiteinden.",
    description:
      "Een strakke, eigentijdse meubelgreep waarbij de greepstang onder een elegante hoek overloopt in het kastfront. Doordat er geen uitstekende uiteinden zijn, kunt u nooit met kleding achter de greep blijven haken—ideaal voor intensief gebruikte familiekeukens.",
    category: "Keukengrepen",
    finish: "Gepolijst chroom",
    material: "Massief verchroomd metaal",
    priceEur: 12.95,
    inStock: true,
    stockCount: 25,
    featured: false,
    boormaatMm: null,
    projectionMm: 30,
    dimensions: [
      { label: "Uitsteekmaat (diepte)", value: "ca. 30 mm" },
      { label: "Model", value: "Gesloten beugel met schuine aanzet" },
    ],
    images: [
      "/images/products/studio/greep-chroom-hoek-schuin.jpg",
      "/images/products/studio/greep-chroom-hoek-boven.jpg",
      "/images/products/studio/greep-chroom-hoek-voor.jpg",
      "/images/products/studio/greep-chroom-hoek-kast.jpg",
    ],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-008",
    slug: "keukenscharnier-110-graden-volledige-opdek",
    sku: "KAP-SC-0430",
    name: "Keukenscharnier 110° Volledige Opdek (Rechte Arm – Ø 35 mm)",
    shortDescription:
      "Professioneel 35 mm potscharnier met rechte arm voor standaard opdekdeuren, inclusief kruismontageplaat.",
    description:
      "Het meest toegepaste keukenscharnier voor kastdeuren die volledig vóór de zijwand (corpus) van de keukenkast vallen. Voorzien van klikmontage en driedimensionale excentrische stelschroeven zodat elk keukenfront tijdens montage of renovatie tot op de millimeter nauwkeurig kan worden uitgelijnd.",
    category: "Scharnieren",
    finish: "Vernikkeld staal",
    material: "Gehard kwaliteitsstaal",
    priceEur: 5.95,
    inStock: true,
    stockCount: 100,
    featured: false,
    boormaatMm: "Potmaat Ø 35 mm (Schroefafstand 45–48 mm)",
    dimensions: [
      { label: "Openingshoek", value: "110 graden" },
      { label: "Toepassing", value: "Volledige opdek (rechte scharnierarm)" },
      { label: "Potboring", value: "Ø 35 mm (diepte 11,5 – 13 mm)" },
      { label: "Verstelbaarheid", value: "3D verstelbaar (hoogte, breedte, diepte)" },
    ],
    images: [
      "/images/products/studio/scharnier-opdek-boven.jpg",
      "/images/products/studio/scharnier-opdek-zijkant.jpg",
      "/images/products/studio/scharnier-opdek-onder.jpg",
      "/images/products/studio/scharnier-opdek-technisch.jpg",
    ],
    includedFasteners: "Inclusief kruismontageplaat met voorgemonteerde stelschroeven",
  },
  {
    id: "kap-009",
    slug: "keukenscharnier-110-graden-halve-opdek",
    sku: "KAP-SC-0436",
    name: "Keukenscharnier 110° Halve Opdek (9 mm Bocht – Ø 35 mm)",
    shortDescription:
      "Potscharnier met geknikte arm (9 mm bocht) voor middenwanden waar twee kastdeuren samenkomen.",
    description:
      "Speciaal ontworpen voor kastenwanden waarbij twee kastdeuren één gezamenlijk tussenschot (middenwand) delen. Door de geknikte arm van 9 mm valt elke deur precies over de helft van de middenwand, zodat beide deuren vrij kunnen openen zonder tegen elkaar aan te lopen.",
    category: "Scharnieren",
    finish: "Vernikkeld staal",
    material: "Gehard kwaliteitsstaal",
    priceEur: 6.25,
    inStock: true,
    stockCount: 80,
    featured: false,
    boormaatMm: "Potmaat Ø 35 mm (Halve opdek / 9 mm bocht)",
    dimensions: [
      { label: "Openingshoek", value: "110 graden" },
      { label: "Toepassing", value: "Halve opdek (dubbele deur op middenwand)" },
      { label: "Potboring", value: "Ø 35 mm" },
      { label: "Verstelbaarheid", value: "3D excentrisch verstelbaar" },
    ],
    images: [
      "/images/products/studio/scharnier-halfopdek-boven.jpg",
      "/images/products/studio/scharnier-halfopdek-zijkant.jpg",
      "/images/products/studio/scharnier-halfopdek-onder.jpg",
      "/images/products/studio/scharnier-halfopdek-technisch.jpg",
    ],
    includedFasteners: "Inclusief kruismontageplaat",
  },
  {
    id: "kap-010",
    slug: "keukenscharnier-110-graden-inliggend-hoge-bocht",
    sku: "KAP-SC-0442",
    name: "Hoekscharnier 45° (Diagonaalscharnier voor Hoekkasten – Ø 35 mm)",
    shortDescription:
      "Speciaal 45° hoekscharnier met gradenschaal op de arm voor diagonale boven- en onderhoekkasten (carrouselkasten).",
    description:
      "Dit 45° hoekscharnier (diagonaalscharnier) is speciaal ontworpen voor schuine hoekkasten waarbij de kastdeur onder een hoek van 45° (135° korpushoek) op de zijwand aansluit. Bovenop de gebogen scharnierarm bevindt zich een instelbare gradenschaal waarmee u de openings- en sluitingshoek exact kunt afstellen.",
    category: "Scharnieren",
    finish: "Vernikkeld staal",
    material: "Gehard kwaliteitsstaal",
    priceEur: 7.5,
    inStock: true,
    stockCount: 60,
    featured: false,
    boormaatMm: "Potmaat Ø 35 mm (45° Hoekkast / Diagonaal)",
    dimensions: [
      { label: "Toepassing", value: "45° / 135° diagonale hoekkasten" },
      { label: "Hoekinstelling", value: "Instelbare gradenschaal op de arm (+15° tot 45°)" },
      { label: "Montageplaat", value: "Inclusief H=2 kruismontageplaat" },
    ],
    images: [
      "/images/products/studio/scharnier-inliggend-zijkant.jpg",
      "/images/products/studio/scharnier-inliggend-boven.jpg",
      "/images/products/studio/scharnier-inliggend-onder.jpg",
      "/images/products/studio/scharnier-inliggend-technisch.jpg",
    ],
    includedFasteners: "Inclusief H=2 kruismontageplaat",
  },
  {
    id: "kap-011",
    slug: "groothoekscharnier-155-graden-nul-insprong-binnenlades",
    sku: "KAP-SC-0445",
    name: "Groothoekscharnier 155° Nul-Insprong (Voor Kasten met Binnenlades)",
    shortDescription:
      "Zwaar 7-assig speciaalscharnier met 155° openingshoek zodat binnenlades vrij langs de kastdeur schuiven.",
    description:
      "Onmisbaar in hoge voorraadkasten en apothekerskasten met uittrekbare binnenlades. Dankzij het 7-assige knikmechanisme zwenkt de kastdeur bij het openen direct buiten de binnenbreedte van de kast (nul-insprong), waardoor binnenlades zonder opvulstrips vrij naar buiten kunnen rollen.",
    category: "Scharnieren",
    finish: "Vernikkeld staal",
    material: "Zwaar verzinkt en vernikkeld staal",
    priceEur: 11.95,
    inStock: true,
    stockCount: 50,
    featured: false,
    boormaatMm: "Potmaat Ø 35 mm (Nul-insprong 155°)",
    dimensions: [
      { label: "Openingshoek", value: "155 graden (extra wijd)" },
      { label: "Speciale functie", value: "Nul-insprong voor vrije loop van binnenlades" },
      { label: "Mechanisme", value: "7-assig zwaar knikscharnier met klikmontage" },
    ],
    images: [
      "/images/products/studio/scharnier-groothoek-open.jpg",
      "/images/products/studio/scharnier-groothoek-boven.jpg",
      "/images/products/studio/scharnier-groothoek-gevouwen.jpg",
      "/images/products/studio/scharnier-groothoek-technisch.jpg",
    ],
    includedFasteners: "Inclusief kruismontageplaat met kliksluiting",
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getFeaturedProducts(limit = 4): Product[] {
  return products.filter((p) => p.featured).slice(0, limit);
}
