/**
 * Admin panel routes (Shopify-flavoured):
 *   /admin                 dashboard
 *   /admin/posts           blog post list / editor
 *   /admin/pages           page list / editor
 *   /admin/themes          theme management (edit code / customize / publish)
 *   /admin/customize       theme customizer with live preview
 *   /admin/settings        site settings
 *   /admin/api/*           JSON endpoints used by the UI
 */
const express = require('express');
const fs = require('fs');
const path = require('path');
const content = require('../lib/content');
const theme = require('../lib/theme');
const build = require('../lib/build');
const { renderHome } = require('../lib/liquid');
const { renderMarkdown } = require('../lib/markdown');
const { requireAuth, tryLogin, logout } = require('../middleware/auth');

const router = express.Router();

const tname = () => theme.activeThemeName();

// ---------- auth ----------
router.get('/login', (req, res) => {
  res.render('login', { error: null, back: req.query.back || '/admin' });
});

router.post('/login', (req, res) => {
  if (tryLogin(req, res)) {
    const back = typeof req.body.back === 'string' && req.body.back.startsWith('/admin') ? req.body.back : '/admin';
    return res.redirect(back);
  }
  res.status(401).render('login', { error: 'Invalid username or password.', back: req.body.back || '/admin' });
});

router.get('/logout', logout);

// everything below requires auth
router.use(requireAuth);

// ---------- dashboard ----------
router.get('/', (req, res) => {
  const posts = content.listContent('post', { includeDrafts: true });
  const pages = content.listContent('page', { includeDrafts: true });
  let lastBuild = null;
  try { lastBuild = JSON.parse(fs.readFileSync(path.join(build.OUT, 'build-info.json'), 'utf8')); } catch { /* not built yet */ }
  res.render('dashboard', {
    posts, pages, lastBuild,
    settings: content.readSettings(),
    flash: req.query.saved ? 'Saved.' : null,
  });
});

// ---------- posts & pages ----------
function editorData(type, slug) {
  if (slug) {
    const item = content.getContent(type, slug);
    if (!item) return null;
    return { ...item, tags: (item.tags || []).join(', ') };
  }
  return {
    type, slug: '', title: '', body: '', excerpt: '', image: '',
    published: true, tags: '', date: new Date().toISOString().slice(0, 10),
    menu: false, order: 99,
  };
}

router.get('/posts', (req, res) => {
  res.render('content-list', {
    type: 'post', items: content.listContent('post', { includeDrafts: true }),
    flash: req.query.deleted ? 'Post deleted.' : null,
  });
});

router.get('/pages', (req, res) => {
  res.render('content-list', {
    type: 'page', items: content.listContent('page', { includeDrafts: true }),
    flash: req.query.deleted ? 'Page deleted.' : null,
  });
});

for (const type of ['post', 'page']) {
  const base = type === 'post' ? '/posts' : '/pages';

  router.get(`${base}/new`, (req, res) => {
    res.render('content-editor', { type, item: editorData(type), error: null, query: {} });
  });

  router.get(`${base}/:slug/edit`, (req, res) => {
    const item = editorData(type, req.params.slug);
    if (!item) return res.redirect(`/admin${base}`);
    res.render('content-editor', { type, item, error: null, query: req.query });
  });

  router.post(`${base}/save`, (req, res) => {
    const b = req.body;
    if (!b.title || !b.title.trim()) {
      return res.status(400).render('content-editor', {
        type, error: 'Title is required.', query: {},
        item: { ...editorData(type), ...b, slug: b.slug || '' },
      });
    }
    const slug = content.saveContent(type, {
      slug: b.slug || b.title,
      title: b.title.trim(),
      body: b.body || '',
      published: b.published === 'on' || b.published === 'true',
      tags: String(b.tags || '').split(',').map((t) => t.trim()).filter(Boolean),
      excerpt: b.excerpt || '',
      image: b.image || '',
      date: b.date,
      menu: b.menu === 'on' || b.menu === 'true',
      order: b.order,
    });
    res.redirect(`/admin${base}/${slug}/edit?saved=1`);
  });

  router.post(`${base}/:slug/delete`, (req, res) => {
    content.deleteContent(type, req.params.slug);
    res.redirect(`/admin${base}?deleted=1`);
  });
}

// markdown preview for the editor
router.post('/api/render-md', (req, res) => {
  res.json({ html: renderMarkdown(req.body.markdown || '') });
});

// ---------- site settings ----------
router.get('/settings', (req, res) => {
  res.render('settings', { settings: content.readSettings(), saved: !!req.query.saved });
});

router.post('/settings', (req, res) => {
  const cur = content.readSettings();
  content.writeSettings({
    ...cur,
    title: req.body.title || cur.title,
    description: req.body.description || '',
    author: req.body.author || '',
    baseUrl: (req.body.baseUrl || '').replace(/\/$/, '') || cur.baseUrl,
    footerNote: req.body.footerNote || '',
  });
  res.redirect('/admin/settings?saved=1');
});

// ---------- themes ----------
router.get('/themes', (req, res) => {
  res.render('themes', {
    themeName: tname(),
    built: !!req.query.built,
    buildInfo: safeReadBuild(),
    error: req.query.error ? decodeURIComponent(req.query.error) : null,
  });
});

function safeReadBuild() {
  try { return JSON.parse(fs.readFileSync(path.join(build.OUT, 'build-info.json'), 'utf8')); }
  catch { return null; }
}

router.post('/themes/publish', async (req, res) => {
  try {
    const info = await build.buildAll();
    res.redirect(`/admin/themes?built=${info.pages}`);
  } catch (e) {
    res.redirect(`/admin/themes?error=${encodeURIComponent(e.message)}`);
  }
});

// code editor
router.get('/themes/code', (req, res) => {
  const files = theme.listThemeFiles(tname());
  const current = files.find((f) => f.kind === req.query.kind && f.name === req.query.file)
    || files.find((f) => f.kind === 'templates') || files[0];
  res.render('code-editor', {
    files, current,
    source: theme.readThemeFile(tname(), current.kind, current.name),
    saved: !!req.query.saved,
    isBinary: /\.(png|jpg|jpeg|gif|ico|woff2?)$/i.test(current.name),
  });
});

router.post('/themes/code/save', (req, res) => {
  const { kind, file, source } = req.body;
  try {
    theme.writeThemeFile(tname(), kind, file, source);
    res.redirect(`/admin/themes/code?kind=${encodeURIComponent(kind)}&file=${encodeURIComponent(file)}&saved=1`);
  } catch (e) {
    res.status(400).send(e.message);
  }
});

router.post('/themes/code/create', (req, res) => {
  const { kind, file } = req.body;
  try {
    const name = file.endsWith('.liquid') || kind === 'assets' ? file : `${file}.liquid`;
    theme.writeThemeFile(tname(), kind, name, kind === 'assets' ? '' : `<!-- ${name} -->\n`);
    res.redirect(`/admin/themes/code?kind=${encodeURIComponent(kind)}&file=${encodeURIComponent(name)}`);
  } catch (e) {
    res.redirect('/admin/themes/code?saved=0');
  }
});

router.post('/themes/code/delete', (req, res) => {
  const { kind, file } = req.body;
  try {
    const p = path.join(theme.themeDir(tname()), kind, file);
    if (fs.existsSync(p)) fs.unlinkSync(p);
  } catch { /* ignore */ }
  res.redirect('/admin/themes/code');
});

// ---------- customizer ----------
router.get('/customize', (req, res) => {
  const { sections, order, data } = require('../lib/liquid').resolvedSections(tname());
  const schema = theme.readSettingsSchema(tname());
  res.render('customizer', {
    sections, order,
    settings: data.settings || {},
    globalSchema: schema,
    themeName: tname(),
  });
});

// live preview with unsaved settings (does not touch disk)
router.post('/api/preview', async (req, res) => {
  try {
    const site = content.readSettings();
    const posts = content.listContent('post').map((p) => ({ ...p, url: `/blog/${p.slug}/` }));
    const pages = content.listContent('page').map((p) => ({ ...p, url: `/${p.slug}/`, is_service: (p.tags || []).includes('service') }));
    const menuPages = pages.filter((p) => p.menu).sort((a, b) => a.order - b.order);
    const override = req.body.settingsData || null;
    const html = await renderHome(tname(), {
      site, posts, pages, all_pages: pages, menu_pages: menuPages, recent_posts: posts.slice(0, 6),
      page_title: '', page_description: site.description,
    }, override);
    res.json({ html });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// merge customizer payload into saved settings (partial payloads are safe)
function mergeCustomizerPayload(data, b) {
  if (b.settings) data.settings = { ...data.settings, ...b.settings };
  if (b.sections) {
    const merged = { ...data.sections };
    for (const [name, sec] of Object.entries(b.sections)) {
      const prev = merged[name] || {};
      merged[name] = {
        settings: { ...(prev.settings || {}), ...((sec && sec.settings) || {}) },
        disabled: sec && typeof sec.disabled === 'boolean' ? sec.disabled : !!prev.disabled,
      };
    }
    data.sections = merged;
  }
  if (Array.isArray(b.sections_order) && b.sections_order.length) data.sections_order = b.sections_order;
  return data;
}

// save customizer state (settings + section order/visibility/section settings)
router.post('/customize/save', (req, res) => {
  const data = mergeCustomizerPayload(theme.readSettingsData(tname()), req.body || {});
  theme.writeSettingsData(tname(), data);
  res.json({ ok: true });
});

// save + publish in one click
router.post('/customize/publish', async (req, res) => {
  try {
    const data = mergeCustomizerPayload(theme.readSettingsData(tname()), req.body || {});
    theme.writeSettingsData(tname(), data);
    const info = await build.buildAll();
    res.json({ ok: true, pages: info.pages, ms: info.ms });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
