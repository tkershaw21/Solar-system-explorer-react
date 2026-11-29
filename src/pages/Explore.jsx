import { Link } from "react-router-dom";
import { useCatalog } from "../hooks/CatalogContext";
import { sortedEntries } from "../utils/validation";
import PageHeading from "../components/PageHeading";

export default function Explore() {
  const catalog = useCatalog();
  return (
    <>
      <PageHeading eyebrow="The field guide" title="Choose your next discovery.">Step 1: choose a category. Step 2: select a world to see its image, facts, and story.</PageHeading>
      <div className="category-grid">
        {sortedEntries(catalog.categories).map(([id, category], index) => <CategoryCard key={id} id={id} category={category} index={index} />)}
      </div>
    </>
  );
}

function CategoryCard({ id, category, index }) {
  return (
    <Link className={`category-card category-${index}`} to={`/explore/${id}`}>
      <span className="category-illustration" aria-hidden="true"><span /></span>
      <span className="eyebrow">0{index + 1} / {Object.keys(category.objects).length} worlds</span>
      <h2>{category.name}</h2><p>{category.description}</p><span className="card-action">Explore category →</span>
    </Link>
  );
}
