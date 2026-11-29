import { useEffect, useRef, useState } from "react";
import { errorText } from "../utils/errors";

// Prevent duplicate submissions and keep pending writes pending until acknowledged.
export default function useRequest() {
  const [feedback, setFeedback] = useState({ kind: "", message: "" });
  const active = useRef(false);
  const mounted = useRef(true);
  const timer = useRef();
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; clearTimeout(timer.current); };
  }, []);

  async function run(task, pendingMessage, successMessage) {
    if (active.current) return false;
    active.current = true;
    setFeedback({ kind: "loading", message: pendingMessage });
    timer.current = setTimeout(() => {
      if (mounted.current) setFeedback({ kind: "loading", message: "Still waiting for the server. Keep this page open and check your connection. Completion has not been confirmed." });
    }, 12000);
    try {
      const result = await task();
      if (mounted.current) setFeedback({ kind: "success", message: typeof successMessage === "function" ? successMessage(result) : successMessage });
      return true;
    } catch (error) {
      if (mounted.current) setFeedback({ kind: "error", message: errorText(error) });
      return false;
    } finally {
      active.current = false;
      clearTimeout(timer.current);
    }
  }
  return { feedback, run, busy: feedback.kind === "loading" };
}
