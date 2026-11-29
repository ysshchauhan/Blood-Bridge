// src/hooks/useVisitorCounter.js
import { useEffect, useState } from "react";
import { initializeApp, getApps } from "firebase/app";
import { getDatabase, ref, runTransaction, onValue } from "firebase/database";

// ─── Firebase config ───────────────────────────────────────────────
// Replace these values with your own Firebase project credentials.
// See setup instructions below.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Prevent duplicate Firebase app initialization (important for Vite HMR)
const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApps()[0];

const db = getDatabase(app);

/**
 * useVisitorCounter
 *
 * - Increments the total visitor count once per browser session
 *   (uses sessionStorage to avoid double-counting on re-renders / HMR).
 * - Returns { count, loading, error }.
 */
export function useVisitorCounter() {
  const [count, setCount]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    const counterRef = ref(db, "visitorCount");

    // Only increment once per browser session
    if (!sessionStorage.getItem("bb_visited")) {
      runTransaction(counterRef, (current) => {
        return (current || 0) + 1;
      })
        .then(() => {
          sessionStorage.setItem("bb_visited", "true");
        })
        .catch((err) => {
          console.error("Visitor counter transaction failed:", err);
          setError(err.message);
        });
    }

    // Real-time listener — always shows the latest count
    const unsubscribe = onValue(
      counterRef,
      (snapshot) => {
        setCount(snapshot.val() ?? 0);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe(); // cleanup on unmount
  }, []);

  return { count, loading, error };
}