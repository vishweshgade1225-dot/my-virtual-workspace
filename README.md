# My Virtual Workspace

Vishwesh Gade's portfolio: a 3D room where every object opens a section, plus a fast classic site with the same content.

## Run it

```bash
npm install
npm run dev        # http://localhost:5180
npm run build      # type-checks, then builds to dist/
npm run preview    # serves the build on http://localhost:5181
```

Needs Node 22 or newer.

## Make it yours

**Everything is in [`src/data/portfolio.ts`](src/data/portfolio.ts).** The room, classic site, terminal, robot, search and generated résumé all read from it. Search the file for `✏️ ADD` to find optional gaps.

| To change | Do this |
| --- | --- |
| Photo | Replace the file in `public/profile/` and update `profileImage` |
| Résumé | Replace `public/resume.pdf`, set `resume.isDraft: false` |
| Generated résumé | `npm run resume -- --force` rebuilds the PDF from the data file (without `--force` it won't overwrite the approved one) |
| Certificates | Put scans in `public/certificates/`, fill `image`, `date`, and `credentialUrl` or `credentialId` |
| Projects | Add to `projects`. Skills link up automatically through `tech`. Screenshots go in `public/projects/` |
| Fun facts | Edit `funFacts` (the coffee mug picks one) |
| Contact form | `contactForm.provider`: `'formspree'` (current) or `'netlify'` |
| Colours, fonts | `@theme` in `src/styles/index.css` |
| Link preview | `public/og.jpg` (1200 × 630) and the tags in `index.html` |

Anything empty shows a dashed "to be added" marker, so nothing unfinished can pass as real.

## How it fits together

```
src/
  data/       content and types
  store/      one Zustand store: focus, theme, sound, quality
  scene/      the 3D room
    layout.ts     positions of everything, and what the camera frames
    hotspots.ts   floating dots and labels
    camera/  lighting/  effects/  materials/  objects/  animation/
  ui/         loading screen, dock, palette, robot chat, ScreenHost
  sections/   the content behind each object
  classic/    the 2D site (never downloads three.js)
  hooks/ utils/
netlify/functions/   optional AI answers for the robot
scripts/             résumé generator
```

When you open the laptop, a monitor, the phone or the résumé, the camera lines up square to it and real HTML is placed exactly on top. Text stays sharp, selectable and accessible.

**Useful links:** `#/classic`, `#/projects`, `#/projects/labos`, `#/resume` and so on. Add `?quality=low`, `medium` or `high` before the `#` to force a graphics level; otherwise it is chosen for the device and lowered if the frame rate drops.

## Deploy to Netlify

Nothing has been published. When you're ready: push to GitHub, import the repository in Netlify and deploy. `netlify.toml` has the settings.

- **Visibility:** Netlify keeps new sites private. Make production public under Manage, then Who can see it.
- **Link previews:** full addresses are filled in at build time from the site's address on Netlify.
- **Netlify Forms:** set `contactForm.provider` to `'netlify'` and enable form detection.
- **Robot with AI (optional):** it already answers from your data with no key. It stays off until `VITE_ASSISTANT_REMOTE=true` is set in Netlify's environment variables, along with `ANTHROPIC_API_KEY`. The key stays in the server function. Usage is billed to your account.

Asset licences are in [CREDITS.md](CREDITS.md).
