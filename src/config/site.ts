export interface SiteConfig {
  name: string;
  domain: string;
  tagline: string;
  description: string;
  contactEmail: string;
  region: string;
  businessAddress: {
    companyName: string;
    department: string;
    regionLine: string;
    country: string;
    returnNote: string;
  };
  legal: {
    kvkNumber: string;
    btwNumber: string;
  };
  shipping: {
    standardCostEur: number;
    freeShippingThresholdEur: number;
    deliveryTimeDays: string;
  };
  vatRatePercent: number;
}

/**
 * Centrale configuratie voor Kapendo.nl
 * Let op: Geen privételefoonnummers, privé-e-mailadressen of woonadressen plaatsen.
 * Vul hieronder later eenvoudig het zakelijke KvK- en btw-identificatienummer in.
 */
export const siteConfig: SiteConfig = {
  name: "Kapendo",
  domain: "kapendo.nl",
  tagline: "Keukenmontage, Maatwerk & Exclusief Meubelbeslag",
  description:
    "Kapendo.nl is uw specialist in vakkundige keukenmontage, keukenrenovatie, maatwerk interieurbouw en hoogwaardig meubelbeslag in Gelderland, Overijssel en heel Nederland.",
  contactEmail: "info@kapendo.nl",
  region: "Gelderland / Overijssel / Nederland",
  businessAddress: {
    companyName: "Kapendo Keukens & Meubelbeslag",
    department: "Afdeling Webshop & Retouren",
    regionLine: "Regio Gelderland / Overijssel",
    country: "Nederland",
    returnNote:
      "Retourzendingen uitsluitend na aanmelding via info@kapendo.nl voorzien van uw retournummer.",
  },
  legal: {
    kvkNumber: "TODO_KVK", // Vervang door uw 8-cijferige KvK-nummer
    btwNumber: "TODO_BTW", // Vervang door uw btw-id (bijv. NL000000000B01)
  },
  shipping: {
    standardCostEur: 6.95,
    freeShippingThresholdEur: 75.0,
    deliveryTimeDays: "1 – 3 werkdagen",
  },
  vatRatePercent: 21,
};
