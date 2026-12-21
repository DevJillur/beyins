/**
 * SiteForge — Liquid-themed static site CMS.
 *
 *   node server.js            # admin on :3000/admin, preview site on :3000/
 *   PORT=8080 node server.js  # custom port
 *
 * First run builds public/ if missing, so the preview works immediately.
 */
const path = require('path');
const fs = require('fs');
const express = require('express');
const session = require('express-session');

const content = require('./lib/content');
const build = require('./lib/build');
const { requireAuth } = require('./middleware/auth');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'admin', 'views'));
app.set('trust proxy', 1);

app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(express.json({ limit: '2mb' }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'siteforge-dev-secret-change-me',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 * 7, sameSite: 'lax' },
  })
);

// Static preview of the published site at /
app.use(express.static(build.OUT, { extensions: ['html'] }));

// Admin dashboard assets (no auth — needed by the login page)
app.use('/admin-assets', express.static(path.join(__dirname, 'admin', 'public')));

// Admin
app.use('/admin', adminRoutes);

// Site search helper for preview convenience: ?preview=1 rebuilds on demand
app.get('/__rebuild', requireAuth, async (req, res) => {
  try {
    const info = await build.buildAll();
    res.json(info);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// First run: build if empty
if (!fs.existsSync(path.join(build.OUT, 'index.html'))) {
  build.buildAll().then((r) => console.log(`[siteforge] initial build: ${r.pages} pages`));
}

app.listen(PORT, () => {
  const s = content.readSettings();
  console.log(`[siteforge] "${s.title}"`);
  console.log(`[siteforge] site preview : http://localhost:${PORT}/`);
  console.log(`[siteforge] admin panel  : http://localhost:${PORT}/admin`);
});
