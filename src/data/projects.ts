export interface ProjectItem {
  id: string;
  title: string;
  location: string;
  category: "Keukenmontage" | "Keukenrenovatie" | "Maatwerk Interieur";
  summary: string;
  specs: string[];
  image: string;
}

/**
 * Projectoverzicht voor / en /keukens.
 * Plaats eigen projectfoto's in `public/images/projects/` en pas het `image` pad aan.
 * Als een afbeelding nog niet aanwezig is of laadfouten geeft, toont de kaart een stijlvolle vakwerk-placeholder.
 */
export const projects: ProjectItem[] = [
  {
    id: "proj-1",
    title: "Complete Montage van Moderne Hoekkeuken",
    location: "Vlaardingen",
    category: "Keukenmontage",
    summary:
      "Volledige montage van een strakke, witte hoekkeuken met betonlook werkblad en bijpassende achterwand, inclusief haakse uitlijning van fronten en aansluitklare plaatsing van alle inbouwapparatuur.",
    specs: [
      "Plaatsing van onder-, boven- en hoge kasten",
      "Inbouw van oven, gaskookplaat, afzuigkap en spoelbak",
      "Nauwkeurige afstelling van fronten, lades en stanggrepen",
    ],
    image: "/images/projects/project-keukenmontage.jpg",
  },
  {
    id: "proj-2",
    title: "Keukenrenovatie met Lange Grepen & Frontafstelling",
    location: "Ede",
    category: "Keukenrenovatie",
    summary:
      "Bestaande hoogglans keuken opgefrist door de montage van nieuwe, lange gebogen chroomgrepen op alle deuren en lades, gecombineerd met het strak opnieuw afstellen van het beslag.",
    specs: [
      "Montage van lange gebogen chroomgrepen",
      "Herafstelling van scharnieren en ladegeleiders",
      "Direct een vernieuwde uitstraling op bestaande kasten",
    ],
    image: "/images/projects/project-keukenrenovatie.jpg",
  },
  {
    id: "proj-3",
    title: "Maatwerk Kastenwand met Bovenhangende Schuifdeuren",
    location: "Deventer",
    category: "Maatwerk Interieur",
    summary:
      "Op maat gemaakte kastenwand exact passend tussen twee muren (275 cm breed × 260 cm hoog) in een combinatie van matzwart en warm eikendecor, uitgevoerd met bovenhangende schuifdeuren tot aan het plafond.",
    specs: [
      "Exact op maat tussen twee muren (275 × 260 cm)",
      "Bovenhangend schuifdeursysteem met eiken afwerklijsten",
      "Stijlvolle combinatie van matzwart en eikendecor",
    ],
    image: "/images/projects/project-maatwerk-kastenwand.jpg",
  },
];
