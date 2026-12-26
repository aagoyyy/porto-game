import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { contact } from "../data/profile";
import { GROUND } from "../lib/level";
import { readVideo } from "../lib/video";

function Screen({ screen, near, seen, playing, open }) {
  const reducedMotion = useReducedMotion();
  const player = useRef(null);
  const { video, x, width, height } = screen;
  const { kind, image } = readVideo(video.url);
  const still = video.image || image;

  useEffect(() => {
    if (!player.current) return;
    if (near && playing && !reducedMotion) player.current.play().catch(() => {});
    else player.current.pause();
  }, [near, playing, reducedMotion]);

  return (
    <button
      type="button"
      className={`screen${near ? " is-near" : ""}${seen ? " is-seen" : ""}`}
      style={{ left: x, top: GROUND - 150 - height, width, height, "--pole": "150px" }}
      data-screen={screen.id}
      aria-label={`Watch ${video.title}`}
      onClick={() => open(screen)}
    >
      <span className="screen-glass">
        {kind === "file" ? (
          <video ref={player} src={video.url} poster={still || undefined} muted loop playsInline preload="metadata" />
        ) : (
          still && <img src={still} alt="" />
        )}
      </span>
      <span className="screen-name">
        {video.title}
        {video.note && <small>{video.note}</small>}
      </span>
      <span className="screen-hint">Watch</span>
    </button>
  );
}

const links = [
  ["WhatsApp", `https://wa.me/${contact.whatsapp}`],
  ["Email", `mailto:${contact.email}`],
  ["Instagram", `https://www.instagram.com/${contact.instagram}/`],
  ["LinkedIn", contact.linkedin],
  ["CV", contact.cv],
].filter(([, href]) => href);

const tile = (url, size) => (url ? { backgroundImage: `url(${url})`, backgroundSize: size } : undefined);

// One world: sky, two layers of scenery that lag behind, and what stands in it.
function Zone({ zone, art, near, seen, playing, open }) {
  const { id, name, number, item, width, x, theme } = zone;

  return (
    <section className={`zone theme-${theme}`} style={{ left: x, width }} aria-labelledby={`title-${id}`}>
      <div className="layer is-sky" data-lag="0.75" style={tile(art?.sky, "1280px 480px")} />
      <div className="layer is-far" data-lag="0.5" style={tile(art?.far, "1280px 480px")} />
      <div className="layer is-nearer" data-lag="0.25" style={tile(art?.near, "1280px 480px")} />
      <div className="soil" style={{ top: GROUND, ...tile(art?.soil, "128px 192px") }} />

      {id === "contact" ? (
        <div className="ending">
          <h2 id={`title-${id}`}>You made it!</h2>
          <p>
            Let’s make something worth watching. I’m open to freelance projects
            and job opportunities. Hiring? Email works best.
          </p>
          <ul>
            {links.map(([label, href], i) => (
              <li key={label}>
                <a
                  className={`key${i ? "" : " is-pink"}`}
                  href={href}
                  {...(href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="board">
          {number && <b>World {number}</b>}
          <h2 id={`title-${id}`}>{name}</h2>
          <p>{item ? item.text : "From raw files to finished video, in three steps."}</p>
        </div>
      )}

      {item && !item.videos.length && <p className="closed">Under construction. Videos are on the way.</p>}
      {zone.screens.map((screen) => (
        <Screen
          key={screen.id}
          screen={screen}
          near={near === screen.id}
          seen={seen.includes(screen.id)}
          playing={playing}
          open={open}
        />
      ))}
      {zone.steps?.map((step, i) => (
        <div className="step" key={step.title} style={{ left: 640 + i * 470 }}>
          <b>{i + 1}</b>
          <h3>{step.title}</h3>
          <p>{step.text}</p>
        </div>
      ))}
    </section>
  );
}

export default Zone;
