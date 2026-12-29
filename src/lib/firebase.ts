import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  projectId: "eoi-pool-tracker",
  appId: "1:338721067658:web:a0185d9f013bc9447f1373",
  storageBucket: "eoi-pool-tracker.firebasestorage.app",
  apiKey: "AIzaSyDmud0xJHHdomKZobvGw9CKnRxCZQjB9ow",
  // Google shows this domain at sign-in, so it has to be one we own.
  authDomain: "migraplan.russal.dev",
  messagingSenderId: "338721067658",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
