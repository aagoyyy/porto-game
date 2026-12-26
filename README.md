# Porto Game

Portfolio of Yoga Imam Sumbadri, video editor, as a pixel game. It opens on a character screen that introduces Yoga, then you walk through a world for each kind of work. Every video is a screen that lights up when you stand in front of it. All pixel art is drawn in code. Built with React, Vite and Framer Motion.

## Controls

| To | Computer | Phone |
| --- | --- | --- |
| Walk | Arrow keys, A and D, scroll, or click where to go | Hold the arrows |
| Jump | Space or the up key | The up button |
| Watch | Enter, or click a screen | The play button, or tap a screen |
| Skip to a world | The names at the top | The names at the top |

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes the site to `dist/`, with a real HTML file for every page.

## Edit the content

| What | Where |
| --- | --- |
| The four worlds and their videos | `src/data/work.js` |
| Introduction, quests (experience), inventory (tools), process, contact | `src/data/profile.js` |
| Size of the level and where things stand | `src/lib/level.js` |
| The character, scenery and their colours | `src/lib/pixels.js` |
| Sounds, off until switched on | `src/lib/sound.js` |
| Page titles and descriptions | `src/lib/meta.js` |
| Link preview image (1200 x 630) | `public/og-image.png` |

The level grows by itself when videos are added.

## Before sharing it

- Everything in `public/sample/` is free stock footage from coverr.co, not my work. Replace it in both data files, then delete the folder.
- Search engines are told to stay away while a `/sample/` video or the sample photo is in use. That lifts by itself once they are replaced.
- Set `SITE_URL` to the site's address when building (Vercel does this by itself). It is used for link previews and the sitemap.
