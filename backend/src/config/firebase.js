import admin from 'firebase-admin';
import { env, capabilities } from './env.js';

let firebaseApp = null;
let firestoreDb = null;
let firebaseAuth = null;

if (capabilities.hasFirebaseAdmin) {
  try {
    firebaseApp = admin.apps.length
      ? admin.app()
      : admin.initializeApp({
          credential: admin.credential.cert({
            projectId: env.firebaseProjectId,
            clientEmail: env.firebaseClientEmail,
            privateKey: env.firebasePrivateKey,
          }),
        });
    firestoreDb = admin.firestore();
    firebaseAuth = admin.auth();
    console.log('[Firebase Admin] Connected to project:', env.firebaseProjectId);
  } catch (err) {
    console.warn('[Firebase Admin] Initialization failed, falling back to local persistent DB:', err.message);
  }
} else {
  console.log('[Firebase Admin] Credentials not set — using local persistent JSON store in backend/data/store.json');
}

export { firebaseApp, firestoreDb, firebaseAuth };
