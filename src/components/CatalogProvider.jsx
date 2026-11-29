import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { watchCatalog, watchConnection } from "../services/firebase";
import { validateCatalog } from "../utils/validation";
import { errorText } from "../utils/errors";
import { CatalogContext } from "../hooks/CatalogContext";
import Feedback from "./Feedback";

export default function CatalogProvider() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ catalog: null, error: "", loading: true });
  const [connected, setConnected] = useState(false);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (active) setState({ catalog: null, loading: false, error: "The catalog is taking too long to load. Check your connection and try again." });
    }, 15000);
    const off = watchCatalog(value => {
      if (!active) return;
      clearTimeout(timer);
      try { setState({ catalog: validateCatalog(value), error: "", loading: false }); }
      catch (error) { setState({ catalog: null, error: errorText(error), loading: false }); }
    }, error => {
      if (!active) return;
      clearTimeout(timer);
      setState({ catalog: null, error: errorText(error), loading: false });
    });
    const connectionOff = watchConnection(setConnected);
    return () => { active = false; clearTimeout(timer); off(); connectionOff(); };
  }, [attempt]);
  function retry() {
    setState({ catalog: null, loading: true, error: "" });
    setAttempt(value => value + 1);
  }
  if (state.loading) return <Feedback kind="loading">Loading the shared catalog…</Feedback>;
  if (state.error) return <section className="panel"><h1>Couldn’t load the worlds</h1><Feedback kind="error">{state.error}</Feedback><button onClick={retry}>Retry loading</button></section>;
  return (
    <CatalogContext.Provider value={state.catalog}>
      <p className={`connection ${connected ? "" : "offline"}`} role="status">{connected ? "● Connected · Catalog updates automatically" : "Connection interrupted. Displayed details may be out of date."}</p>
      <Outlet />
    </CatalogContext.Provider>
  );
}
