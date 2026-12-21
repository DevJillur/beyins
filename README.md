# SiteForge

A self-hosted, Shopify-style admin panel for your static site. Write content in Markdown,
edit Liquid theme code or customize sections with a live preview, then publish a pure-static
bundle to **Cloudflare Pages**.

- **Admin:** Node.js + Express, single-user login (bcrypt-hashed)
- **Content:** flat files — Markdown + YAML front matter in `data/content/`
- **Theme:** Liquid templates with Shopify conventions (`layout/`, `templates/`, `sections/` with `{% schema %}`, `snippets/`, `assets/`, `config/settings_schema.json`)
- **Output:** fully static HTML in `public/` — no database, no server needed to serve it

## Quick start

```bash
npm install
ADMIN_PASSWORD=your-secure-password npm start
```

Then open:

| URL | What |
|---|---|
| http://localhost:3000/admin | Admin panel (default dev login: `admin / admin123`) |
| http://localhost:3000/ | Live preview of the published static site |

## Everyday workflow

1. **Write** — Admin → Blog posts / Pages. Markdown body, tags, featured image, publish/draft.
2. **Design** — Admin → Customize (live preview, reorder/hide sections, edit section + theme settings) or Edit code (full Liquid file editor).
3. **Publish** — click **Publish site**. Everything is rendered to `public/`.
4. **Deploy** — push `public/` to Cloudflare (below).

Pages tagged `service` are automatically listed in the Services homepage section.

## Deploy to Cloudflare Pages

The `public/` folder is a complete static bundle (pretty URLs, sitemap, 404).

### Option A — Wrangler CLI (one command)

```bash
npx wrangler login                                    # once
CF_PAGES_PROJECT=my-site npm run deploy               # build check + wrangler pages deploy
```

### Option B — Git integration (publish on push)

Point a Cloudflare Pages project at your GitHub repo and set the build settings:

- **Build command:** `node -e "require('./lib/build').buildAll()"` (or `npm run build`)
- **Build output directory:** `public`

Every push to the production branch rebuilds and deploys the site automatically.
The admin panel itself is not exposed — only `public/` is served.

## Theme development

```
themes/default/
  layout/theme.liquid            root layout, must output {{ content_for_layout }}
  templates/                     index | blog | post | page | 404
  sections/*.liquid              homepage blocks; {% schema %} JSON drives the customizer
  snippets/*.liquid              reusable, rendered with {% render 'name', var: val %}
  assets/                        copied verbatim to public/assets/
  config/settings_schema.json    global theme settings (accent color, layout, …)
  config/settings_data.json      saved values (managed by the customizer — don't hand-edit)
```

Available Liquid variables: `site`, `posts`, `pages`, `all_pages`, `menu_pages`, `recent_posts`,
plus `post` / `page` inside their templates, `settings.*` for theme settings, and `section.settings.*` inside sections.

Add a new homepage section by creating `sections/my-section.liquid` with a `{% schema %}` block;
it appears in the customizer automatically.

## Configuration

Environment variables (see `.env.example`):

| Var | Default | Purpose |
|---|---|---|
| `ADMIN_USER` | `admin` | Admin login username |
| `ADMIN_PASSWORD` | `admin123` | Admin login password (**change in production**) |
| `SESSION_SECRET` | dev value | Session cookie signing secret |
| `PORT` | `3000` | Port for admin + preview |
| `CF_PAGES_PROJECT` | `my-site` | Pages project for `npm run deploy` |

Set **Admin → Settings → Base URL** to your real domain so `sitemap.xml` is correct.

## Project layout

```
server.js               Express app: static preview + /admin
routes/admin.js         all admin routes
lib/build.js            publish pipeline (Liquid → public/)
lib/liquid.js           Liquid engine + Shopify-style {% section %} tag
lib/content.js          Markdown content store
lib/theme.js            theme file/settings access
data/content/           your posts and pages (Markdown)
themes/                 Liquid themes
public/                 generated static site (deploy artifact)
```

## Security notes

- Change `ADMIN_PASSWORD` and `SESSION_SECRET` before exposing the admin panel anywhere.
- Serve the admin over HTTPS (e.g. behind Cloudflare) in production.
- `public/` contains only static files — it is safe to deploy as-is.

## Roadmap ideas

Multi-theme support, image uploads to R2, post scheduling, content search, Git-backed publishing with rollback.
