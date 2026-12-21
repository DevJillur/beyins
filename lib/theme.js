/**
 * Theme layer: reads/writes the active theme's Liquid files and settings.
 *
 * Theme layout (mirrors Shopify conventions):
 *   themes/<name>/
 *     layout/theme.liquid          — root layout, must contain {{ content_for_layout }}
 *     templates/*.liquid           — index, page, post, blog, 404
 *     sections/*.liquid            — sections with an optional {% schema %} JSON block
 *     snippets/*.liquid            — reusable includes
 *     assets/*                     — css/js/images, copied verbatim on publish
 *     config/settings_schema.json  — global theme settings (drives the customizer)
 *     config/settings_data.json    — saved values: { settings, sections: {name:{settings, disabled}}, sections_order: [] }
 */
const fs = require('fs');
const path = require('path');
const { ROOT } = require('./content');

const THEMES_DIR = path.join(ROOT, 'themes');

function activeThemeName() {
  // MVP: single active theme; multi-theme support can key off data/settings.json later
  return 'default';
}

function themeDir(name = activeThemeName()) {
  return path.join(THEMES_DIR, name);
}

const KINDS = ['layout', 'templates', 'sections', 'snippets', 'assets', 'config'];

function listThemeFiles(name) {
  const dir = themeDir(name);
  const out = [];
  for (const kind of KINDS) {
    const kdir = path.join(dir, kind);
    let files = [];
    try { files = fs.readdirSync(kdir, { withFileTypes: true }); } catch { /* missing kind */ }
    for (const f of files) {
      if (f.isFile()) out.push({ kind, name: f.name, path: path.join(kdir, f.name) });
    }
  }
  return out;
}

/** Safe path check: refuse paths that escape the theme directory. */
function resolveThemeFile(name, kind, file) {
  if (!KINDS.includes(kind)) throw new Error(`Unknown theme area: ${kind}`);
  const p = path.join(themeDir(name), kind, file);
  if (!p.startsWith(path.join(themeDir(name), kind) + path.sep)) throw new Error('Invalid path');
  return p;
}

function readThemeFile(name, kind, file) {
  return fs.readFileSync(resolveThemeFile(name, kind, file), 'utf8');
}

function writeThemeFile(name, kind, file, content) {
  const p = resolveThemeFile(name, kind, file);
  fs.writeFileSync(p, content);
}

function parseSectionSchema(source) {
  const m = source.match(/\{%\s*schema\s*%\}([\s\S]*?)\{%\s*endschema\s*%\}/);
  if (!m) return null;
  try { return JSON.parse(m[1]); } catch (e) { return { error: String(e.message) }; }
}

/** Strip the {% schema %}...{% endschema %} block for rendering. */
function stripSchema(source) {
  return source.replace(/\{%\s*schema\s*%\}[\s\S]*?\{%\s*endschema\s*%\}/, '');
}

function readSettingsSchema(name) {
  try {
    return JSON.parse(fs.readFileSync(path.join(themeDir(name), 'config', 'settings_schema.json'), 'utf8'));
  } catch { return []; }
}

function readSettingsData(name) {
  try {
    return JSON.parse(fs.readFileSync(path.join(themeDir(name), 'config', 'settings_data.json'), 'utf8'));
  } catch {
    return { settings: {}, sections: {}, sections_order: [] };
  }
}

function writeSettingsData(name, data) {
  fs.writeFileSync(
    path.join(themeDir(name), 'config', 'settings_data.json'),
    JSON.stringify(data, null, 2)
  );
}

module.exports = {
  THEMES_DIR, KINDS, activeThemeName, themeDir,
  listThemeFiles, readThemeFile, writeThemeFile,
  parseSectionSchema, stripSchema,
  readSettingsSchema, readSettingsData, writeSettingsData,
};
