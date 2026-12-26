import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useAnimationFrame } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUp, Play, Volume2, VolumeX } from "lucide-react";
import Hero from "./Hero";
import Zone from "./Zone";
import { GROUND, HEIGHT, LENGTH, coins, screens, zoneAt, zones } from "../lib/level";
import { blip } from "../lib/sound";

const SPEED = 470;
const JUMP = 1010;
const GRAVITY = 2700;
const keys = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right" };

function World({ entry, hero, art, paused, seen, taken, setTaken, moved, setMoved, sound, setSound, open, leave, jumpTo }) {
  const [near, setNear] = useState(null);
  const [here, setHere] = useState(zones[entry].id);
  const level = useRef(null);
  const tabs = useRef(null);
  const scenery = useRef(null);
  const sprite = useRef(null);
  // Everything that changes every frame lives outside of React.
  const body = useRef({
    // On an upright phone this puts the edge of the world at the screen edge.
    x: zones[entry].x + (window.innerWidth < 700 ? 207 : 120),
    y: GROUND,
    fall: 0,
    face: 1,
    step: 0,
    target: null,
    camera: null,
    left: false,
    right: false,
  });

  const play = (name) => {
    if (sound) blip(name);
  };
  const jump = () => {
    if (body.current.y < GROUND) return;
    body.current.fall = -JUMP;
    play("jump");
  };
  const enter = () => {
    const screen = screens.find(({ id }) => id === near);
    if (screen) open(screen);
  };

  // On a small screen the tab of this world may be out of sight.
  useEffect(() => {
    const tab = tabs.current.querySelector(".is-here");
    tabs.current.scrollTo({ left: tab.offsetLeft - tabs.current.offsetLeft - 12, behavior: "smooth" });
  }, [here]);

  useAnimationFrame((_, delta) => {
    if (!level.current || !sprite.current) return; // just left the world
    const me = body.current;
    const time = Math.min(delta, 40) / 1000;
    const scale = window.innerHeight / HEIGHT;
    const view = window.innerWidth / scale;

    let go = paused ? 0 : Number(me.right) - Number(me.left);
    if (go) me.target = null;
    else if (me.target !== null && !paused) {
      const rest = me.target - me.x;
      if (Math.abs(rest) < 10) me.target = null;
      else go = Math.sign(rest);
    }
    me.x = Math.max(50, Math.min(LENGTH - 70, me.x + go * SPEED * time));
    if (go) me.face = go;

    if (me.fall || me.y < GROUND) {
      me.fall += GRAVITY * time;
      me.y = Math.min(GROUND, me.y + me.fall * time);
      if (me.y === GROUND) me.fall = 0;
    }

    const goal = Math.max(0, Math.min(LENGTH - view, me.x - view * (view < 700 ? 0.5 : 0.42)));
    me.camera = me.camera === null ? goal : me.camera + (goal - me.camera) * Math.min(1, time * 7);
    level.current.style.transform = `scale(${scale}) translateX(${-me.camera}px)`;

    me.step += Math.abs(go) * time * 9;
    const pose = me.y < GROUND ? 3 : go ? 1 + (Math.floor(me.step) % 2) : 0;
    sprite.current.dataset.pose = pose;
    sprite.current.style.transform = `translate(${me.x - 48}px, ${me.y - 119}px) scaleX(${me.face})`;

    // Scenery lags behind, further back more so. Only what is in view moves.
    zones.forEach(({ x, width }, i) => {
      const away = me.camera - x;
      if (away < -view || away > width) return;
      for (const layer of scenery.current.children[i].querySelectorAll(".layer")) {
        layer.style.transform = `translateX(${away * layer.dataset.lag}px)`;
      }
    });

    const place = zoneAt(me.x + 60).id;
    if (place !== here) setHere(place);
    const screen = screens.find(({ middle, width }) => Math.abs(me.x - middle) < width / 2 + 34);
    if ((screen?.id ?? null) !== near) setNear(screen?.id ?? null);
    const coin = coins.find(
      ({ id, x, y }) => Math.abs(x - me.x) < 52 && y > me.y - 135 && y < me.y - 10 && !taken.includes(id)
    );
    if (coin) {
      setTaken([...taken, coin.id]);
      play("coin");
    }
  });

  const onKey = useEffectEvent((event) => {
    if (paused || event.metaKey || event.ctrlKey || event.altKey) return;
    const down = event.type === "keydown";
    const side = keys[event.key];
    if (side) {
      body.current[side] = down;
      if (down) setMoved(true);
      event.preventDefault();
      return;
    }
    // Space and Enter keep their normal job on a focused button or link.
    const onControl = document.activeElement?.closest("button, a");
    if (!down || event.repeat) return;
    if (event.key === " " && !onControl) jump();
    else if (event.key === "ArrowUp" || event.key === "w") jump();
    else if (event.key === "Enter" && !onControl) enter();
    else return;
    event.preventDefault();
  });
  // Scrolling walks, too.
  const onWheel = useEffectEvent((event) => {
    if (paused) return;
    const push = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    const me = body.current;
    me.target = Math.max(50, Math.min(LENGTH - 70, (me.target ?? me.x) + push * 1.6));
    setMoved(true);
  });
  useEffect(() => {
    const key = (event) => onKey(event);
    const wheel = (event) => onWheel(event);
    const stop = () => {
      body.current.left = false;
      body.current.right = false;
    };
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("blur", stop);
    };
  }, []);

  const hold = (side) => ({
    onPointerDown: (event) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      body.current[side] = true;
      setMoved(true);
    },
    onPointerUp: () => {
      body.current[side] = false;
    },
    onPointerCancel: () => {
      body.current[side] = false;
    },
    onContextMenu: (event) => event.preventDefault(),
  });

  return (
    <div className="world">
      {/* Press the ground or the sky to walk there */}
      <div
        className="stage"
        onClick={(event) => {
          if (event.target.closest("button, a")) return;
          const scale = window.innerHeight / HEIGHT;
          body.current.target = body.current.camera + event.clientX / scale;
          setMoved(true);
        }}
        onFocus={(event) => {
          // Tabbing to something far away takes the character along.
          if (!event.target.matches(":focus-visible")) return;
          const box = event.target.getBoundingClientRect();
          const scale = window.innerHeight / HEIGHT;
          body.current.x = body.current.camera + (box.left + box.width / 2) / scale;
          body.current.target = null;
        }}
      >
        <div className="level" ref={level} style={{ width: LENGTH, height: HEIGHT }}>
          <div ref={scenery}>
            {zones.map((zone) => (
              <Zone
                key={zone.id}
                zone={zone}
                art={art?.[zone.theme]}
                near={near}
                seen={seen}
                playing={!paused}
                open={open}
              />
            ))}
          </div>
          {coins.map((coin) => (
            <i
              key={coin.id}
              className={`coin${taken.includes(coin.id) ? " is-taken" : ""}`}
              style={{ left: coin.x, top: coin.y }}
              aria-hidden="true"
            />
          ))}
          <Hero sheet={hero} ref={sprite} className="is-walking" />
        </div>
      </div>

      <header className="hud">
        <button type="button" className="hud-logo" onClick={leave}>
          Agoyy
        </button>
        <nav aria-label="Worlds" ref={tabs}>
          {zones.map((zone, i) => (
            <button
              type="button"
              key={zone.id}
              className={here === zone.id ? "is-here" : undefined}
              aria-current={here === zone.id || undefined}
              onClick={() => jumpTo(i)}
            >
              {zone.name}
            </button>
          ))}
        </nav>
        <span className="hud-count">
          <i className="coin-icon" />
          {taken.length}
          <span className="sr-only"> coins</span>
        </span>
        <span className="hud-count">
          Seen {seen.length}/{screens.length}
        </span>
        <button
          type="button"
          aria-label={sound ? "Turn sound off" : "Turn sound on"}
          onClick={() => {
            if (!sound) blip("coin");
            setSound(!sound);
          }}
        >
          {sound ? <Volume2 size={24} /> : <VolumeX size={24} />}
        </button>
      </header>

      {!moved && (
        <p className="help">
          <span className="for-mouse">Walk with the arrow keys or scroll. Space to jump, Enter to watch.</span>
          <span className="for-touch">Hold the arrows to walk. Tap a screen to watch.</span>
        </p>
      )}

      <div className="pad">
        <button type="button" aria-label="Walk left" {...hold("left")}>
          <ArrowLeft size={34} strokeWidth={3} />
        </button>
        <button type="button" aria-label="Walk right" {...hold("right")}>
          <ArrowRight size={34} strokeWidth={3} />
        </button>
        <button type="button" aria-label="Watch" className="is-pink" disabled={!near} onClick={enter}>
          <Play size={30} strokeWidth={3} />
        </button>
        <button type="button" aria-label="Jump" onPointerDown={jump}>
          <ArrowUp size={34} strokeWidth={3} />
        </button>
      </div>
    </div>
  );
}

export default World;
