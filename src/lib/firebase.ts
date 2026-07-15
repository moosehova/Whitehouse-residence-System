import { initializeApp } from 'firebase/app';
import { initializeFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { ConnectionManager } from '../services/ConnectionManager';
import { ErrorService } from '../services/ErrorService';

const firebaseConfig = {
  apiKey: "AIzaSyDa8ZlbeYR9RHfHG6kaFS1j83wWQAZh018",
  authDomain: "gen-lang-client-0478455087.firebaseapp.com",
  projectId: "gen-lang-client-0478455087",
  storageBucket: "gen-lang-client-0478455087.firebasestorage.app",
  messagingSenderId: "749723961816",
  appId: "1:749723961816:web:c23be4bd8f8608b9c18aad"
};

const app = initializeApp(firebaseConfig);

// Initialize Firestore with long polling to avoid WebSocket issues in preview
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
}, "ai-studio-whitehouselodgee-0a5f7a37-cc86-4d70-8728-f33395acc7c8");

// Enable offline persistence
enableIndexedDbPersistence(db).catch((err) => {
  if (err.code == 'failed-precondition') {
    // Multiple tabs open
    ErrorService.report('firestore', 'low', 'Multiple tabs open, offline persistence disabled.');
  } else if (err.code == 'unimplemented') {
    // Browser doesn't support
    ErrorService.report('firestore', 'low', 'Browser does not support offline persistence.');
  }
});

export const auth = getAuth(app);
