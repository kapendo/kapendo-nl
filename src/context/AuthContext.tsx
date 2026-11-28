"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import {
  auth,
  db,
  isFirebaseConfigured,
  isAdminEmail,
  verifyAdminLocalPassword,
  KAPENDO_COLLECTIONS,
} from "@/lib/firebase";

export interface KapendoUserProfile {
  uid: string;
  email: string;
  displayName: string;
  isAdmin: boolean;
  streetAddress?: string;
  postalCode?: string;
  city?: string;
  country?: string;
}

interface AuthContextValue {
  user: KapendoUserProfile | null;
  isLoading: boolean;
  isUsingFirebaseAuth: boolean;
  signIn: (email: string, password: string) => Promise<KapendoUserProfile>;
  signUp: (
    name: string,
    email: string,
    password: string,
    address?: {
      streetAddress?: string;
      postalCode?: string;
      city?: string;
      country?: string;
    }
  ) => Promise<KapendoUserProfile>;
  signInWithGoogle: () => Promise<KapendoUserProfile>;
  updateSavedAddress: (address: {
    streetAddress: string;
    postalCode: string;
    city: string;
    country: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const LS_AUTH_USER_KEY = "kapendo_auth_user_v1";
const LS_LOCAL_ACCOUNTS_KEY = "kapendo_local_accounts_v1";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<KapendoUserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsub = onAuthStateChanged(auth, async (fbUser) => {
        if (!fbUser || !fbUser.email) {
          setUser(null);
          setIsLoading(false);
          return;
        }

        let extraData: Partial<KapendoUserProfile> = {};
        if (db) {
          try {
            const snap = await getDoc(
              doc(db, KAPENDO_COLLECTIONS.USERS, fbUser.uid)
            );
            if (snap.exists()) {
              extraData = snap.data() as Partial<KapendoUserProfile>;
            }
          } catch {}
        }

        const profile: KapendoUserProfile = {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName:
            fbUser.displayName || extraData.displayName || fbUser.email,
          isAdmin: isAdminEmail(fbUser.email),
          streetAddress: extraData.streetAddress,
          postalCode: extraData.postalCode,
          city: extraData.city,
          country: extraData.country || "Nederland",
        };
        setUser(profile);
        setIsLoading(false);
      });
      return () => unsub();
    } else {
      // Lokale modus (wanneer Firebase keys nog niet in .env.local staan)
      try {
        const saved = window.localStorage.getItem(LS_AUTH_USER_KEY);
        if (saved) {
          setUser(JSON.parse(saved));
        }
      } catch {}
      setIsLoading(false);
    }
  }, []);

  const signIn = async (
    email: string,
    password: string
  ): Promise<KapendoUserProfile> => {
    const cleanEmail = email.trim().toLowerCase();

    if (isFirebaseConfigured && auth) {
      // Voor admin: valideer eerst altijd het vaste admin-wachtwoord
      if (isAdminEmail(cleanEmail) && !verifyAdminLocalPassword(password)) {
        throw new Error("Onjuist beheerderswachtwoord.");
      }

      try {
        const cred = await signInWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );
        const profile: KapendoUserProfile = {
          uid: cred.user.uid,
          email: cred.user.email || cleanEmail,
          displayName: cred.user.displayName || cleanEmail,
          isAdmin: isAdminEmail(cred.user.email || cleanEmail),
        };
        setUser(profile);
        return profile;
      } catch (fbErr: unknown) {
        // Als het admin-account nog niet in Firebase Authentication bestaat, maak het direct automatisch aan
        if (isAdminEmail(cleanEmail) && verifyAdminLocalPassword(password)) {
          try {
            const created = await createUserWithEmailAndPassword(
              auth,
              cleanEmail,
              password
            );
            const profile: KapendoUserProfile = {
              uid: created.user.uid,
              email: created.user.email || cleanEmail,
              displayName: "Kapendo Admin",
              isAdmin: true,
            };
            setUser(profile);
            return profile;
          } catch {
            // Fallback naar lokale admin-sessie indien domein nog niet in Authorized Domains staat
          }
        } else {
          throw fbErr;
        }
      }
    }

    // Lokale fallback authenticatie
    if (isAdminEmail(cleanEmail)) {
      if (!verifyAdminLocalPassword(password)) {
        throw new Error("Onjuist beheerderswachtwoord.");
      }
    } else if (password.length < 4) {
      throw new Error("Wachtwoord moet minimaal 4 tekens bevatten.");
    }

    let existingProfile: Partial<KapendoUserProfile> = {};
    try {
      const raw = window.localStorage.getItem(LS_LOCAL_ACCOUNTS_KEY);
      const map = raw ? JSON.parse(raw) : {};
      if (map[cleanEmail]) {
        existingProfile = map[cleanEmail];
      }
    } catch {}

    const localProfile: KapendoUserProfile = {
      uid: `local-${cleanEmail}`,
      email: cleanEmail,
      displayName:
        existingProfile.displayName ||
        (isAdminEmail(cleanEmail) ? "Kapendo Admin" : cleanEmail.split("@")[0]),
      isAdmin: isAdminEmail(cleanEmail),
      streetAddress: existingProfile.streetAddress,
      postalCode: existingProfile.postalCode,
      city: existingProfile.city,
      country: existingProfile.country || "Nederland",
    };

    setUser(localProfile);
    window.localStorage.setItem(LS_AUTH_USER_KEY, JSON.stringify(localProfile));
    return localProfile;
  };

  const signUp = async (
    name: string,
    email: string,
    password: string,
    address?: {
      streetAddress?: string;
      postalCode?: string;
      city?: string;
      country?: string;
    }
  ): Promise<KapendoUserProfile> => {
    const cleanEmail = email.trim().toLowerCase();

    if (isFirebaseConfigured && auth) {
      const cred = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );
      await updateProfile(cred.user, { displayName: name.trim() });

      const profile: KapendoUserProfile = {
        uid: cred.user.uid,
        email: cleanEmail,
        displayName: name.trim(),
        isAdmin: isAdminEmail(cleanEmail),
        streetAddress: address?.streetAddress || "",
        postalCode: address?.postalCode || "",
        city: address?.city || "",
        country: address?.country || "Nederland",
      };

      if (db) {
        await setDoc(
          doc(db, KAPENDO_COLLECTIONS.USERS, cred.user.uid),
          profile
        );
      }

      setUser(profile);
      return profile;
    }

    // Lokale fallback registratie
    const localProfile: KapendoUserProfile = {
      uid: `local-${cleanEmail}`,
      email: cleanEmail,
      displayName: name.trim() || cleanEmail.split("@")[0],
      isAdmin: isAdminEmail(cleanEmail),
      streetAddress: address?.streetAddress || "",
      postalCode: address?.postalCode || "",
      city: address?.city || "",
      country: address?.country || "Nederland",
    };

    try {
      const raw = window.localStorage.getItem(LS_LOCAL_ACCOUNTS_KEY);
      const map = raw ? JSON.parse(raw) : {};
      map[cleanEmail] = localProfile;
      window.localStorage.setItem(LS_LOCAL_ACCOUNTS_KEY, JSON.stringify(map));
    } catch {}

    setUser(localProfile);
    window.localStorage.setItem(LS_AUTH_USER_KEY, JSON.stringify(localProfile));
    return localProfile;
  };

  const signInWithGoogle = async (): Promise<KapendoUserProfile> => {
    if (isFirebaseConfigured && auth) {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      const email = cred.user.email || "";
      const profile: KapendoUserProfile = {
        uid: cred.user.uid,
        email,
        displayName: cred.user.displayName || email,
        isAdmin: isAdminEmail(email),
      };
      if (db) {
        await setDoc(
          doc(db, KAPENDO_COLLECTIONS.USERS, cred.user.uid),
          profile,
          { merge: true }
        );
      }
      setUser(profile);
      return profile;
    }

    throw new Error(
      "Google Inloggen wordt actief zodra uw Firebase API-sleutels in .env.local staan. Gebruik nu e-mail en wachtwoord."
    );
  };

  const updateSavedAddress = async (address: {
    streetAddress: string;
    postalCode: string;
    city: string;
    country: string;
  }) => {
    if (!user) return;
    const updated: KapendoUserProfile = {
      ...user,
      ...address,
    };
    setUser(updated);
    try {
      window.localStorage.setItem(LS_AUTH_USER_KEY, JSON.stringify(updated));
    } catch {}

    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, KAPENDO_COLLECTIONS.USERS, user.uid), updated, {
        merge: true,
      });
    }
  };

  const signOut = async () => {
    if (isFirebaseConfigured && auth) {
      await firebaseSignOut(auth);
    }
    setUser(null);
    try {
      window.localStorage.removeItem(LS_AUTH_USER_KEY);
    } catch {}
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isUsingFirebaseAuth: isFirebaseConfigured,
        signIn,
        signUp,
        signInWithGoogle,
        updateSavedAddress,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth moet binnen een AuthProvider gebruikt worden");
  }
  return ctx;
}
