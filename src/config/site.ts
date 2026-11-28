export interface SiteConfig {
  name: string;
  domain: string;
  tagline: string;
  description: string;
  contactChannelLabel: string;
  region: string;
  businessAddress: {
    companyName: string;
    department: string;
    regionLine: string;
    country: string;
    returnNote: string;
  };
  legal: {
    // Byte-arrays zodat KvK- en btw-nummers nooit als platte tekst door scrapers/bots uit de HTML of broncode gekopieerd kunnen worden
    kvkCodes: number[];
    btwCodes: number[];
  };
  shipping: {
    standardCostEur: number;
    freeShippingThresholdEur: number;
    deliveryTimeDays: string;
  };
  vatRatePercent: number;
}

/**
 * Centrale publieke configuratie voor Kapendo.nl
 * Let op: Geen platte e-mailadressen, KvK- of btw-nummers in de HTML-broncode om spam-bots en scrapers te blokkeren.
 */
export const siteConfig: SiteConfig = {
  name: "Kapendo",
  domain: "kapendo.nl",
  tagline: "Keukenmontage, Maatwerk & Exclusief Meubelbeslag",
  description:
    "Kapendo.nl is uw specialist in vakkundige keukenmontage, keukenrenovatie, maatwerk interieurbouw en hoogwaardig meubelbeslag in Gelderland, Overijssel en heel Nederland.",
  contactChannelLabel: "Ons online contactformulier",
  region: "Gelderland / Overijssel / Nederland",
  businessAddress: {
    companyName: "Kapendo Keukens & Meubelbeslag",
    department: "Afdeling Webshop & Retouren",
    regionLine: "Regio Gelderland / Overijssel",
    country: "Nederland",
    returnNote:
      "Retourzendingen uitsluitend na aanmelding via ons online contactformulier voorzien van uw retournummer.",
  },
  legal: {
    // Gecodeerde byte-arrays voor KvK en BTW (worden client-side gerenderd via ProtectedLegalNumber)
    kvkCodes: [54, 51, 54, 49, 48, 54, 52, 57],
    btwCodes: [78, 76, 48, 48, 50, 52, 56, 52, 53, 53, 49, 66, 51, 57],
  },
  shipping: {
    standardCostEur: 6.95,
    freeShippingThresholdEur: 75.0,
    deliveryTimeDays: "1 – 3 werkdagen",
  },
  vatRatePercent: 21,
};
