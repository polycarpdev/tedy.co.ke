<!-- README.md -->
# tedy.co.ke

A memorial and legacy site for **Thadeus Esirom "Tedy" Etyang** (7 July 1999 – 11 November 2026), son of Titus Etyang and Janeros Orodi, brother to Davis, Mercy, Felix and Polycarp.

Built by his brother Polycarp to keep his story, his dreams for home and the memories of everyone who knew him in one place.

## What the site does

- **The trail** – an interactive walk through his life, stop by stop, from Amairo in 1999 to the campfire in 2026. The sky moves from morning to night as you go, and a small Tedy walks with you.
- **Light a candle** – the opening screen. Visitors light a candle before the journey opens. Every candle is counted and shown as a star in the night sky.
- **Chapters** – each stop opens into photos and the story of that part of his life, with previous and next chapter navigation.
- **His story** – every chapter on one page.
- **His film roll** – photos of him and photos he took.
- **Eulogy** – the eulogy and programme, readable on the site but not downloadable.
- **The campfire** – memories from family and friends, moderated, streaming in like a live chat.
- **Bringing Tedy home** – a live tracker for the journey from the Defence Forces Memorial Hospital, Nairobi, to Amairo, Teso South, with a countdown, an animated hearse and ETA.
- **Guided tour** – first-time visitors are shown how to use the site, and the "?" button replays it.

## Stack

| Part | Technology |
|---|---|
| Site | Astro (static), React islands, TypeScript, Tailwind v4 |
| API | Node 24, Express 5, PostgreSQL, sharp, nodemailer |
| Admin | React SPA at `/admin` |
| Hosting | cPanel shared hosting (LiteSpeed, CloudLinux Node app) |
| Edge | Cloudflare (DNS, SSL, cache, AI crawler blocking) |
| CI/CD | GitHub Actions, `deploy` branch, deploy hook |

## Project layout

src/
components/ Trail, chapters, nav, journey bar
pages/ trail (/), story, lens, eulogy, campfire, journey, admin
scripts/ trail, candle, stream, journey, tour
styles/ global, trail, nav, campfire, journey
admin/ CMS (stops, eulogy, condolences, journey, publish)
api/
src/ Express app, routes, deploy finisher
migrations/ numbered SQL migrations, applied on deploy
scripts/
deploy.sh server-side deploy
public/ static files, service worker, hearse images


## Local development

```bash
npm install
npm run dev
```

The dev server proxies `/api` and `/media` to the live site, so content and candles work locally.

## Deploying

Push to `main`. That is all.

1. GitHub Actions builds the site against the live content API.
2. The build is published to the `deploy` branch.
3. The workflow calls the deploy hook, and the server runs `scripts/deploy.sh`.

`deploy.sh` syncs the site, installs API packages only when they change, runs migrations, marks the publish as live, purges the Cloudflare cache, and restarts the API **only when API code, packages or the schema changed**. Content-only publishes never interrupt uploads, candles or condolences.

Content edited in the admin goes live with the **Publish** button (2–3 minutes).

Deploy log on the server:

```bash
tail -30 ~/tedy-deploy.log
```

## Server configuration

`~/tedy-api/.env` holds the database, mail, JWT, GitHub dispatch and deploy-hook settings:

PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD
JWT_SECRET NOTIFY_EMAIL SITE_URL MEDIA_DIR
SMTP_HOST SMTP_PORT SMTP_USER SMTP_PASS MAIL_FROM
GH_REPO GH_DISPATCH_TOKEN DEPLOY_HOOK_SECRET


`~/.tedy-cf` holds the Cloudflare zone ID and cache-purge token used by `deploy.sh`.

Neither file is ever committed.

## The journey tracker

Managed in **Admin → Journey**:

- One big button marks each town as passed.
- **Stopped / Moving again** pauses the hearse with an optional note.
- **Rehearse 15 min** squeezes the whole trip into 15 minutes for testing; **Restore real plan** puts the real schedule back.
- **Edit route** changes towns, distances, planned times and when the banner shows.

Between taps the hearse moves on its own at the planned pace, learns the real pace, and never passes a town that has not been tapped.

## Operating notes

- **Process limit.** The hosting account allows 100 processes, threads included. Old API copies are cleared on every restart, and the API runs with a small thread pool. Check with:
  ```bash
  ps -u empower1 -o pid,nlwp,etime,cmd | grep tedy-api
  ```
- **Never use Stop App** in cPanel's Node.js app page. It empties the `/api` routing file. Use **Restart**.
- **403 for some visitors** comes from the host firewall (Imunify360), not the site. The fix is a domain-wide exclusion by the host, since Cloudflare already protects the site.
- **Cloudflare cache rules:** the site is served from the edge (everything except `/api/` and `/admin`); `/api/public/stream` and `/api/public/journey` are cached briefly so the server stays quiet under load.
- **Indexing** stays off until launch. Set `launched: true` in `src/site.ts`.

## Credits

Built by **Polycarp Etyang** – [linkedin.com/in/polycarpdev](https://www.linkedin.com/in/polycarpdev/)

Developed in collaboration with **Claude** (Anthropic), from the first DNS record to the last line of the journey tracker.

Forever No. 6.
