/**
 * Publish pipeline: renders every URL of the site through the Liquid theme
 * and writes a pure-static bundle to public/ — deployable to Cloudflare Pages
 * (or any static host) as-is.
 *
 * URL scheme:
 *   /                     homepage (sections in customizer order)
 *   /blog/                post listing
 *   /blog/<slug>/         a post
 *   /<slug>/              a page
 *   /404.html             not-found
 *   /sitemap.xml          generated sitemap
 *   /assets/*             theme assets, copied verbatim
 */
const fs = require('fs');
const path = require('path');
const content = require('./content');
const theme = require('./theme');
const { renderTemplate, renderHome } = require('./liquid');

const OUT = path.join(content.ROOT, 'public');

function writeOut(rel, data) {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, data);
}

function copyDir(src, dst) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function emptyDir(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { emptyDir(p); fs.rmdirSync(p); } else fs.unlinkSync(p);
  }
}

async function buildAll({ tname } = {}) {
  tname = tname || theme.activeThemeName();
  const t0 = Date.now();

  const site = content.readSettings();
  const posts = content.listContent('post').map((p) => ({ ...p, url: `/blog/${p.slug}/` }));
  const pages = content.listContent('page').map((p) => ({
    ...p,
    url: `/${p.slug}/`,
    is_service: (p.tags || []).includes('service'),
  }));
  const menuPages = pages.filter((p) => p.menu).sort((a, b) => a.order - b.order);
  const globals = {
    site, posts, pages, all_pages: pages,
    menu_pages: menuPages,
    recent_posts: posts.slice(0, 6),
    page_title: '', page_description: site.description,
  };

  emptyDir(OUT);

  // static routes
  writeOut('index.html', await renderHome(tname, globals));
  writeOut('blog/index.html', await renderTemplate(tname, 'blog', { posts, ...globals, page_title: 'Blog' }));
  writeOut('404.html', await renderTemplate(tname, '404', { ...globals, page_title: 'Page not found' }));

  for (const p of pages) {
    writeOut(path.join(p.slug, 'index.html'), await renderTemplate(tname, 'page', {
      page: p, ...globals, page_title: p.title, page_description: p.excerpt,
    }));
  }
  for (const p of posts) {
    writeOut(path.join('blog', p.slug, 'index.html'), await renderTemplate(tname, 'post', {
      post: p, ...globals, page_title: p.title, page_description: p.excerpt,
    }));
  }

  // theme assets
  copyDir(path.join(theme.themeDir(tname), 'assets'), path.join(OUT, 'assets'));

  // sitemap
  const urls = ['/', '/blog/', ...pages.map((p) => p.url), ...posts.map((p) => p.url)];
  const today = new Date().toISOString().slice(0, 10);
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    urls.map((u) => `  <url><loc>${site.baseUrl.replace(/\/$/, '')}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')
  }\n</urlset>\n`;
  writeOut('sitemap.xml', sitemap);

  const info = {
    builtAt: new Date().toISOString(),
    pages: urls.length,
    posts: posts.length,
    theme: tname,
    ms: Date.now() - t0,
  };
  writeOut('build-info.json', JSON.stringify(info, null, 2));

  return { ...info, outDir: OUT };
}

module.exports = { buildAll, OUT };
