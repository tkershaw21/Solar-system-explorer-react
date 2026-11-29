import { Link } from "react-router-dom";
export default function NotFound() {
  return <section className="panel"><p className="eyebrow">Off the map</p><h1>That page isn’t here.</h1><p>The address may have changed. Return Home or choose a page from the navigation.</p><Link className="button" to="/">Return Home</Link></section>;
}
