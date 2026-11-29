import { initializeApp } from "firebase/app";
import {
  getAuth, connectAuthEmulator, setPersistence, browserLocalPersistence,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut,
  EmailAuthProvider, reauthenticateWithCredential, updatePassword,
} from "firebase/auth";
import {
  getDatabase, connectDatabaseEmulator, ref, onValue, push, set, serverTimestamp,
} from "firebase/database";
import { firebaseConfig } from "./firebase-config";
import { validateContact } from "../utils/validation";

// The emulator switch only works in development; production always uses Firebase.
const useEmulators = import.meta.env.DEV && import.meta.env.VITE_USE_EMULATORS === "true";
const config = useEmulators ? {
  apiKey: "demo-key",
  authDomain: "demo-solar-explorer.firebaseapp.com",
  databaseURL: "https://demo-solar-explorer-default-rtdb.firebaseio.com",
  projectId: "demo-solar-explorer",
  appId: "1:123:web:demo",
} : firebaseConfig;

export let auth = null;
export let db = null;
export let setupError = "";
try {
  for (const key of ["apiKey", "authDomain", "databaseURL", "projectId", "appId"]) {
    if (!config[key] || config[key].includes("PASTE_")) {
      throw new Error("Firebase is not configured yet. Copy your Project 5 settings into src/services/firebase-config.js, then rebuild.");
    }
  }
  const app = initializeApp(config);
  auth = getAuth(app);
  db = getDatabase(app);
  if (useEmulators) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectDatabaseEmulator(db, "127.0.0.1", 9000);
  }
} catch (error) {
  setupError = error.message;
}

export async function logIn(email, password) {
  await setPersistence(auth, browserLocalPersistence);
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signUp(email, password) {
  await setPersistence(auth, browserLocalPersistence);
  return createUserWithEmailAndPassword(auth, email, password);
}

export function logOut() { return signOut(auth); }

export async function changePassword(currentPassword, newPassword) {
  const user = auth.currentUser;
  if (!user?.email) throw new Error("Please log in again before changing your password.");
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

export function watchCatalog(onData, onError) {
  return onValue(ref(db, "catalog"), snapshot => onData(snapshot.val()), onError);
}

export function watchConnection(onChange) {
  return onValue(ref(db, ".info/connected"), snapshot => onChange(snapshot.val() === true));
}

export async function sendContact(fields) {
  const user = auth.currentUser;
  if (!user?.email) throw new Error("Please log in again before sending your message.");
  const data = validateContact(fields);
  if (!navigator.onLine) throw new Error("You are offline. Reconnect before sending. Your message is still in the form.");
  const messageRef = push(ref(db, `contacts/${user.uid}`));
  // set resolves after the server acknowledges the write, not the local cache.
  await set(messageRef, { ...data, email: user.email, createdAt: serverTimestamp() });
  return messageRef.key;
}
