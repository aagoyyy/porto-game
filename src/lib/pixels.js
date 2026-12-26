// Everything drawn in the game is made here, on tiny canvases that are scaled
// up without smoothing.

function paint(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"));
  return canvas.toDataURL();
}

const inks = {
  K: "#1b1230",
  H: "#ff4f7b",
  S: "#d99a6c",
  Y: "#ffe15a",
  D: "#dda32c",
  P: "#4a63dc",
  W: "#ffffff",
  M: "#a8613d",
};

const body = [
  "....KKKKKKK.....",
  "...KKKKKKKKK....",
  "..HKKKKKKKKKK...",
  "..HKKKKSSSSSK...",
  ".HHKKSSSSSSS....",
  ".HHHKSSKSSKS....",
  ".HHHSSSKSSKS....",
  "..HSSSSSSSSS....",
  "...SSSSSMMS.....",
  "....SSSSSS......",
  "...YYYYYYYY.....",
  "..YYYYYYYYYY....",
  "..YDYYYYYYDY....",
  "..YDYYYYYYDY....",
  "..SDYYYYYYDS....",
  "...DDDDDDDD.....",
];
const legs = [
  ["...PPPPPPPP.....", "...PPP..PPP.....", "...PPP..PPP.....", "...WWWW.WWWW...."],
  ["...PPPPPPPP.....", "..PPPP..PPPP....", ".PPP......PPP...", ".WWWW.....WWWW.."],
  ["...PPPPPPPP.....", "....PPPPPP......", "....PPPPP.......", "....WWWWWW......"],
  ["...PPPPPPPP.....", "..PPPP.PPPPPW...", "..PPP....PPWW...", "..WWWW.........."],
];

// Four frames side by side: standing, two steps, jumping.
export const drawHero = () =>
  paint(64, 20, (c) => {
    legs.forEach((pose, frame) => {
      [...body, ...pose].forEach((row, y) => {
        [...row].forEach((ink, x) => {
          if (ink === ".") return;
          c.fillStyle = inks[ink];
          c.fillRect(frame * 16 + x, y, 1, 1);
        });
      });
    });
  });

const random = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const WIDE = 320;

function city(color, window, seed, low, high) {
  return paint(WIDE, 120, (c) => {
    const next = random(seed);
    for (let x = 0; x < WIDE; ) {
      const width = Math.min(WIDE - x, 14 + Math.floor(next() * 5) * 4);
      const top = Math.floor(120 - low - next() * (high - low));
      c.fillStyle = color;
      c.fillRect(x, top, width, 120);
      if (next() > 0.6) c.fillRect(x + Math.floor(width / 2), top - 8, 2, 8);
      c.fillStyle = window;
      for (let y = top + 5; y < 114; y += 7) {
        for (let w = x + 3; w < x + width - 3; w += 5) if (next() > 0.55) c.fillRect(w, y, 2, 3);
      }
      x += width;
    }
  });
}

// Rounded hills whose ends meet, so the picture can repeat.
function hills(color, light, waves, base) {
  return paint(WIDE, 120, (c) => {
    for (let x = 0; x < WIDE; x += 2) {
      const at = (x / WIDE) * Math.PI * 2;
      const rise = waves.reduce((sum, [count, size, shift]) => sum + Math.sin(at * count + shift) * size, base);
      const top = 120 - Math.round(rise / 2) * 2;
      c.fillStyle = light;
      c.fillRect(x, top, 2, 4);
      c.fillStyle = color;
      c.fillRect(x, top + 4, 2, 120);
    }
  });
}

function peaks(color, light, seed) {
  return paint(WIDE, 120, (c) => {
    const next = random(seed);
    for (let x = 0; x < WIDE; x += 40) {
      const height = 40 + Math.floor(next() * 5) * 10;
      for (let y = 0; y < height; y += 2) {
        const half = Math.round((y * 0.62) / 2) * 2;
        c.fillStyle = y < 12 ? light : color;
        c.fillRect(x + 20 - half, 120 - height + y, half * 2, 2);
      }
    }
  });
}

function specks(color, seed, count, size) {
  return paint(WIDE, 120, (c) => {
    const next = random(seed);
    c.fillStyle = color;
    for (let i = 0; i < count; i++) c.fillRect(Math.floor(next() * WIDE), Math.floor(next() * 118), size, size);
  });
}

function clouds(color) {
  return paint(WIDE, 120, (c) => {
    c.fillStyle = color;
    for (const [x, y] of [[20, 24], [130, 56], [226, 16]]) {
      c.fillRect(x, y + 8, 56, 8);
      c.fillRect(x + 8, y + 4, 36, 4);
      c.fillRect(x + 16, y, 18, 4);
    }
  });
}

function soil(top, light, earth, dark) {
  return paint(32, 48, (c) => {
    c.fillStyle = earth;
    c.fillRect(0, 0, 32, 48);
    c.fillStyle = dark;
    for (const [x, y] of [[4, 14], [18, 18], [26, 30], [8, 34], [20, 42]]) c.fillRect(x, y, 6, 3);
    c.fillStyle = top;
    c.fillRect(0, 0, 32, 7);
    for (const x of [2, 10, 16, 26]) c.fillRect(x, 7, 4, 3);
    c.fillStyle = light;
    c.fillRect(0, 0, 32, 2);
  });
}

export const drawScenery = () => ({
  city: {
    sky: specks("#ffc7a6", 5, 26, 2),
    far: city("#f58a6d", "#ffb08a", 11, 40, 100),
    near: city("#a13f63", "#ffd97a", 23, 22, 66),
    soil: soil("#6d3565", "#8f4b80", "#43204a", "#33173a"),
  },
  neon: {
    sky: specks("#ffffff", 9, 60, 1),
    far: peaks("#3b2090", "#7b52ff", 4),
    near: city("#5a23bd", "#5ef2ff", 31, 20, 74),
    soil: soil("#5ef2ff", "#d5fcff", "#160c40", "#2b1875"),
  },
  meadow: {
    sky: clouds("#ffffff"),
    far: hills("#7ddb8b", "#a9f0ad", [[2, 14, 0], [5, 6, 1]], 62),
    near: hills("#3faa5c", "#66cf78", [[3, 10, 2], [7, 4, 0]], 34),
    soil: soil("#6ee06a", "#b2f7a0", "#8f5c38", "#71452a"),
  },
  desert: {
    sky: clouds("#ffedb3"),
    far: peaks("#eb9d4b", "#ffd08a", 14),
    near: hills("#c76f30", "#e8954d", [[2, 12, 1], [4, 5, 3]], 34),
    soil: soil("#ffd98a", "#fff0c4", "#b4622e", "#934a20"),
  },
  snow: {
    sky: specks("#ffffff", 3, 50, 2),
    far: peaks("#8ba9e0", "#ffffff", 8),
    near: hills("#c4d8fb", "#ffffff", [[2, 9, 0], [6, 4, 2]], 30),
    soil: soil("#ffffff", "#ffffff", "#4d68b8", "#3d549b"),
  },
  night: {
    sky: specks("#ffe9a0", 7, 60, 1),
    far: hills("#43329e", "#5f4bc6", [[2, 16, 0], [3, 8, 2]], 66),
    near: hills("#5c46c4", "#7b66e4", [[3, 10, 1], [5, 5, 0]], 34),
    soil: soil("#ffe15a", "#fff6bd", "#6b3fa0", "#553083"),
  },
});
