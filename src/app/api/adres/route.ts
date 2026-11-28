import { NextResponse } from "next/server";

/**
 * Gratis Nederlandse Overheids-Adreszoeker (PDOK Locatieserver / Kadaster BAG)
 * - 100% gratis, geen API-sleutel of creditcard nodig.
 * - Ondersteunt:
 *   1) Exacte lookup op Postcode + Huisnummer: GET /api/adres?postcode=7311AA&huisnummer=1
 *   2) Autocomplete zoeksuggesties tijdens typen: GET /api/adres?q=Hoofdstraat+12+Apeldoorn
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawPostcode = (searchParams.get("postcode") || "")
      .replace(/\s+/g, "")
      .toUpperCase();
    const rawHouseNumber = (searchParams.get("huisnummer") || "").trim();
    const rawQuery = (searchParams.get("q") || "").trim();

    // Modus 1: Exacte Postcode + Huisnummer check (bijv. 7311AA + 12)
    if (rawPostcode && rawHouseNumber) {
      const cleanNumMatch = rawHouseNumber.match(/^(\d+)/);
      const baseNum = cleanNumMatch ? cleanNumMatch[1] : rawHouseNumber;

      const pdokUrl = `https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?fq=type:adres&fq=postcode:${encodeURIComponent(
        rawPostcode
      )}&fq=huisnummer:${encodeURIComponent(baseNum)}&rows=5`;

      const res = await fetch(pdokUrl, {
        headers: { Accept: "application/json" },
      });

      if (!res.ok) {
        return NextResponse.json(
          { found: false, error: "Adresdienst tijdelijk niet bereikbaar" },
          { status: 502 }
        );
      }

      const data = await res.json();
      const docs = data?.response?.docs || [];

      if (docs.length === 0) {
        return NextResponse.json({
          found: false,
          message: "Geen adres gevonden voor deze postcode en huisnummer.",
        });
      }

      const best = docs[0];
      const formattedPostcode =
        rawPostcode.length === 6
          ? `${rawPostcode.slice(0, 4)} ${rawPostcode.slice(4)}`
          : best.postcode || rawPostcode;

      return NextResponse.json({
        found: true,
        street: best.straatnaam || "",
        houseNumber: rawHouseNumber,
        streetAddress: `${best.straatnaam || ""} ${rawHouseNumber}`.trim(),
        postalCode: formattedPostcode,
        city: best.woonplaatsnaam || best.gemeentenaam || "",
        municipality: best.gemeentenaam || "",
        province: best.provincienaam || "",
        displayName: best.weergavenaam || "",
      });
    }

    // Modus 2: Autocomplete tijdens het typen van straat, postcode of woonplaats
    if (rawQuery.length >= 2) {
      const pdokSuggestUrl = `https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?fq=type:(adres OR postcode OR woonplaats)&q=${encodeURIComponent(
        rawQuery
      )}&rows=6`;

      const res = await fetch(pdokSuggestUrl, {
        headers: { Accept: "application/json" },
      });

      if (!res.ok) {
        return NextResponse.json({ suggestions: [] });
      }

      const data = await res.json();
      const docs = data?.response?.docs || [];

      const suggestions = docs.map((d: Record<string, unknown>) => {
        const pc = String(d.postcode || "");
        const formattedPc =
          pc.length === 6 ? `${pc.slice(0, 4)} ${pc.slice(4)}` : pc;
        const street = String(d.straatnaam || "");
        const num = String(d.huis_nlt || d.huisnummer || "");
        const city = String(d.woonplaatsnaam || d.gemeentenaam || "");

        return {
          id: String(d.id || Math.random()),
          label: String(d.weergavenaam || `${street} ${num}, ${formattedPc} ${city}`),
          street,
          houseNumber: num,
          streetAddress: num ? `${street} ${num}`.trim() : street,
          postalCode: formattedPc,
          city,
        };
      });

      return NextResponse.json({ suggestions });
    }

    return NextResponse.json({ suggestions: [] });
  } catch {
    return NextResponse.json(
      { found: false, suggestions: [] },
      { status: 500 }
    );
  }
}
