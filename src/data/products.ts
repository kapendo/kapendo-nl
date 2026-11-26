export type ProductCategory =
  | "Keukengrepen"
  | "Komgrepen"
  | "Scharnieren"
  | "Overig beslag";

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
}

export const PRODUCT_CATEGORIES: Array<"Alle" | ProductCategory> = [
  "Alle",
  "Keukengrepen",
  "Komgrepen",
  "Scharnieren",
  "Overig beslag",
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
    slug: "stanggreep-geborsteld-nikkel-goud-accent",
    sku: "KAP-SG-0481",
    name: "Stanggreep Geborsteld Nikkel & Messing Accent",
    shortDescription:
      "Massieve design stanggreep met fijn geborsteld nikkel en warme goud-/messingkleurige voetjes.",
    description:
      "Deze hoogwaardige twee-kleurige stanggreep combineert de tijdloze rust van geborsteld nikkel met subtiele messing/goudkleurige details bij de aanzet. Dankzij de solide afwerking ligt de greep prettig in de hand en geeft hij zowel moderne als klassieke keukenfronten direct een luxe, ambachtelijke uitstraling.",
    category: "Keukengrepen",
    finish: "Geborsteld nikkel / Goud-accent",
    material: "Massief metaallegering",
    priceEur: 14.95,
    inStock: true,
    featured: true,
    boormaatMm: null, // Vul hier later eenvoudig bijv. 128 of 160 in
    totalLengthMm: null,
    projectionMm: 34,
    dimensions: [
      { label: "Uitsteekmaat (diepte)", value: "ca. 34 mm" },
      { label: "Montagedraad", value: "M4 binnendraad" },
    ],
    images: [
      "/images/products/IMG_0481.jpeg",
      "/images/products/IMG_0480.jpeg",
      "/images/products/IMG_0479.jpeg",
      "/images/products/IMG_0473.jpg",
    ],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-002",
    slug: "komgreep-antiek-brons-klassiek",
    sku: "KAP-KG-0483",
    name: "Komgreep Antiek Brons / Verouderd Messing",
    shortDescription:
      "Karaktervolle landelijke komgreep in warm antiek brons met verfijnd patina.",
    description:
      "Een authentieke komgreep met een rijke antiek-bronzen en verouderd-messing finish. Perfect voor landelijke keukens, shaker-kasten, ladekasten en maatwerk bijkeukens. De gesloten komvorm zorgt voor een comfortabele greep bij zware keukenlades.",
    category: "Komgrepen",
    finish: "Antiek brons / Messing",
    material: "Gegoten zamak met bronspatina",
    priceEur: 12.5,
    inStock: true,
    featured: true,
    boormaatMm: null, // Vul hier later eenvoudig bijv. 64 of 96 in
    totalLengthMm: null,
    projectionMm: 26,
    dimensions: [
      { label: "Uitsteekmaat (diepte)", value: "ca. 26 mm" },
      { label: "Bevestiging", value: "Verborgen achterzijde M4" },
    ],
    images: [
      "/images/products/IMG_0483.jpeg",
      "/images/products/IMG_0482.jpeg",
      "/images/products/IMG_0484.png",
    ],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-003",
    slug: "keukengreep-industrieel-ribbelprofiel-0475",
    sku: "KAP-KG-0475",
    name: "Design Keukengreep Fijn Profiel – Donker Brons",
    shortDescription:
      "Slanke meubelgreep met subtiele textuur en hoogwaardige slijtvaste coating.",
    description:
      "Deze veelzijdige keukengreep biedt uitstekende grip en een verfijnd silhouet op zowel matte als houtnerf keukenfronten. Geschikt voor horizontale plaatsing op brede voorraadlades en verticale montage op hoge koelkast- of apothekerskasten.",
    category: "Keukengrepen",
    finish: "Donker brons / Antraciet",
    material: "Massief metaal",
    priceEur: 13.95,
    inStock: true,
    featured: true,
    boormaatMm: null,
    images: ["/images/products/IMG_0475.jpg"],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-004",
    slug: "keukengreep-modern-geborsteld-0474",
    sku: "KAP-KG-0474",
    name: "Meubelgreep Geborsteld Staal – Recht Model",
    shortDescription:
      "Strakke, ergonomische handgreep met afgeronde binnenzijde voor dagelijks intensief gebruik.",
    description:
      "Een tijdloze meubelgreep die naadloos aansluit bij hedendaagse keukens en maatwerk garderobekasten. Het oppervlak is fijn geborsteld waardoor vingerafdrukken nauwelijks zichtbaar zijn en het materiaal jarenlang mooi blijft.",
    category: "Keukengrepen",
    finish: "Geborsteld RVS-look",
    material: "RVS / Metaallegering",
    priceEur: 11.95,
    inStock: true,
    featured: true,
    boormaatMm: null,
    images: ["/images/products/IMG_0474.jpg"],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-005",
    slug: "stanggreep-nikkel-goud-detail-edition",
    sku: "KAP-SG-0480",
    name: "Booggreep Nikkel & Goud – Maatwerk Serie",
    shortDescription:
      "Elegante tweekleurige greep voor bovenkasten, onderkasten en vaatwasserfronten.",
    description:
      "Onderdeel van onze tweekleurige nikkel- & messingcollectie. Ideaal om te combineren op verschillende kastbreedtes binnen dezelfde keuken voor een rustig en harmonieus totaalbeeld.",
    category: "Keukengrepen",
    finish: "Geborsteld nikkel / Goud-accent",
    material: "Massief metaallegering",
    priceEur: 14.95,
    inStock: true,
    featured: false,
    boormaatMm: null,
    images: [
      "/images/products/IMG_0480.jpeg",
      "/images/products/IMG_0481.jpeg",
    ],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-006",
    slug: "komgreep-verouderd-messing-studio",
    sku: "KAP-KG-0484",
    name: "Komgreep Verouderd Messing – Studio Uitvoering",
    shortDescription:
      "Vrijstaande studio-uitvoering van onze populaire antiek-messing komgreep voor lades.",
    description:
      "Deze klassieke komgreep geeft direct karakter aan zowel gerenoveerde keukens als nieuwe maatwerk ladekasten. De matte patina-afwerking combineert prachtig met donkergroene, antraciete en eikenhouten fronten.",
    category: "Komgrepen",
    finish: "Verouderd messing",
    material: "Gegoten zamak",
    priceEur: 12.5,
    inStock: true,
    featured: false,
    boormaatMm: null,
    images: [
      "/images/products/IMG_0484.png",
      "/images/products/IMG_0483.jpeg",
    ],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-007",
    slug: "keukengreep-mat-zwart-architectural",
    sku: "KAP-KG-1007",
    name: "Strakke Keukengreep Mat Zwart – Poedercoating",
    shortDescription:
      "Minimalistische zwarte beugelgreep met krasvaste fijnstructuur poedercoating.",
    description:
      "Een strak vormgegeven matzwarte keukengreep die prachtig contrasteert op lichte fronten of juist subtiel wegvalt op donkere houtlook en zwarte keukens. Voorzien van een duurzame, vochtbestendige coating.",
    category: "Keukengrepen",
    finish: "Mat zwart",
    material: "Geanodiseerd aluminium / Staal",
    priceEur: 10.95,
    inStock: true,
    featured: false,
    boormaatMm: null,
    images: ["/images/products/IMG_0473.jpg"],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-008",
    slug: "meubelgreep-geborsteld-messing-warm-goud",
    sku: "KAP-KG-1008",
    name: "Cilindergreep Geborsteld Messing (Warm Goud)",
    shortDescription:
      "Verfijnde cilindrische greep in geborsteld messing voor een stijlvol gouden accent.",
    description:
      "Breng warmte in uw keuken of badkamermeubel met deze slanke greep in geborsteld messing. Combineert uitstekend met messing kranen, spoelbakken en donkere natuursteen werkbladen.",
    category: "Keukengrepen",
    finish: "Geborsteld messing",
    material: "Massief messing / Metaal",
    priceEur: 15.95,
    inStock: true,
    featured: false,
    boormaatMm: null,
    images: ["/images/products/IMG_0479.jpeg"],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-009",
    slug: "komgreep-mat-zwart-landelijk-modern",
    sku: "KAP-KM-1009",
    name: "Komgreep Mat Zwart – Modern Landelijk",
    shortDescription:
      "Stoere matzwarte komgreep voor keukenlades, apothekerskasten en dressoirs.",
    description:
      "De bekende ergonomische vorm van een klassieke komgreep, uitgevoerd in een eigentijdse matzwarte finish. Geeft een moderne twist aan shaker-keukens en houten fronten.",
    category: "Komgrepen",
    finish: "Mat zwart",
    material: "Metaallegering met poedercoating",
    priceEur: 11.95,
    inStock: true,
    featured: false,
    boormaatMm: null,
    images: ["/images/products/IMG_0482.jpeg"],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-010",
    slug: "komgreep-geborsteld-nikkel-tijdloos",
    sku: "KAP-KM-1010",
    name: "Komgreep Geborsteld Nikkel – Tijdloos Model",
    shortDescription:
      "Sierlijke komgreep met zijdezachte nikkel-finish, passend bij RVS keukenapparatuur.",
    description:
      "Deze komgreep in geborsteld nikkel sluit qua kleurtoon naadloos aan op roestvrijstalen ovens, kookplaten en kranen. Een duurzame keuze voor keukenrenovatie zonder nieuwe fronten te hoeven plaatsen.",
    category: "Komgrepen",
    finish: "Geborsteld nikkel",
    material: "Zamak vernikkeld en geborsteld",
    priceEur: 12.95,
    inStock: true,
    featured: false,
    boormaatMm: null,
    images: ["/images/products/IMG_0483.jpeg"],
    includedFasteners: "Inclusief 2x M4 montageschroeven (25 mm)",
  },
  {
    id: "kap-011",
    slug: "potscharnier-softclose-110-graden-opdek",
    sku: "KAP-SC-2001",
    name: "Keukenscharnier Soft-Close 110° – Volledige Opdek",
    shortDescription:
      "Professioneel 35 mm potscharnier met geïntegreerde soft-close demping en klikmontage.",
    description:
      "Hoogwaardig meubelscharnier met ingebouwde hydraulische demper voor geruisloos sluiten van keukendeuren. Voorzien van 3D-verstelling (hoogte, breedte en diepte) zodat elk kastfront millimeterprecies kan worden afgesteld tijdens keukenmontage of renovatie.",
    category: "Scharnieren",
    finish: "Vernikkeld staal",
    material: "Gehard kwaliteitsstaal",
    priceEur: 5.95,
    inStock: true,
    featured: true,
    boormaatMm: null, // Bijv. later "Potmaat Ø 35 mm / H.o.h. 45 mm"
    dimensions: [
      { label: "Openingshoek", value: "110 graden" },
      { label: "Potboring diameter", value: "Ø 35 mm" },
      { label: "Verstelbaarheid", value: "3D excentrisch verstelbaar" },
    ],
    images: ["/images/products/hinge-softclose-110.svg"],
    includedFasteners: "Inclusief kruismontageplaat en afdekkapjes",
  },
  {
    id: "kap-012",
    slug: "potscharnier-softclose-half-opdek",
    sku: "KAP-SC-2002",
    name: "Keukenscharnier Soft-Close 110° – Halve Opdek",
    shortDescription:
      "Potscharnier met demping voor middelste kastwanden waar twee deuren samenkomen.",
    description:
      "Speciaal ontwikkeld voor kastenwanden waarbij twee deuren één tussenschot delen. Dankzij de geknikte scharnierarm en geïntegreerde soft-close sluiting bewegen beide deuren soepel zonder elkaar te raken.",
    category: "Scharnieren",
    finish: "Vernikkeld staal",
    material: "Gehard kwaliteitsstaal",
    priceEur: 6.25,
    inStock: true,
    featured: false,
    boormaatMm: null,
    dimensions: [
      { label: "Openingshoek", value: "110 graden" },
      { label: "Toepassing", value: "Halve opdek (dubbele deur op middenwand)" },
    ],
    images: ["/images/products/hinge-half-overlay.svg"],
    includedFasteners: "Inclusief montageplaat",
  },
  {
    id: "kap-013",
    slug: "groothoekscharnier-155-graden-voorraadkast",
    sku: "KAP-SC-2003",
    name: "Groothoekscharnier 155° Nul-insprong (Voor Binnenlades)",
    shortDescription:
      "Speciaalscharnier met 155° openingshoek zodat binnenlades vrij kunnen uitschuiven.",
    description:
      "Onmisbaar bij hoge voorraadkasten of apothekerskasten met binnenlades. Door de nul-insprong draait de kastdeur volledig buiten de deuropening weg, zodat uittrekbare voorraadlades nooit tegen het deurfront aanlopen.",
    category: "Scharnieren",
    finish: "Vernikkeld staal",
    material: "Zwaar verzinkt en vernikkeld staal",
    priceEur: 11.5,
    inStock: true,
    featured: false,
    boormaatMm: null,
    dimensions: [
      { label: "Openingshoek", value: "155 graden (nul-insprong)" },
      { label: "Demping", value: "Geïntegreerde soft-close" },
    ],
    images: ["/images/products/hinge-wide-155.svg"],
    includedFasteners: "Inclusief kruismontageplaat",
  },
  {
    id: "kap-014",
    slug: "meubelknop-massief-messing-antiek",
    sku: "KAP-OB-3001",
    name: "Meubelknop Antiek Brons – Rond Ø 32 mm",
    shortDescription:
      "Bijpassende ronde meubelknop voor smalle kastdeuren, vitrinekasten en bijkeukens.",
    description:
      "Combineer onze komgrepen op de lades met deze bijpassende ronde meubelknop op de boven- en onderkastdeuren. Voorzien van een stevige voet met verdraaiingsbeveiliging.",
    category: "Overig beslag",
    finish: "Antiek brons / Messing",
    material: "Massief messing",
    priceEur: 7.95,
    inStock: true,
    featured: false,
    boormaatMm: "Enkelschroefs (1 boorgat M4)",
    dimensions: [
      { label: "Diameter knop", value: "Ø 32 mm" },
      { label: "Hoogte", value: "29 mm" },
    ],
    images: ["/images/products/knob-antique-brass.svg"],
    includedFasteners: "Inclusief 1x M4 montageschroef (25 mm)",
  },
  {
    id: "kap-015",
    slug: "push-to-open-druksnapper-greeploos",
    sku: "KAP-OB-3002",
    name: "Push-to-Open Druksnapper met Magneet & Adapter",
    shortDescription:
      "Voor greeploze bovenkasten en maatwerk interieurdeuren die openen met één lichte druk.",
    description:
      "Wilt u een deel van uw keuken (zoals hoge bovenkasten) greeploos uitvoeren? Met deze instelbare push-to-open druksnapper opent u elk kastfront met een lichte aanraking. De sluitspeling is fijn afstelbaar door aan de kop te draaien.",
    category: "Overig beslag",
    finish: "Antraciet / Grijs",
    material: "Slijtvast kunststof & staalmagneet",
    priceEur: 6.5,
    inStock: true,
    featured: false,
    boormaatMm: null,
    dimensions: [
      { label: "Uitwerpweg", value: "38 mm (lang model)" },
      { label: "Montage", value: "Opbouw met adapter of inboring Ø 10 mm" },
    ],
    images: ["/images/products/push-to-open-latch.svg"],
    includedFasteners: "Inclusief opbouwadapter en zelfklevende/schroefbare tegenplaat",
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getFeaturedProducts(limit = 4): Product[] {
  return products.filter((p) => p.featured).slice(0, limit);
}
