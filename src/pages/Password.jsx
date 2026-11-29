import { useAuth } from "../auth/AuthContext";
import { changePassword } from "../services/firebase";
import { validatePasswords } from "../utils/validation";
import useRequest from "../hooks/useRequest";
import Field from "../components/Field";
import Feedback from "../components/Feedback";
import PageHeading from "../components/PageHeading";

export default function Password() {
  const { user } = useAuth();
  const { busy, feedback, run } = useRequest();
  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const changed = await run(async () => {
      validatePasswords(fields.get("newPassword"), fields.get("confirm"), fields.get("current"));
      await changePassword(fields.get("current"), fields.get("newPassword"));
    }, "Verifying your current password and saving the new one…", "Your password has been changed. Use the new password the next time you log in.");
    if (changed) form.reset();
  }
  return (
    <>
      <PageHeading eyebrow="Account security" title="Change password">Confirm your current password, then choose a new one.</PageHeading>
      <form className="panel narrow" onSubmit={handleSubmit} aria-busy={busy}>
        <fieldset disabled={busy}>
          <legend className="sr-only">Update your password</legend>
          <Field id="password-email" label="Account email" type="email" value={user.email} readOnly autoComplete="username" />
          <Field id="current-password" name="current" label="Current password" type="password" autoComplete="current-password" required />
          <Field id="new-password" name="newPassword" label="New password" type="password" autoComplete="new-password" required minLength={8} help="Use at least 8 characters and a different password." />
          <Field id="confirm-password" name="confirm" label="Confirm new password" type="password" autoComplete="new-password" required minLength={8} />
          <button type="submit">{busy ? "Updating…" : "Change password"}</button>
        </fieldset>
        <Feedback kind={feedback.kind}>{feedback.message}</Feedback>
      </form>
    </>
  );
}
