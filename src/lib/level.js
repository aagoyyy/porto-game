import { about, steps } from "../data/profile";
import { work } from "../data/work";

// The level is measured in its own units: 900 from top to bottom.
export const HEIGHT = 900;
export const GROUND = 716;

const BOARD = 640; // room for the sign at the start of a world

function buildZones() {
  let x = 0;
  const add = (zone) => {
    const placed = { ...zone, x };
    x += zone.width;
    return placed;
  };

  return [
    ...work.map((item, i) => {
      const size = item.wide ? { width: 440, height: 248 } : { width: 214, height: 356 };
      const step = size.width + 130;
      const screens = item.videos.map((video, n) => ({
        id: `${item.slug}-${n}`,
        video,
        ...size,
        x: BOARD + n * step, // from the start of the world
      }));
      return add({
        id: item.slug,
        name: item.title,
        number: i + 1,
        theme: item.theme,
        item,
        screens,
        width: BOARD + Math.max(1, screens.length) * step + 70,
      });
    }),
    add({ id: "process", name: "How I work", theme: "snow", steps, screens: [], width: BOARD + steps.length * 470 + 40 }),
    add({ id: "contact", name: "Contact", theme: "night", screens: [], width: 1180 }),
  ];
}

export const zones = buildZones();
export const LENGTH = zones.at(-1).x + zones.at(-1).width;

export const screens = zones.flatMap((zone) =>
  zone.screens.map((screen) => ({ ...screen, middle: zone.x + screen.x + screen.width / 2 }))
);

// Coins hang in the gaps, high enough to need a jump.
export const coins = zones.flatMap((zone) => {
  const gaps = zone.steps
    ? zone.steps.map((_, n) => 640 + n * 470 + 435)
    : zone.screens.map((screen) => screen.x + screen.width + 65);
  return [zone.id === "contact" ? zone.width - 90 : 588, ...gaps].map((gap, n) => ({
    id: `${zone.id}-${n}`,
    x: zone.x + gap,
    y: GROUND - 215,
  }));
});

export const zoneAt = (x) => zones.findLast((zone) => x >= zone.x) ?? zones[0];

export const firstName = about.name.split(" ")[0];
