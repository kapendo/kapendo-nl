import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      projectType,
      name,
      email,
      postalCity,
      dimensionsNotes,
      honeypot,
    } = body;

    // Anti-spam honeypot check
    if (honeypot) {
      return NextResponse.json({
        ok: true,
        referenceId: "KAP-200",
      });
    }

    if (!name || !email || !postalCity || !dimensionsNotes) {
      return NextResponse.json(
        {
          error:
            "Vul alstublieft alle verplichte velden in (naam, e-mailadres, plaats en toelichting).",
        },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(email))) {
      return NextResponse.json(
        { error: "Voer een geldig e-mailadres in." },
        { status: 400 }
      );
    }

    const referenceId = `KAP-${Date.now().toString().slice(-6)}`;

    /**
     * KLAAR VOOR E-MAIL OF FIREBASE KOPPELING:
     * Hier kunt u later bijv. Resend, Nodemailer of Firebase Firestore aankoppelen
     * om de aanvraag direct naar `siteConfig.contactEmail` (info@kapendo.nl) te sturen.
     */
    console.info("[Kapendo Offerte/Contact Ontvangen]", {
      referenceId,
      to: siteConfig.contactEmail,
      projectType: projectType || "Algemeen contact",
      name: String(name).trim(),
      email: String(email).trim(),
      postalCity: String(postalCity).trim(),
      dimensionsNotes: String(dimensionsNotes).trim(),
      receivedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      ok: true,
      referenceId,
      message: "Uw aanvraag is succesvol geregistreerd.",
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "De aanvraag kon niet worden verwerkt. Controleer uw invoer en probeer het opnieuw.",
      },
      { status: 500 }
    );
  }
}
