# Beyins — Beyin Software

A light, responsive portfolio for Jillur Rahman, a full-stack web developer and Shopify specialist.

## Pages

- `index.html` — services, mixed-media carousel, products, pricing, countdown, articles, FAQ, and newsletter
- `about.html` — background and working principles
- `services.html` — development, Shopify, and ongoing support
- `work.html` — clearly labeled independent concept studies
- `blog.html` — practical Shopify and ecommerce articles
- `contact.html` — contact details and a project enquiry form

## Run locally

Open `index.html` in a browser, or serve this directory with any static file server. No build step or package installation is required.

Swiper is loaded from jsDelivr. Portfolio photography and Google Fonts also use external URLs. If Swiper is unavailable, the featured work and media gallery fall back to responsive grids.

The contact and newsletter forms prepare an email in the visitor’s mail app; this static site does not store submissions or manage mailing-list subscriptions. Product links currently go to the Shopify Theme Store and App Store while Beyins listings are in development. Pricing is quote-based because no fixed rates have been provided.

## Deploy

The included `wrangler.jsonc` is configured to serve the repository root as static assets with Cloudflare Wrangler.
