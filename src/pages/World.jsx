import { Link, useParams } from "react-router-dom";
import { useCatalog } from "../hooks/CatalogContext";
import PageHeading from "../components/PageHeading";
import WorldImage from "../components/WorldImage";
import WorldFacts from "../components/WorldFacts";
import NotFound from "./NotFound";

export default function World() {
  const { categoryId, objectId } = useParams();
  const { categories } = useCatalog();
  const category = Object.hasOwn(categories, categoryId) ? categories[categoryId] : null;
  const item = category && Object.hasOwn(category.objects, objectId) ? category.objects[objectId] : null;
  if (!item) return <NotFound />;
  return (
    <>
      <Link className="back-link" to={`/explore/${categoryId}`}>← Back to {category.name}</Link>
      <PageHeading eyebrow={item.type} title={item.name}>{item.summary}</PageHeading>
      <div className="two-column world-detail">
        <WorldImage key={item.image} item={item} />
        <section className="panel"><h2>At a glance</h2><WorldFacts item={item} /><p className="small">Sizes and distances are rounded. Images are not to a common scale.</p></section>
      </div>
      <div className="two-column section-gap">
        <article className="panel"><h2>Meet {item.name}</h2>{item.description.split(/\n\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</article>
        <aside className="panel fact-panel"><p className="eyebrow">Did you know?</p><p className="lead">{item.fact}</p><a href={item.source}>Read the source →</a></aside>
      </div>
    </>
  );
}
