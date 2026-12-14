# Beyin Software

Static site for beyinsoftware.com — plain HTML, CSS, and JS. No build step.

## Deploy

Cloudflare Pages settings:
- Build command: *(leave empty)*
- Build output directory: `/`
- Framework preset: None

## Structure

- `index.html` — homepage
- `about/`, `contact/`, `services/`, `projects/`, `products/`, `blog/`, `privacy-policy/`, `terms/` — folder-per-route
- `assets/css/main.css` — design system
- `assets/js/main.js` — interactions (nav, form, accordions)
- `_headers` — security headers + cache rules
- `_redirects` — canonical URL redirects
- `sitemap.xml`, `robots.txt` — SEO

## Placeholders

Search for `data-placeholder="true"` and replace with real projects/photos. Search for `Portrait image` on `/about/` for the founder photo.

## Contact form

Currently shows an honest "not connected" message. To wire it up, add before `</body>` on `/contact/index.html`:

```html
<script>window.BEYIN_FORM_ENDPOINT = "/api/contact";</script>
```

And host a Pages Function or Worker at that path.