import { useEffect } from "react";
import { useAuth } from "../auth/AuthContext";
import { sendContact } from "../services/firebase";
import { contactSubjects } from "../utils/validation";
import useRequest from "../hooks/useRequest";
import Field from "../components/Field";
import Feedback from "../components/Feedback";
import PageHeading from "../components/PageHeading";

export default function Contact() {
  const { user } = useAuth();
  const { busy, feedback, run } = useRequest();
  useEffect(() => {
    if (!busy) return;
    const preventLeave = event => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", preventLeave);
    return () => window.removeEventListener("beforeunload", preventLeave);
  }, [busy]);
  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const saved = await run(() => sendContact(values), "Sending your message…", id => `Your message was received and saved. Reference: ${id}`);
    if (saved) form.reset();
  }
  return (
    <>
      <PageHeading eyebrow="Keep the conversation going" title="Contact Us">Ask a question, suggest another world, or help make this guide better.</PageHeading>
      <div className="two-column">
        <section className="panel">
          <h2>Your message</h2>
          <p id="contact-help">All fields are required. Wait for the saved confirmation before leaving this page.</p>
          <form onSubmit={handleSubmit} aria-busy={busy} aria-describedby="contact-help">
            <ContactFields email={user.email} busy={busy} />
            <Feedback kind={feedback.kind}>{feedback.message}</Feedback>
          </form>
        </section>
        <aside className="panel aside-panel">
          <p className="eyebrow">A helpful message</p><h2>Tell us what’s on your mind.</h2>
          <p>For a correction, name the object and include a reliable source. For a website issue, describe the page and what you expected.</p>
          <p>Your message is saved for the project owner to review. This form does not send an email.</p>
        </aside>
      </div>
    </>
  );
}

function ContactFields({ email, busy }) {
  return (
    <fieldset disabled={busy}>
      <legend className="sr-only">Message details</legend>
      <Field id="contact-name" name="name" label="Name" autoComplete="name" required minLength={2} maxLength={80} />
      <Field id="contact-email" label="Account email" type="email" autoComplete="email" value={email} readOnly help="Your message is linked to your signed-in account." />
      <Field id="contact-subject" label="Subject">
        <select id="contact-subject" name="subject" required defaultValue=""><option value="" disabled>Choose a subject</option>{contactSubjects.map(subject => <option key={subject}>{subject}</option>)}</select>
      </Field>
      <Field id="contact-message" name="message" label="Message" multiline rows={6} required minLength={20} maxLength={1500} help="Write between 20 and 1,500 characters." />
      <button type="submit">{busy ? "Sending…" : "Send message"}</button>
    </fieldset>
  );
}
