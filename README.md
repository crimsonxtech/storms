# Storms of Sid

An eight-chapter site for Storms of Sid, an independent AI filmmaking studio founded by Amireddy Siddhartha. The archive presents four film concepts through AI-generated stills and scored montages. The founder portrait is an artistic interpretation of a reference photograph. Find the studio on Instagram at [@storms.of.sid](https://www.instagram.com/storms.of.sid/).

![Opening landscape](public/media/river.webp)

## Run locally

Use Node.js 24 LTS and npm from the repository root. Node 22.13 or newer is required for the built-in SQLite module.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Vite serves the same inquiry endpoint as production. No API keys, hosted font services or separate database process are needed.

## Test

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

With an existing Chromium installation you can skip the browser download and run `CHROMIUM_PATH=/usr/bin/chromium npm run test:browser`. The browser suite starts a production server on loopback port 4189 (override with TEST_PORT) and uses a disposable inbox. It exercises desktop and reduced-motion phone viewports, the studio showreel, all four concept reels, stills, scenes, keyboard slider controls, navigation, sound, privacy and investment submissions. API tests cover storage, input validation, request limits and rejected reads.

## Publish on a Node host

1. Install dependencies and run `npm run build`. Vite creates dist/ with bundled CSS, local fonts and JS. Three.js loads separately on suitable devices. The server needs dist/, server/, src/interests.js, package files and production dependencies.
2. Mount a private persistent directory outside the static and source directories. Set STORMS_DATA_DIR to its absolute path. Give the application user exclusive access. The default is ../.storms-data relative to the working directory.
3. Run `npm start` from the project root with that environment. HOST defaults to 0.0.0.0 and PORT to 3000. Route HTTPS traffic to the Node process, including POST /api/inquiries. Serve from the domain root. A static-only host such as GitHub Pages cannot process this form by itself.
4. Use a single persistent instance for SQLite. Back up the volume securely, define a retention period and handle deletion requests. Apply rate limiting at the trusted reverse proxy. The built-in burst limit uses the socket address, which can be shared behind a proxy. Check the privacy copy, replace concept content as needed and set og:image to an absolute URL when the domain is known.

### Private inbox

Run `npm run inbox` in a **private server terminal** with the same working directory and STORMS_DATA_DIR as the web process. It prints saved inquiries newest first. Do not put its output in public logs. The form asks for a reply channel of the visitor’s choice. It never sends email. There is no web inbox or public read endpoint. Persistence depends on the mounted disk.

## Edit

- `index.html` contains all chapters, headings, navigation, metadata, privacy copy and dialogs.
- `src/style.css` contains the palette, typography, layout, motion and responsive variants.
- `src/content.js` maps film and scene keys to titles, stills, alternative text and stories. Keep matching headings and archive labels in the HTML in sync.
- `src/main.js` handles navigation, the scene sequence, film details and form controls. `src/interests.js` is shared with the server for all eight inquiry paths.
- `src/reels.js` handles media playback and opt-in Web Audio. `src/atmosphere.js` creates a disposable Three.js particle field and a GLSL water highlight pass. The HTML plate remains visible if WebGL fails.
- See [Media guide](docs/media.md) for asset specifications and replacement prompts. Licenses for the typefaces and Three.js are in public/licenses.

## Release checks

- Check keyboard focus, Escape, chapter links, swipe navigation, portrait and landscape rotation on real devices. Test Safari, Firefox and Chromium, including reduced motion and disabled WebGL.
- Verify all four film dialogs, captions, video seeking, muted startup and fallback messages. Confirm alt text, legal copy and permission to use replacement films and portraits.
- Test a submission and confirm its presence in the private inbox after restarting the server. Ensure database files are inaccessible over HTTP.
- Inspect slow-connection loading and actual GPU frame times. Keep posters small, avoid preloading MP4s and use HTTP compression for JS, CSS and HTML. Serve hashed files under /assets/ with long immutable caching. Revalidate unversioned media on updates.
