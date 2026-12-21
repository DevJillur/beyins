/**
 * Liquid engine (liquidjs) with a Shopify-flavoured section tag.
 *
 * Supported in theme files:
 *   {{ settings.x }}                 — global theme settings (config/settings_data.json)
 *   {{ site.title }}                 — site settings from data/settings.json
 *   {% render 'snippet', var: val %} — snippets/ directory
 *   {% section 'hero' %}             — sections/hero.liquid rendered with section.settings
 *   {% schema %} ... {% endschema %} — section settings schema (consumed by the customizer)
 */
const path = require('path');
const fs = require('fs');
const { Liquid } = require('liquidjs');
const theme = require('./theme');

function getEngine(tname) {
  const dir = theme.themeDir(tname);
  const engine = new Liquid({
    root: [
      path.join(dir, 'snippets'),
      path.join(dir, 'templates'),
      path.join(dir, 'sections'),
      path.join(dir, 'layout'),
    ],
    extname: '.liquid',
    strictVariables: false,
    strictFilters: false,
    cache: false,
  });

  // {% section 'name' %} — renders a theme section with its saved settings
  engine.registerTag('section', {
    parse(token) {
      this.sectionName = token.args.trim().replace(/^['"]|['"]$/g, '');
    },
    async render(ctx) {
      const name = this.sectionName;
      const data = ctx.globals.__settingsData || {};
      const sections = data.sections || {};
      const sec = sections[name] || {};
      if (sec.disabled) return '';

      const file = path.join(dir, 'sections', `${name}.liquid`);
      if (!fs.existsSync(file)) return `<!-- section '${name}' not found -->`;

      const source = theme.stripSchema(fs.readFileSync(file, 'utf8'));
      const schema = theme.parseSectionSchema(fs.readFileSync(file, 'utf8')) || {};

      // defaults from schema, overridden by saved values
      const defaults = {};
      for (const s of schema.settings || []) if ('default' in s) defaults[s.id] = s.default;
      const sectionScope = { ...defaults, ...(sec.settings || {}) };

      return engine.parseAndRender(source, {}, {
        globals: {
          ...ctx.globals,
          section: { settings: sectionScope, id: name },
        },
      });
    },
  });

  return engine;
}

/** Merge schema defaults with saved settings for the whole theme. */
function resolvedSections(tname) {
  const data = theme.readSettingsData(tname);
  const out = {};
  for (const f of theme.listThemeFiles(tname)) {
    if (f.kind !== 'sections') continue;
    const name = f.name.replace(/\.liquid$/, '');
    const schema = theme.parseSectionSchema(fs.readFileSync(f.path, 'utf8')) || {};
    const defaults = {};
    for (const s of schema.settings || []) if ('default' in s) defaults[s.id] = s.default;
    const saved = (data.sections || {})[name] || {};
    out[name] = { settings: { ...defaults, ...(saved.settings || {}) }, disabled: !!saved.disabled, schema };
  }
  return { sections: out, order: data.sections_order || Object.keys(out), data };
}

/**
 * Render a named template inside layout/theme.liquid.
 * scope: template-local variables (post, page, posts, menu_pages, ...).
 */
async function renderTemplate(tname, templateName, scope = {}, globalsExtra = {}) {
  const engine = getEngine(tname);
  const dir = theme.themeDir(tname);
  const tplFile = path.join(dir, 'templates', `${templateName}.liquid`);
  const layoutFile = path.join(dir, 'layout', 'theme.liquid');

  const { sections, order, data } = resolvedSections(tname);
  const settingsData = theme.readSettingsData(tname);

  const globals = {
    settings: settingsData.settings || {},
    sections,
    sections_order: order,
    content_for_header: '<!-- siteforge: head hook -->',
    ...globalsExtra,
    __settingsData: settingsData,
  };

  const tpl = fs.readFileSync(tplFile, 'utf8');
  const inner = await engine.parseAndRender(tpl, scope, { globals });

  const layout = fs.readFileSync(layoutFile, 'utf8');
  return engine.parseAndRender(layout, { content_for_layout: inner }, { globals });
}

/**
 * Render the homepage: header section + sections in saved order + footer section,
 * all wrapped in the layout. Header/footer sections can be disabled via settings.
 */
async function renderHome(tname, globalsExtra = {}, settingsOverride = null) {
  const engine = getEngine(tname);
  const dir = theme.themeDir(tname);
  const layoutFile = path.join(dir, 'layout', 'theme.liquid');
  const settingsData = settingsOverride || theme.readSettingsData(tname);
  let sections, order;
  if (settingsOverride) {
    sections = {};
    const disk = resolvedSections(tname).sections;
    for (const [name, v] of Object.entries(disk)) {
      const saved = (settingsOverride.sections || {})[name] || {};
      sections[name] = {
        settings: { ...(v.settings || {}), ...(saved.settings || {}) },
        disabled: !!saved.disabled,
        schema: v.schema,
      };
    }
    order = settingsOverride.sections_order && settingsOverride.sections_order.length
      ? settingsOverride.sections_order
      : Object.keys(sections);
  } else {
    ({ sections, order } = resolvedSections(tname));
  }

  const globals = {
    settings: settingsData.settings || {},
    sections,
    sections_order: order,
    content_for_header: '<!-- siteforge: head hook -->',
    ...globalsExtra,
    __settingsData: settingsData,
  };

  let body = '';
  for (const name of order) {
    if (!sections[name] || sections[name].disabled) continue;
    body += await engine.parseAndRender(`{% section '${name}' %}`, {}, { globals });
  }

  const layout = fs.readFileSync(layoutFile, 'utf8');
  return engine.parseAndRender(layout, { content_for_layout: body }, { globals });
}

module.exports = { getEngine, renderTemplate, renderHome, resolvedSections };
