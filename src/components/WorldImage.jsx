import { useState } from "react";
export default function WorldImage({ item }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className="world-figure">
      {failed ? <div className="image-fallback">Image unavailable. You can still read all of {item.name}’s details.</div> : <img src={item.image} alt={item.alt} onError={() => setFailed(true)} />}
      <figcaption><a href={item.source}>{item.credit}</a></figcaption>
    </figure>
  );
}
