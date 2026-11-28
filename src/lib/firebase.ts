import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";
import { getStorage, FirebaseStorage } from "firebase/storage";

/**
 * Kapendo.nl Firebase Configuratie
 * Kan probleemloos hetzelfde Firebase-project & Storage-bucket delen met bijv. Buurtfixer.
 * Alle collecties en bestanden van Kapendo gebruiken een strikte 'kapendo_' / 'kapendo/' prefix:
 * - Firestore collecties:
 *   - kapendo_products
 *   - kapendo_orders
 *   - kapendo_quotes
 *   - kapendo_users
 * - Firebase Storage pad:
 *   - kapendo/products/<bestandsnaam>
 */
export const KAPENDO_COLLECTIONS = {
  PRODUCTS: "kapendo_products",
  ORDERS: "kapendo_orders",
  QUOTES: "kapendo_quotes",
  USERS: "kapendo_users",
} as const;

export const KAPENDO_STORAGE_FOLDER = "kapendo/products";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    !firebaseConfig.apiKey.includes("TODO")
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
  } catch (err) {
    console.warn("Firebase initialisatie waarschuwing:", err);
  }
}

export { app, auth, db, storage };

/**
 * Controleert of een e-mailadres admin-rechten heeft voor /admin.
 * Alleen het hoofd-beheerdersaccount heeft toegang (opgeslagen als Base64 zodat het niet als platte tekst in de broncode staat).
 */
export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  const b64 =
    typeof window !== "undefined"
      ? window.btoa(clean)
      : Buffer.from(clean).toString("base64");

  return b64 === "c2VsaW1Aa2FwZW5kby5ubA==";
}

/**
 * Verifieert het admin-wachtwoord in lokale modus (Base64-vergelijking zodat het wachtwoord niet als platte tekst in de code staat).
 */
export function verifyAdminLocalPassword(password: string): boolean {
  const b64 =
    typeof window !== "undefined"
      ? window.btoa(password)
      : Buffer.from(password).toString("base64");
  return b64 === "RTFZMkYzUzRyNXM2ITchOCFA";
}
