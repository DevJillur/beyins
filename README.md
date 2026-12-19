# Beyins CMS

A Git-backed, single-admin CMS prototype for a blog and service pages. The existing exported website in this repository is preserved; the new starter theme builds separately to `dist/`. Read [ARCHITECTURE.md](ARCHITECTURE.md) before deploying.

## Local setup

Requires Node 20 or newer.

```sh
npm ci
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
node -e "console.log(require('bcryptjs').hashSync(process.argv[1], 12))" 'choose-a-strong-password'
```

Paste the first result as `SESSION_SECRET` and the second as `ADMIN_PASSWORD_HASH` in `.env` (quote the bcrypt hash). Avoid saving your password in shell history; the example command is for local setup only. Start with `npm start`, then visit `http://localhost:3000`. Log in with the password used to generate the hash. Use `npm run build` to generate the public site, `npm test` for tests, and `npm run lint` for syntax checks.

## Workflow

Edit posts, pages, settings and the starter theme in the admin. A content item's **published** status includes it in the next build; it does not deploy the site. Preview shows the current homepage. The Publishing screen builds locally; review `dist/`, then commit the intended changes in `content/` and `themes/` and push through your normal review process. GitHub Actions builds and deploys from `main` after Cloudflare configuration. See [DEPLOYMENT.md](DEPLOYMENT.md).

Theme files are in `themes/starter`: `layout/`, `templates/`, `sections/` (Liquid includes/renders), `assets/`, and `settings_schema.json`. Templates receive `settings`, published `posts`, and for detail pages `post` or `page`, with sanitized Markdown in `body`. The accent setting becomes a CSS variable. Liquid templates are trusted code; only grant access to trusted administrators.

## Current scope and limitations

This is a working local foundation, not a production-complete CMS. The admin saves to its local Git working tree; it does **not** commit through the GitHub API, push changes, trigger Actions, or read deployment status/logs. Preview is homepage-only. The theme editor operates on the bundled theme; theme upload/selection, schema-driven controls, visual blocks, logo management and full media management are not implemented. Cover and social fields are stored but the starter templates do not yet display them. There is no automatic rollback beyond Cloudflare's previous deployments. Do not expose this local configuration publicly without the security and hosting work in the deployment guide. Existing site content is not imported automatically.
