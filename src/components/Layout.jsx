import { useEffect, useRef } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import Header from "./Header";

export default function Layout() {
  const location = useLocation();
  const main = useRef(null);
  useEffect(() => {
    const route = location.pathname.split("/")[1];
    const titles = { explore: "Explore", learn: "Learn", contact: "Contact Us", password: "Change password" };
    document.title = `${titles[route] || "Home"} | Solar System Explorer`;
    main.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [location.pathname]);
  function skipToContent(event) {
    event.preventDefault();
    main.current?.focus();
    main.current?.scrollIntoView();
  }
  return (
    <>
      <a className="skip-link" href="#main-content" onClick={skipToContent}>Skip to main content</a>
      <Header />
      <main className="page-shell" id="main-content" ref={main} tabIndex={-1}><Outlet /></main>
      <footer className="site-footer">
        <p>Solar System Explorer <span>· A field guide to our cosmic neighborhood</span></p>
        <Link to="/learn">Sources &amp; credits</Link>
      </footer>
    </>
  );
}
