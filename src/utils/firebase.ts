import { getAnalytics, isSupported } from "firebase/analytics";
import { getApps, initializeApp } from "firebase/app";

/** Initialize Firebase Analytics in the browser; no-op when config is missing or unsupported. */
export const createFirebaseApp = async () => {
  const clientCredentials = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
  };

  // Analytics throws during init without these, which would take down the whole page.
  const hasAnalyticsConfig = Boolean(
    clientCredentials.projectId &&
      clientCredentials.appId &&
      clientCredentials.measurementId,
  );
  if (!hasAnalyticsConfig) return;
  if (typeof window === "undefined" || getApps().length > 0) return;

  try {
    const app = initializeApp(clientCredentials);
    if (await isSupported()) getAnalytics(app);
    return app;
  } catch (error) {
    console.warn(
      "Analytics disabled:",
      error instanceof Error ? error.message : error,
    );
  }
};
