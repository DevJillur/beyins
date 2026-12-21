const MarkdownIt = require('markdown-it');

const md = new MarkdownIt({
  html: false,        // raw HTML in content is escaped — theme Liquid controls markup
  linkify: true,
  typographer: true,
  breaks: false,
});

// ```lang code fences -> <pre><code class="language-lang">
md.options.highlight = null; // default escaping is fine for MVP

function renderMarkdown(src) {
  return md.render(src || '');
}

function plainText(src) {
  return (src || '')
    .replace(/[#>*`_~\-\[\]()!]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

module.exports = { renderMarkdown, plainText };
