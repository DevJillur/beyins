/**
 * Flat-file content store.
 * Posts and pages are Markdown files with YAML front matter:
 *   content/posts/<slug>.md   → front: title, date, tags, excerpt, published, image
 *   content/pages/<slug>.md   → front: title, menu (bool), order, published
 * Site-wide settings live in data/settings.json.
 */
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { renderMarkdown, plainText } = require('./markdown');

const ROOT = path.join(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'data', 'content');
const SETTINGS_FILE = path.join(ROOT, 'data', 'settings.json');

const DEFAULT_SETTINGS = {
  title: 'My Site',
  description: 'A site built with SiteForge',
  author: 'Site Owner',
  baseUrl: 'https://example.com',
  footerNote: 'Built with SiteForge',
};

function ensureDirs() {
  for (const d of ['posts', 'pages']) {
    fs.mkdirSync(path.join(CONTENT_DIR, d), { recursive: true });
  }
}

function readSettings() {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function writeSettings(s) {
  fs.mkdirSync(path.dirname(SETTINGS_FILE), { recursive: true });
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(s, null, 2));
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u00C0-\u024F\u4e00-\u9fff]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'untitled';
}

/** Parse one markdown file into a content record. */
function parseFile(type, file) {
  const raw = fs.readFileSync(file, 'utf8');
  const { data, content } = matter(raw);
  const slug = path.basename(file, '.md');
  const html = renderMarkdown(content);
  const record = {
    type,
    slug,
    title: data.title || slug,
    body: content,          // raw markdown (for the editor)
    content_html: html,
    excerpt: data.excerpt || plainText(content).slice(0, 160),
    published: data.published !== false,
    date: data.date ? new Date(data.date) : (fs.statSync(file).mtime),
    tags: Array.isArray(data.tags) ? data.tags : [],
    image: data.image || '',
    front: data,            // all extra front matter
  };
  if (type === 'page') {
    record.menu = data.menu === true;
    record.order = Number.isFinite(data.order) ? data.order : 99;
  }
  return record;
}

function listContent(type, { includeDrafts = false } = {}) {
  ensureDirs();
  const dir = path.join(CONTENT_DIR, type === 'post' ? 'posts' : 'pages');
  let files = [];
  try {
    files = fs.readdirSync(dir).filter((f) => f.endsWith('.md'));
  } catch { /* empty */ }
  const items = files.map((f) => parseFile(type, path.join(dir, f)));
  items.sort((a, b) => b.date - a.date);
  return includeDrafts ? items : items.filter((i) => i.published);
}

function getContent(type, slug) {
  const file = path.join(CONTENT_DIR, type === 'post' ? 'posts' : 'pages', `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  return parseFile(type, file);
}

function saveContent(type, { slug, title, body, published = true, tags = [], excerpt = '', image = '', date, menu, order }) {
  ensureDirs();
  slug = slugify(slug || title);
  const file = path.join(CONTENT_DIR, type === 'post' ? 'posts' : 'pages', `${slug}.md`);
  const front = { title, published: !!published, tags, excerpt, image };
  if (type === 'post' && date) front.date = new Date(date).toISOString().slice(0, 10);
  if (type === 'page') { front.menu = !!menu; front.order = Number(order) || 99; }
  const data = matter.stringify(body || '', front);
  fs.writeFileSync(file, data);
  return slug;
}

function deleteContent(type, slug) {
  const file = path.join(CONTENT_DIR, type === 'post' ? 'posts' : 'pages', `${slug}.md`);
  if (fs.existsSync(file)) fs.unlinkSync(file);
  return true;
}

module.exports = {
  ROOT, CONTENT_DIR,
  readSettings, writeSettings,
  listContent, getContent, saveContent, deleteContent, slugify,
};
