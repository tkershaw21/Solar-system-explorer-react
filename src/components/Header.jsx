import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { logOut } from "../services/firebase";
import useRequest from "../hooks/useRequest";
import Feedback from "./Feedback";

export default function Header() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { feedback, busy, run } = useRequest();
  async function handleLogout() {
    if (await run(logOut, "Logging out…", "You have been logged out.")) navigate("/", { replace: true });
  }
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/">✦ <span>Solar System Explorer</span></Link>
        <nav aria-label="Main navigation" className="site-nav">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/explore">Explore</NavLink>
          <NavLink to="/learn">Learn</NavLink>
          <NavLink to="/contact">Contact Us</NavLink>
          {user && <NavLink to="/password">Change password</NavLink>}
          {user && <button className="nav-button" disabled={busy} onClick={handleLogout}>Log out</button>}
        </nav>
      </div>
      <div className="session-strip">
        <span>{loading ? "Checking sign-in…" : user ? `Signed in as ${user.email}` : "Sign in on Home to explore, learn, and contact us."}</span>
        <Feedback kind={feedback.kind}>{feedback.kind === "success" && user ? "" : feedback.message}</Feedback>
      </div>
    </header>
  );
}
