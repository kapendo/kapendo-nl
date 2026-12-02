import { NextResponse } from "next/server";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import {
  db,
  isFirebaseConfigured,
  ensureAdminFirebaseSession,
  KAPENDO_COLLECTIONS,
} from "@/lib/firebase";
import { sendOrderNotificationEmails } from "@/lib/email";
import type { KapendoOrder, KapendoPaymentStatus } from "@/context/StoreContext";

function mapMollieStatus(mollieStatus: string): KapendoPaymentStatus {
  if (mollieStatus === "paid") return "betaald";
  if (
    mollieStatus === "failed" ||
    mollieStatus === "canceled" ||
    mollieStatus === "expired"
  ) {
    return "mislukt";
  }
  return "in_afwachting";
}

export async function POST(request: Request) {
  try {
    const mollieApiKey = process.env.MOLLIE_API_KEY?.trim();
    if (!mollieApiKey) {
      return NextResponse.json(
        { error: "MOLLIE_API_KEY ontbreekt" },
        { status: 500 }
      );
    }

    // Mollie stuurt standaard application/x-www-form-urlencoded met `id=tr_...`
    let paymentId = "";
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const json = (await request.json()) as { id?: string };
      paymentId = json.id || "";
    } else {
      const text = await request.text();
      const params = new URLSearchParams(text);
      paymentId = params.get("id") || "";
    }

    if (!paymentId) {
      return NextResponse.json({ error: "Geen payment id" }, { status: 400 });
    }

    // Verifieer de echte betaalstatus rechtstreeks bij Mollie
    const mollieRes = await fetch(
      `https://api.mollie.com/v2/payments/${encodeURIComponent(paymentId)}`,
      {
        headers: {
          Authorization: `Bearer ${mollieApiKey}`,
        },
      }
    );

    if (!mollieRes.ok) {
      return NextResponse.json(
        { error: "Kon betaalstatus niet ophalen bij Mollie" },
        { status: 502 }
      );
    }

    const paymentData = (await mollieRes.json()) as {
      id: string;
      status: string;
      amount?: { value: string };
      metadata?: { orderNumber?: string };
    };

    const mappedStatus = mapMollieStatus(paymentData.status);
    const orderNumber = paymentData.metadata?.orderNumber || "";

    if (isFirebaseConfigured && db) {
      await ensureAdminFirebaseSession();

      // Zoek de bestelling op basis van molliePaymentId of orderNumber
      const ordersCol = collection(db, KAPENDO_COLLECTIONS.ORDERS);
      let snap = await getDocs(
        query(ordersCol, where("molliePaymentId", "==", paymentId))
      );

      if (snap.empty && orderNumber) {
        snap = await getDocs(
          query(ordersCol, where("orderNumber", "==", orderNumber))
        );
      }

      const adminEmail =
        process.env.ORDER_NOTIFICATION_EMAIL ||
        Buffer.from("c2VsaW1Aa2FwZW5kby5ubA==", "base64").toString("utf-8");

      for (const orderDoc of snap.docs) {
        const orderData = orderDoc.data() as KapendoOrder;
        const wasAlreadyPaid = orderData.paymentStatus === "betaald";

        await updateDoc(doc(db, KAPENDO_COLLECTIONS.ORDERS, orderDoc.id), {
          paymentStatus: mappedStatus,
          molliePaymentId: paymentId,
        });

        // Stuur directe e-mailnotificatie zodra de betaling bevestigd is
        if (mappedStatus === "betaald" && !wasAlreadyPaid) {
          await sendOrderNotificationEmails(
            {
              orderNumber: orderData.orderNumber,
              paymentStatus: "betaald",
              customer: orderData.customer,
              items: orderData.items,
              grandTotalEur: Number(orderData.grandTotal || 0).toFixed(2),
            },
            adminEmail
          );
        }
      }
    }

    return NextResponse.json({ ok: true, status: mappedStatus });
  } catch (err) {
    console.error("[Kapendo Mollie Webhook] Fout:", err);
    return NextResponse.json({ error: "Webhook fout" }, { status: 500 });
  }
}
