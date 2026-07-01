# Mass General Brigham — Research Digital Marketplace

A responsive, accessible, containerized clone of a "Research Digital Marketplace"
page, rebuilt with **Mass General Brigham (MGB)** branding. It presents research
computing resources as a searchable, filterable card grid.

The reference layout was the UAB IT Research Digital Marketplace; the content,
colors, logo, and copy here have been adapted to MGB.

---

## Branding

The design uses MGB's brand palette, anchored on **Munsell Blue `#008BB0`**
(the primary MGB/Mass General logo blue), with supporting deep teal-navy and a
bright cyan accent:

| Token | Hex | Use |
|-------|-----|-----|
| MGB Blue (primary) | `#008BB0` | CTAs, links, accents |
| MGB Blue Dark | `#00587A` | Headers, footer, headings |
| MGB Blue Darker | `#003B54` | Utility bar, footer base |
| MGB Cyan | `#00B5C9` | Active-nav highlight |
| MGB Blue Tint | `#E6F4F8` | Card media backgrounds, hero wash |

> The MGB logo/emblem here is an original geometric interpretation (a
> bridge/building motif in the brand blue) used as a stand-in. The real MGB
> wordmark is trademarked; swap `public/images/mgb-logo*.svg` with licensed
> assets before any production use.

---

## Project structure

```
mgb-marketplace/
├── Dockerfile              # nginx-unprivileged production image
├── docker-compose.yml      # one-command run
├── .dockerignore
├── nginx/
│   └── default.conf        # gzip, caching, security headers, /healthz
├── public/                 # site root (served as-is)
│   ├── index.html          # main marketplace page
│   ├── 404.html            # branded error page
│   ├── robots.txt
│   ├── sitemap.xml
│   ├── css/
│   │   └── styles.css      # design tokens + responsive layout
│   ├── js/
│   │   ├── app.js          # fetch, render, search, filter, mobile nav
│   │   └── resources.json  # marketplace data (content lives here)
│   └── images/
│       ├── mgb-logo.svg
│       ├── mgb-logo-white.svg
│       ├── favicon.svg
│       └── illustrations/  # per-card SVG artwork
└── README.md
```

---

## Features

- **Data-driven cards** — all resources live in `public/js/resources.json`;
  edit that file to change content, no code changes needed.
- **Live search** (debounced) across title, description, and category.
- **Category filter tabs** built dynamically from the data.
- **Fully responsive**, with a mobile hamburger nav.
- **Accessible**: skip link, semantic landmarks, ARIA on tabs/nav,
  visible focus rings, `prefers-reduced-motion` support.
- **Hardened nginx**: security headers incl. CSP, gzip, asset caching,
  runs **non-root** on port **8080**, with a `/healthz` endpoint.

---

## Run with Docker

### Option A — docker compose (recommended)

```bash
cd mgb-marketplace
docker compose up --build
```

Then open <http://localhost:8080>.

Stop it with `Ctrl+C`, or `docker compose down`.

### Option B — plain Docker

```bash
cd mgb-marketplace
docker build -t mgb-marketplace .
docker run --rm -p 8080:8080 mgb-marketplace
```

Open <http://localhost:8080>.

### Change the port

Map any host port to the container's 8080, e.g. serve on 3000:

```bash
docker run --rm -p 3000:8080 mgb-marketplace
```

---

## Run without Docker (local preview)

Because the app fetches `resources.json`, open it through a web server
(not the `file://` protocol):

```bash
cd public
python3 -m http.server 8080
```

Open <http://localhost:8080>.

---

## Editing content

Add or change a resource by editing `public/js/resources.json`. Each entry:

```json
{
  "id": "unique-slug",
  "title": "Resource name",
  "categories": ["Computing", "Software"],
  "image": "images/illustrations/compute.svg",
  "description": "One or two sentences.",
  "primaryLink": { "label": "Check out the docs", "url": "https://…" },
  "requestLink": { "label": "Request Here", "url": "mailto:…" }
}
```

`primaryLink` and `requestLink` are both optional. Categories that appear in
`resources` should also be listed in the top-level `categories` array so a
filter tab is shown for them.

---

## Health check

```bash
curl http://localhost:8080/healthz    # -> ok
```

---

## Notes / production hardening

- Replace placeholder logo SVGs with licensed MGB brand assets.
- Point the external links (`rc.partners.org`, `massgeneralbrigham.org`, etc.)
  at real destinations.
- Put the container behind TLS (a reverse proxy or load balancer terminating
  HTTPS) before public exposure.
