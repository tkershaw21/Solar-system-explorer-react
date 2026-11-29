import { Link, useParams } from "react-router-dom";
import { useCatalog } from "../hooks/CatalogContext";
import { sortedEntries } from "../utils/validation";
import PageHeading from "../components/PageHeading";
import NotFound from "./NotFound";

export default function Category() {
  const { categoryId } = useParams();
  const { categories } = useCatalog();
  const category = Object.hasOwn(categories, categoryId) ? categories[categoryId] : null;
  if (!category) return <NotFound />;
  return (
    <>
      <Link className="back-link" to="/explore">← All categories</Link>
      <PageHeading eyebrow="Step 2 / Choose a world" title={category.name}>{category.description}</PageHeading>
      <div className="world-grid">
        {sortedEntries(category.objects).map(([id, item]) => <ObjectCard key={id} to={`/explore/${categoryId}/${id}`} item={item} />)}
      </div>
    </>
  );
}

function ObjectCard({ to, item }) {
  return <Link className="panel object-card" to={to}><p className="eyebrow">{item.type}</p><h2>{item.name}</h2><p>{item.summary}</p><span className="card-action">Discover {item.name} →</span></Link>;
}
