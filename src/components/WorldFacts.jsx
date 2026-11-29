export default function WorldFacts({ item }) {
  const facts = [["Object type", item.type], ["Size", item.size], ["Location / distance", item.location], ["Orbit / rotation", item.orbit]];
  return <dl className="facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}
