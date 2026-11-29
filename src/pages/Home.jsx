import { useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import AuthForm from "../components/AuthForm";

export default function Home() {
  const { user } = useAuth();
  const account = useRef(null);
  const location = useLocation();
  function openAccount() {
    account.current?.scrollIntoView({ behavior: "auto" });
    account.current?.querySelector("input")?.focus();
  }
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Your journey begins here</p>
          <h1>A whole solar system.<br /><em>One place to explore.</em></h1>
          <p className="lead">Meet rocky planets, icy moons, and the small worlds that tell the story of our beginnings.</p>
          {user ? <Link className="button" to="/explore">Explore the worlds →</Link> : <button onClick={openAccount}>Sign in to explore →</button>}
          <p className="hero-note">Choose a category. Discover a world. Follow your curiosity.</p>
        </div>
        <div className="planet-art" role="img" aria-label="Decorative illustration of a blue planet with orbital rings; not to scale"><span className="orbit" /><span className="planet" /><span className="moon" /></div>
      </section>
      <div className="feature-grid">
        <Feature number="01" title="Choose a world">Browse the shared catalog of planets, moons, dwarf planets, and small bodies.</Feature>
        <Feature number="02" title="See the bigger picture">Learn how gravity, motion, and time connect our cosmic neighborhood.</Feature>
        <Feature number="03" title="Share your curiosity">Send a question, suggest an object, or let us know what could be better.</Feature>
      </div>
      <section className="account-layout" ref={account} aria-label="Your account">
        <div>
          <p className="eyebrow">Your next stop</p><h2>Make room for discovery.</h2>
          <p>Sign in to open Explore, Learn, Contact Us, and Change password. Your account and the shared catalog are available across computers.</p>
          {location.state?.from && !user && <p className="notice">Please log in to open the page you requested.</p>}
        </div>
        {user ? <section className="panel"><h2>You’re ready to explore.</h2><p className="wrap">Signed in as {user.email}</p><Link className="button" to="/explore">Open Explore</Link></section> : <AuthForm />}
      </section>
    </>
  );
}

function Feature({ number, title, children }) {
  return <article className="feature"><p className="eyebrow">{number}</p><h2>{title}</h2><p>{children}</p></article>;
}
