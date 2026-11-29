import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { logIn, signUp } from "../services/firebase";
import { validatePasswords } from "../utils/validation";
import useRequest from "../hooks/useRequest";
import Field from "./Field";
import Feedback from "./Feedback";

export default function AuthForm() {
  const [signup, setSignup] = useState(false);
  const { loading, error } = useAuth();
  const { run, busy, feedback } = useRequest();
  const navigate = useNavigate();
  const location = useLocation();
  async function handleSubmit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const success = await run(async () => {
      const password = fields.get("password");
      if (signup) validatePasswords(password, fields.get("confirm"));
      await (signup ? signUp : logIn)(fields.get("email").trim(), password);
    }, signup ? "Creating your account…" : "Logging in…", "Signed in successfully.");
    if (success) {
      const next = location.state?.from;
      navigate(typeof next === "string" && /^\/(explore|learn|contact|password)(\/|\?|$)/.test(next) ? next : "/explore", { replace: true });
    }
  }
  return (
    <section className="panel auth-panel" aria-labelledby="account-heading">
      <h2 id="account-heading">{signup ? "Create your account" : "Welcome back"}</h2>
      <div className="button-row" role="group" aria-label="Account action">
        <button className="secondary" aria-pressed={!signup} disabled={busy} onClick={() => setSignup(false)}>Log in</button>
        <button className="secondary" aria-pressed={signup} disabled={busy} onClick={() => setSignup(true)}>Sign up</button>
      </div>
      <Feedback kind="error">{error}</Feedback>
      <form onSubmit={handleSubmit} aria-busy={busy}>
        <fieldset disabled={busy || loading || Boolean(error)}>
          <legend className="sr-only">{signup ? "Sign up" : "Log in"}</legend>
          <Field id="auth-email" name="email" label="Email address" type="email" autoComplete="username" required maxLength={254} />
          <Field id="auth-password" name="password" label="Password" type="password" autoComplete={signup ? "new-password" : "current-password"} required minLength={signup ? 8 : undefined} help={signup ? "Use at least 8 characters." : undefined} />
          {signup && <Field id="auth-confirm" name="confirm" label="Confirm password" type="password" autoComplete="new-password" required minLength={8} />}
          <button type="submit">{busy ? "Please wait…" : signup ? "Create account" : "Log in"}</button>
        </fieldset>
        <Feedback kind={feedback.kind}>{feedback.message}</Feedback>
      </form>
    </section>
  );
}
