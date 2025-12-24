"use client";

import {
  getApps,
  getApp,
  initializeApp,
  type FirebaseApp,
} from "firebase/app";
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  onAuthStateChanged,
  signInAnonymously,
  linkWithCredential,
  EmailAuthProvider,
  type User,
  type Auth,
} from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
};

let _app: FirebaseApp | null = null;
let _persistenceSet = false;

/** Lazily init on client only */
export function getClientApp(): FirebaseApp {
  if (!_app) {
    if (typeof window === "undefined") {
      // If someone calls this on the server, fail loudly
      throw new Error(
        "getClientApp() called on the server. Call only in client code."
      );
    }
    _app = getApps().length ? getApp() : initializeApp(config);
  }
  return _app!;
}

export function getClientAuth(): Auth {
  return getAuth(getClientApp());
}

export function getClientDb(): Firestore {
  return getFirestore(getClientApp());
}

/** ⛔️ DO NOT export `auth` / `db` singletons here.
 *  Always call getClientAuth()/getClientDb() inside client components/hooks.
 */

async function ensurePersistence() {
  if (!_persistenceSet) {
    await setPersistence(getClientAuth(), browserLocalPersistence);
    _persistenceSet = true;
  }
}

export async function ensureAnonUser(): Promise<string> {
  await ensurePersistence();
  return new Promise((resolve, reject) => {
    const unsub = onAuthStateChanged(getClientAuth(), async (user) => {
      try {
        if (user) {
          unsub();
          return resolve(user.uid);
        }
        const cred = await signInAnonymously(getClientAuth());
        unsub();
        resolve(cred.user.uid);
      } catch (e) {
        unsub();
        reject(e);
      }
    });
  });
}

export async function getIdToken(): Promise<string | null> {
  await ensurePersistence();
  const user = getClientAuth().currentUser;
  return user ? await user.getIdToken(true) : null;
}

export async function upgradeAnonToEmail(
  user: User,
  email: string,
  password: string
) {
  const credential = EmailAuthProvider.credential(email, password);
  return linkWithCredential(user, credential);
}