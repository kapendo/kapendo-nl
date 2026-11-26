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
    title: "Complete Keukenmontage & Kookeiland",
    location: "Regio Gelderland",
    category: "Keukenmontage",
    summary:
      "Volledige montage van een moderne hoekkeuken met vrijstaand spoel- en kookeiland, inclusief haakse uitlijning van fronten, werkbladplaatsing en inbouwapparatuur.",
    specs: [
      "Volledige kast- en eilandmontage",
      "Soft-close afstelling op alle lades",
      "Geborsteld nikkel & messing stanggrepen",
    ],
    image: "/images/projects/project-keukenmontage.svg",
  },
  {
    id: "proj-2",
    title: "Keukenrenovatie met Nieuw Beslag & Frontafstelling",
    location: "Regio Overijssel",
    category: "Keukenrenovatie",
    summary:
      "Bestaande kwaliteitskeuken voorzien van nieuwe 110° soft-close potscharnieren, herstelde ladegeleiders en antiek-bronzen komgrepen voor een compleet vernieuwde uitstraling.",
    specs: [
      "Vervanging van 24 scharnieren naar soft-close",
      "Montage van antiek-bronzen komgrepen",
      "Binnen 1 werkdag opgeleverd",
    ],
    image: "/images/projects/project-keukenrenovatie.svg",
  },
  {
    id: "proj-3",
    title: "Maatwerk Bijkeuken & Kastenwand tot Plafond",
    location: "Oost-Nederland",
    category: "Maatwerk Interieur",
    summary:
      "Op maat gemaakte kastenwand rondom wasmachine en droger op werkhoogte, afgewerkt met naadloze paslijsten tot aan het plafond en massief meubelbeslag.",
    specs: [
      "Maatwerk paslijsten en ombouw",
      "155° groothoekscharnieren voor binnenlades",
      "Duurzame vochtbestendige afwerking",
    ],
    image: "/images/projects/project-maatwerk-kastenwand.svg",
  },
];
