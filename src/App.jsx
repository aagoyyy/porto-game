import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import Player from "./components/Player";
import Select from "./components/Select";
import Wipe from "./components/Wipe";
import World from "./components/World";
import Zone from "./components/Zone";
import { zones } from "./lib/level";
import { getMeta, paths } from "./lib/meta";
import { drawHero, drawScenery } from "./lib/pixels";
import { blip } from "./lib/sound";

const onServer = typeof window === "undefined";

function App({ path }) {
  const reducedMotion = useReducedMotion();
  const lost = !paths.includes(path);
  const asked = zones.findIndex(({ id }) => path === `/work/${id}`);
  // `place` is null on the character screen, or the world to walk into.
  const [place, setPlace] = useState(asked < 0 ? null : { zone: asked, visit: 0 });
  const [art] = useState(() => (onServer ? null : { hero: drawHero(), scenery: drawScenery() }));
  const [wipe, setWipe] = useState(null);
  const [video, setVideo] = useState(null);
  const [seen, setSeen] = useState([]);
  const [taken, setTaken] = useState([]);
  const [moved, setMoved] = useState(false);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    document.title = getMeta(path).title;
  }, [path]);

  const travel = (next) => {
    if (wipe) return;
    if (reducedMotion) {
      setPlace(next);
      return;
    }
    if (sound) blip("start");
    setWipe("close");
    setTimeout(() => {
      setPlace(next);
      setWipe("open");
    }, 620);
    setTimeout(() => setWipe(null), 1260);
  };
  const enter = (zone) => travel({ zone, visit: (place?.visit ?? 0) + 1 });

  if (onServer) {
    // For search engines: everything there is to read, on one page.
    const list = asked < 0 ? zones : [zones[asked]];
    return (
      <main className="game">
        {asked < 0 && <Select lost={lost} start={() => {}} />}
        {!lost && list.map((zone) => <Zone key={zone.id} zone={zone} seen={[]} open={() => {}} />)}
      </main>
    );
  }

  return (
    <main className="game">
      {place === null ? (
        <Select hero={art.hero} lost={lost} start={enter} />
      ) : (
        <World
          key={place.visit}
          entry={place.zone}
          hero={art.hero}
          art={art.scenery}
          paused={Boolean(video || wipe === "close")}
          seen={seen}
          taken={taken}
          setTaken={setTaken}
          moved={moved}
          setMoved={setMoved}
          sound={sound}
          setSound={setSound}
          leave={() => travel(null)}
          jumpTo={enter}
          open={(screen) => {
            if (sound) blip("open");
            setVideo(screen.video);
            if (!seen.includes(screen.id)) setSeen([...seen, screen.id]);
          }}
        />
      )}
      {wipe && <Wipe phase={wipe} />}
      {video && <Player video={video} close={() => setVideo(null)} />}
    </main>
  );
}

export default App;
