import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { sendOrderNotificationEmails } from "@/lib/email";

interface CheckoutItemPayload {
  id: string;
  name: string;
  priceEur: number;
  quantity: number;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { customer, items } = body as {
      customer: {
        name: string;
        email: string;
        streetAddress: string;
        postalCode: string;
        city: string;
        country: string;
        notes?: string;
      };
      items: CheckoutItemPayload[];
    };

    if (
      !customer?.name ||
      !customer?.email ||
      !customer?.streetAddress ||
      !customer?.postalCode ||
      !customer?.city ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        {
          error:
            "Onvolledige bestelgegevens. Controleer uw adresgegevens en winkelwagen.",
        },
        { status: 400 }
      );
    }

    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.priceEur) * Number(item.quantity),
      0
    );
    const shipping =
      subtotal >= siteConfig.shipping.freeShippingThresholdEur
        ? 0
        : siteConfig.shipping.standardCostEur;
    const grandTotal = subtotal + shipping;
    const orderNumber = `KAP-ORD-${Date.now().toString().slice(-6)}`;

    const mollieApiKey = process.env.MOLLIE_API_KEY;
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    // Verkoop- en bestelnotificaties gaan naar de geconfigureerde order-inbox
    const salesNotificationEmail =
      process.env.ORDER_NOTIFICATION_EMAIL ||
      Buffer.from("c2VsaW1Aa2FwZW5kby5ubA==", "base64").toString("utf-8");

    console.info("[Kapendo Bestelling / Verkoop Notificatie]", {
      orderNumber,
      notifyTo: salesNotificationEmail,
      customerName: customer.name,
      customerEmail: customer.email,
      city: customer.city,
      grandTotalEur: grandTotal.toFixed(2),
      itemCount: items.length,
    });

    // Als er nog geen echte MOLLIE_API_KEY is ingesteld, geef een duidelijke demo/simulatie-respons terug
    if (
      !mollieApiKey ||
      mollieApiKey.includes("xxxx") ||
      mollieApiKey.trim() === ""
    ) {
      await sendOrderNotificationEmails(
        {
          orderNumber,
          paymentStatus: "demo",
          customer,
          items,
          grandTotalEur: grandTotal.toFixed(2),
        },
        salesNotificationEmail
      );

      return NextResponse.json({
        mode: "sandbox_stub",
        orderNumber,
        amountEur: grandTotal.toFixed(2),
        checkoutUrl: `/afrekenen?status=demo-succes&order=${orderNumber}`,
        message:
          "MOLLIE_API_KEY is nog niet geconfigureerd in Vercel / .env.local. Bestelling is verwerkt in veilige demonstratiemodus.",
      });
    }

    // Voeg alleen een webhookUrl toe op een publiek HTTPS-domein (Mollie weigert localhost)
    const isPublicHttps =
      siteUrl.startsWith("https://") && !siteUrl.includes("localhost");

    // Echte Mollie v2 Payments REST API aanroep (geen extra zware SDK nodig)
    const mollieResponse = await fetch("https://api.mollie.com/v2/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${mollieApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: {
          currency: "EUR",
          value: grandTotal.toFixed(2),
        },
        description: `Kapendo.nl Bestelling ${orderNumber}`,
        redirectUrl: `${siteUrl}/afrekenen?status=betaald&order=${orderNumber}`,
        ...(isPublicHttps
          ? { webhookUrl: `${siteUrl}/api/mollie/webhook` }
          : {}),
        metadata: {
          orderNumber,
          customerName: customer.name,
          customerEmail: customer.email,
          city: customer.city,
        },
      }),
    });

    const mollieData = await mollieResponse.json();

    if (!mollieResponse.ok || !mollieData?._links?.checkout?.href) {
      return NextResponse.json(
        {
          error:
            mollieData?.detail ||
            "Kon geen betaalsessie starten bij Mollie. Controleer uw MOLLIE_API_KEY.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      mode: "live_mollie",
      orderNumber,
      paymentId: mollieData.id,
      checkoutUrl: mollieData._links.checkout.href,
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "Er is een onverwachte fout opgetreden bij het aanmaken van de betaling.",
      },
      { status: 500 }
    );
  }
}
