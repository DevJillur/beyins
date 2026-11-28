# Beyins — Beyin Software

A responsive, multi-page portfolio for Jillur Rahman, a full-stack web developer and Shopify specialist.

## Pages

- `index.html` — introduction, services, featured project carousel, and contact links
- `about.html` — background and working principles
- `services.html` — development, Shopify, and ongoing support
- `work.html` — clearly labeled independent concept studies
- `contact.html` — direct email and phone links

## Run locally

Open `index.html` in a browser, or serve this directory with any static file server. No build step or package installation is required.

The featured-project carousel uses Swiper from jsDelivr and falls back to a responsive static grid if the library cannot be reached. Fonts and portfolio photography are also loaded from external Google Fonts and Unsplash URLs.

## Deploy

The included `wrangler.jsonc` is configured to serve the repository root as static assets with Cloudflare Wrangler.
