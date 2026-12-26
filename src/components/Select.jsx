import Hero from "./Hero";
import PixelPhoto from "./PixelPhoto";
import { about, contact } from "../data/profile";
import { zones, firstName } from "../lib/level";

// The first screen: meet the character.
function Select({ hero, lost, start }) {
  const [now, ...before] = about.experience;

  return (
    <div className="select">
      <p className="select-top">{lost ? "That level does not exist. Start here!" : "Choose your editor"}</p>
      <div className="select-main">
        <div className="card">
          <PixelPhoto src={about.photo} alt={about.photoIsSample ? "A hand holding a film camera" : about.name} />
          <div className="card-name">
            <Hero sheet={hero} className="is-idle" />
            <span>
              <b>Player 1</b>
              {about.name}
            </span>
          </div>
          {about.photoIsSample && <small>Sample photo</small>}
        </div>

        <div className="sheet">
          <h1>Hi, I’m {firstName}.</h1>
          <p>{about.story}</p>

          <h2>Quests</h2>
          <ul className="quests">
            <li>
              <b>Now</b>
              <span>
                {now.role}
                <small>{[now.place, now.time].filter(Boolean).join(", ")}</small>
              </span>
            </li>
            {before.map((job) => (
              <li key={job.role}>
                <b>Done</b>
                <span>
                  {job.role}
                  <small>{[job.place, job.time].filter(Boolean).join(", ")}</small>
                </span>
              </li>
            ))}
          </ul>

          <h2>Inventory</h2>
          <ul className="inventory">
            {about.tools.map(([tool, use]) => (
              <li key={tool}>
                {tool}
                <small>{use}</small>
              </li>
            ))}
          </ul>

          <div className="select-buttons">
            <button type="button" className="key is-pink" onClick={() => start(0)}>
              Start game
            </button>
            <a className="key" href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer">
              WhatsApp me
            </a>
          </div>
        </div>
      </div>

      <nav className="worlds" aria-label="Skip to a world">
        {zones.map((zone, i) => (
          <button type="button" key={zone.id} className={`theme-${zone.theme}`} onClick={() => start(i)}>
            {zone.name}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default Select;
