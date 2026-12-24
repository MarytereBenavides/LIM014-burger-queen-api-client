import { createDemoStore } from './demoStore.js';

/** Demo unless the environment asks for Firebase, which then loads as a separate file. */
export async function createStore(env = import.meta.env) {
  if (env.VITE_DATA_SOURCE !== 'firebase') return createDemoStore();
  const { createFirebaseStore } = await import('./firebaseStore.js');
  return createFirebaseStore({
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  });
}
