import { NextResponse } from "next/server";
import { sendQuoteNotificationEmail } from "@/lib/email";

// Server-side ontvangers (niet zichtbaar in de browser of HTML-broncode)
// Standaard ingesteld via environment variables in Vercel / .env.local
function getServerRecipient(
  type: "contact" | "klantenservice" | "facturen"
): string {
  if (type === "facturen" && process.env.FACTUREN_EMAIL) {
    return process.env.FACTUREN_EMAIL;
  }
  if (type === "klantenservice" && process.env.KLANTENSERVICE_EMAIL) {
    return process.env.KLANTENSERVICE_EMAIL;
  }
  if (process.env.CONTACT_FORM_TO_EMAIL) {
    return process.env.CONTACT_FORM_TO_EMAIL;
  }
  // Standaard voor contactformulier: klantenservice inbox (Base64-gecodeerd zodat geen platte tekst in src/ staat)
  return Buffer.from("a2xhbnRlbnNlcnZpY2VAa2FwZW5kby5ubA==", "base64").toString(
    "utf-8"
  );
}

const MIN_SUBMISSION_TIME_MS = 2000;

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
      formLoadedAt,
      elapsedMs,
      turnstileToken,
    } = body;

    // 1. Anti-spam honeypot check: indien ingevuld door een bot, stilzwijgend negeren
    if (typeof honeypot === "string" && honeypot.trim().length > 0) {
      return NextResponse.json({
        ok: true,
        silentlyRejected: true,
        referenceId: "KAP-200",
      });
    }

    // 2. Minimale invultijd controle (blokkeer geautomatiseerde scripts die sneller dan 2 seconden na paginalading verzenden)
    const serverElapsed =
      typeof formLoadedAt === "number" && formLoadedAt > 0
        ? Date.now() - formLoadedAt
        : typeof elapsedMs === "number"
          ? elapsedMs
          : MIN_SUBMISSION_TIME_MS;

    if (
      (typeof elapsedMs === "number" && elapsedMs < MIN_SUBMISSION_TIME_MS) ||
      serverElapsed < MIN_SUBMISSION_TIME_MS
    ) {
      return NextResponse.json(
        {
          error:
            "Het formulier is te snel na het laden verzonden (bot-beveiliging). Wacht enkele seconden en probeer het opnieuw.",
        },
        { status: 429 }
      );
    }

    // 3. Optionele Cloudflare Turnstile server-side verificatie (wordt overgeslagen zolang TURNSTILE_SECRET_KEY nog niet is ingesteld)
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY?.trim();
    if (turnstileSecret) {
      if (!turnstileToken || typeof turnstileToken !== "string") {
        return NextResponse.json(
          {
            error:
              "Beveiligingscontrole (Cloudflare Turnstile) ontbreekt. Vernieuw de pagina en probeer het opnieuw.",
          },
          { status: 400 }
        );
      }

      const verifyRes = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            secret: turnstileSecret,
            response: turnstileToken,
          }),
        }
      );
      const verifyData = (await verifyRes.json()) as { success?: boolean };
      if (!verifyData.success) {
        return NextResponse.json(
          {
            error:
              "De Cloudflare Turnstile beveiligingscontrole is niet geslaagd. Probeer het opnieuw.",
          },
          { status: 403 }
        );
      }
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
     * om de aanvraag direct naar de geconfigureerde server-side inbox te sturen.
     */
    const targetInbox = getServerRecipient("contact");
    const ccServiceInbox =
      process.env.KLANTENSERVICE_EMAIL ||
      Buffer.from("a2xhbnRlbnNlcnZpY2VAa2FwZW5kby5ubA==", "base64").toString(
        "utf-8"
      );

    console.info("[Kapendo Offerte/Contact Ontvangen]", {
      referenceId,
      to: targetInbox,
      cc: ccServiceInbox,
      projectType: projectType || "Algemeen contact",
      name: String(name).trim(),
      email: String(email).trim(),
      postalCity: String(postalCity).trim(),
      dimensionsNotes: String(dimensionsNotes).trim(),
      receivedAt: new Date().toISOString(),
    });

    const emailSent = await sendQuoteNotificationEmail(
      {
        referenceId,
        projectType: projectType || "Algemeen contact",
        name: String(name).trim(),
        email: String(email).trim(),
        postalCity: String(postalCity).trim(),
        dimensionsNotes: String(dimensionsNotes).trim(),
      },
      targetInbox
    );

    return NextResponse.json({
      ok: true,
      referenceId,
      emailSent,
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
