import { useRef } from "react";
import { Link } from "react-router-dom";
import PageHeading from "../components/PageHeading";
import { learnSections } from "./learnContent";

export default function Learn() {
  const sections = useRef({});
  function goToSection(id) {
    sections.current[id]?.scrollIntoView();
    sections.current[id]?.focus({ preventScroll: true });
  }
  return (
    <>
      <PageHeading eyebrow="A little context goes a long way" title="Solar system essentials">Learn the ideas that connect the worlds in your field guide.</PageHeading>
      <div className="learn-layout">
        <nav className="panel contents" aria-label="On this page">
          <h2>On this page</h2>
          {learnSections.map(section => <button className="text-button" key={section.id} onClick={() => goToSection(section.id)}>{section.title}</button>)}
          <button className="text-button" onClick={() => goToSection("sources")}>Sources &amp; credits</button>
        </nav>
        <div className="article-stack">
          {learnSections.map(section => <LearnSection key={section.id} section={section} sectionRef={node => { sections.current[section.id] = node; }} />)}
          <Sources sectionRef={node => { sections.current.sources = node; }} />
        </div>
      </div>
    </>
  );
}

function LearnSection({ section, sectionRef }) {
  return (
    <section className="panel article-section" id={section.id} ref={sectionRef} tabIndex={-1}>
      <h2>{section.title}</h2>
      {section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      {section.id === "distances" && <PlanetTable />}
      {section.id === "exploration" && <MissionTimeline />}
    </section>
  );
}

function PlanetTable() {
  const planets = [["Mercury", "4,880", "0.39", "88 days"], ["Venus", "12,104", "0.72", "225 days"], ["Earth", "12,756", "1.00", "365.25 days"], ["Mars", "6,780", "1.52", "687 days"]];
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label="Scrollable planet comparison">
      <table>
        <caption>Four rocky planets — rounded reference values</caption>
        <TableHead />
        <tbody>{planets.map(row => <PlanetRow key={row[0]} row={row} />)}</tbody>
      </table>
      <p className="small">Venus and Earth values are equatorial diameters; orbital periods use Earth time. Follow a planet link for its NASA source.</p>
    </div>
  );
}

function TableHead() {
  return <thead><tr>{["Planet", "Diameter (km)", "Sun distance (AU)", "Orbital period"].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>;
}

function PlanetRow({ row }) {
  return <tr><th scope="row"><Link to={`/explore/planets/${row[0].toLowerCase()}`}>{row[0]}</Link></th>{row.slice(1).map((value, index) => <td key={index}>{value}</td>)}</tr>;
}

function MissionTimeline() {
  const missions = [
    ["2000–2001 · Eros", "NEAR Shoemaker orbited the asteroid and then landed on it."],
    ["2011–2012 · Vesta", "Dawn mapped Vesta before traveling onward to Ceres."],
    ["2015 · Pluto", "New Horizons revealed mountains, glaciers, and a complex surface."],
    ["2019 · Arrokoth", "New Horizons examined the two-lobed Kuiper Belt object."],
  ];
  return <ol className="timeline">{missions.map(([date, description]) => <li key={date}><strong>{date}</strong><p>{description}</p></li>)}</ol>;
}

function Sources({ sectionRef }) {
  return (
    <section id="sources" className="panel article-section" ref={sectionRef} tabIndex={-1}>
      <h2>Sources &amp; image credits</h2>
      <p>Scientific summaries are adapted from the NASA resources below and the individual sources linked in Explore. Measurements are rounded reference values, not live tracking data.</p>
      <p>Each object image includes its credit and source. Some images are composites, enhanced views, or artists’ concepts; read the image description. The Home and category illustrations are decorative CSS artwork.</p>
      <ul className="source-list">
        <li><a href="https://science.nasa.gov/solar-system/solar-system-facts/">NASA: Solar system facts</a></li>
        <li><a href="https://science.nasa.gov/solar-system/">NASA: Solar system overview</a></li>
        <li><a href="https://www.nasa.gov/nasa-brand-center/images-and-media/">NASA: Images and media guidance</a></li>
        <li><a href="https://www.esa.int/Science_Exploration/Space_Science">European Space Agency: Space Science</a></li>
      </ul>
      <p className="small">Independent educational project. Not affiliated with NASA or ESA. Educational content continues Project 5.</p>
    </section>
  );
}
