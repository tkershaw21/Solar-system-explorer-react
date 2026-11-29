import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, setupError } from "../services/firebase";
import { errorText } from "../utils/errors";
import { AuthContext } from "./AuthContext";

export default function AuthProvider({ children }) {
  const [session, setSession] = useState({ user: null, loading: !setupError, error: setupError });
  useEffect(() => {
    if (setupError) return;
    const timer = setTimeout(() => setSession(previous => ({ ...previous, error: "Still checking your sign-in. Check your connection or reload this page." })), 15000);
    const unsubscribe = onAuthStateChanged(auth, user => {
      clearTimeout(timer);
      setSession({ user, loading: false, error: "" });
    }, error => {
      clearTimeout(timer);
      setSession({ user: null, loading: false, error: errorText(error) });
    });
    return () => { clearTimeout(timer); unsubscribe(); };
  }, []);
  return <AuthContext.Provider value={session}>{children}</AuthContext.Provider>;
}
