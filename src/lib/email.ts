/**
 * Server-side e-mailnotificaties via Resend REST API (geen extra npm-package nodig).
 * Zet in Vercel / .env.local:
 *   RESEND_API_KEY=re_xxxxxxxxx
 *   RESEND_FROM_EMAIL=Kapendo.nl <noreply@kapendo.nl>
 */

export interface OrderEmailPayload {
  orderNumber: string;
  paymentStatus: "betaald" | "in_afwachting" | "mislukt" | "demo";
  customer: {
    name: string;
    email: string;
    streetAddress: string;
    postalCode: string;
    city: string;
    country: string;
    notes?: string;
  };
  items: {
    name: string;
    quantity: number;
    priceEur: number;
  }[];
  grandTotalEur: string;
}

export interface QuoteEmailPayload {
  referenceId: string;
  projectType: string;
  name: string;
  email: string;
  postalCity: string;
  dimensionsNotes: string;
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function sendViaResend(params: {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, reason: "RESEND_API_KEY niet geconfigureerd" };
  }

  const from =
    process.env.RESEND_FROM_EMAIL?.trim() || "Kapendo.nl <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(params.to) ? params.to : [params.to],
        subject: params.subject,
        html: params.html,
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("[Kapendo Email] Resend API fout:", res.status, errText);
      return { sent: false, reason: `Resend HTTP ${res.status}` };
    }

    return { sent: true };
  } catch (err) {
    console.error("[Kapendo Email] Netwerkfout:", err);
    return { sent: false, reason: "Netwerkfout bij e-mailverzending" };
  }
}

export async function sendOrderNotificationEmails(
  payload: OrderEmailPayload,
  adminRecipient: string
): Promise<{ adminSent: boolean; customerSent: boolean }> {
  const statusLabel =
    payload.paymentStatus === "betaald"
      ? "BETAALD (Mollie)"
      : payload.paymentStatus === "in_afwachting"
        ? "In afwachting van betaling"
        : payload.paymentStatus === "mislukt"
          ? "Betaling mislukt / geannuleerd"
          : "Demo-modus";

  const itemsHtml = payload.items
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #e7e5e4;">${i.quantity}x ${escapeHtml(i.name)}</td>
          <td style="padding:8px 0;border-bottom:1px solid #e7e5e4;text-align:right;font-weight:600;">€ ${(Number(i.priceEur) * Number(i.quantity)).toFixed(2).replace(".", ",")}</td>
        </tr>`
    )
    .join("");

  const adminHtml = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;color:#1c1917;">
      <div style="background:#111618;color:#fff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <h2 style="margin:0;font-size:20px;">Nieuwe Kapendo.nl Bestelling: ${escapeHtml(payload.orderNumber)}</h2>
        <p style="margin:6px 0 0;color:#d4af37;font-size:13px;font-weight:700;">Betaalstatus: ${escapeHtml(statusLabel)}</p>
      </div>
      <div style="border:1px solid #e7e5e4;border-top:none;padding:24px;border-radius:0 0 12px 12px;">
        <h3 style="margin-top:0;font-size:14px;text-transform:uppercase;color:#78716c;">Klant &amp; Bezorgadres</h3>
        <p style="margin:0 0 16px;line-height:1.6;">
          <strong>${escapeHtml(payload.customer.name)}</strong><br/>
          ${escapeHtml(payload.customer.email)}<br/>
          ${escapeHtml(payload.customer.streetAddress)}<br/>
          ${escapeHtml(payload.customer.postalCode)} ${escapeHtml(payload.customer.city)} (${escapeHtml(payload.customer.country)})
          ${payload.customer.notes ? `<br/><em>Opmerking: ${escapeHtml(payload.customer.notes)}</em>` : ""}
        </p>

        <h3 style="font-size:14px;text-transform:uppercase;color:#78716c;">Artikelen</h3>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          ${itemsHtml}
          <tr>
            <td style="padding:12px 0;font-weight:700;">Totaal (incl. verzending &amp; btw)</td>
            <td style="padding:12px 0;text-align:right;font-weight:700;font-size:16px;">€ ${escapeHtml(payload.grandTotalEur.replace(".", ","))}</td>
          </tr>
        </table>
      </div>
    </div>
  `;

  const adminRes = await sendViaResend({
    to: adminRecipient,
    subject: `[Kapendo] Bestelling ${payload.orderNumber} (${statusLabel}) — €${payload.grandTotalEur}`,
    html: adminHtml,
    replyTo: payload.customer.email,
  });

  // Stuur ook een nette bevestiging naar de klant bij demo of betaalde bestelling
  let customerSent = false;
  if (
    payload.paymentStatus === "betaald" ||
    payload.paymentStatus === "demo"
  ) {
    const customerHtml = `
      <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;color:#1c1917;">
        <div style="background:#111618;color:#fff;padding:20px 24px;border-radius:12px 12px 0 0;">
          <h2 style="margin:0;font-size:20px;">Bedankt voor uw bestelling bij Kapendo.nl</h2>
          <p style="margin:6px 0 0;color:#d4af37;font-size:13px;">Bestelnummer: ${escapeHtml(payload.orderNumber)}</p>
        </div>
        <div style="border:1px solid #e7e5e4;border-top:none;padding:24px;border-radius:0 0 12px 12px;">
          <p>Beste ${escapeHtml(payload.customer.name)},</p>
          <p>Wij hebben uw bestelling in goede orde ontvangen. Zodra uw pakket is verzonden ontvangt u een update.</p>
          <table style="width:100%;border-collapse:collapse;font-size:14px;margin:16px 0;">
            ${itemsHtml}
            <tr>
              <td style="padding:12px 0;font-weight:700;">Totaal (incl. verzending &amp; btw)</td>
              <td style="padding:12px 0;text-align:right;font-weight:700;">€ ${escapeHtml(payload.grandTotalEur.replace(".", ","))}</td>
            </tr>
          </table>
          <p style="font-size:12px;color:#78716c;">Met vriendelijke groet,<br/>Kapendo.nl</p>
        </div>
      </div>
    `;

    const custRes = await sendViaResend({
      to: payload.customer.email,
      subject: `Orderbevestiging Kapendo.nl — ${payload.orderNumber}`,
      html: customerHtml,
    });
    customerSent = custRes.sent;
  }

  return { adminSent: adminRes.sent, customerSent };
}

export async function sendQuoteNotificationEmail(
  payload: QuoteEmailPayload,
  targetInbox: string
): Promise<boolean> {
  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;color:#1c1917;">
      <div style="background:#111618;color:#fff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <h2 style="margin:0;font-size:20px;">Nieuwe Aanvraag: ${escapeHtml(payload.referenceId)}</h2>
        <p style="margin:6px 0 0;color:#d4af37;font-size:13px;">${escapeHtml(payload.projectType)}</p>
      </div>
      <div style="border:1px solid #e7e5e4;border-top:none;padding:24px;border-radius:0 0 12px 12px;">
        <p><strong>Naam:</strong> ${escapeHtml(payload.name)}<br/>
        <strong>E-mail:</strong> ${escapeHtml(payload.email)}<br/>
        <strong>Plaats / Postcode:</strong> ${escapeHtml(payload.postalCity)}</p>
        <div style="background:#fafaf9;border:1px solid #e7e5e4;padding:14px;border-radius:8px;white-space:pre-line;">
          ${escapeHtml(payload.dimensionsNotes)}
        </div>
      </div>
    </div>
  `;

  const res = await sendViaResend({
    to: targetInbox,
    subject: `[Kapendo] ${payload.projectType} (${payload.referenceId}) — ${payload.name}`,
    html,
    replyTo: payload.email,
  });
  return res.sent;
}
