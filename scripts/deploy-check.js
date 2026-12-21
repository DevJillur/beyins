/**
 * Pre-deploy sanity check for `npm run deploy`.
 * Ensures the static bundle exists and warns about common misconfigurations.
 */
const fs = require('fs');
const path = require('path');
const { OUT } = require('../lib/build');

const index = path.join(OUT, 'index.html');
if (!fs.existsSync(index)) {
  console.error('[deploy] public/index.html not found — run "npm run build" first (or Publish from the admin panel).');
  process.exit(1);
}

try {
  const settings = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'settings.json'), 'utf8'));
  if (settings.baseUrl === 'https://example.com') {
    console.warn('[deploy] Warning: baseUrl is still the default "https://example.com" — update it in Admin → Settings for a correct sitemap.xml.');
  }
} catch { /* settings optional */ }

console.log('[deploy] Static bundle ready in public/. Deploying with Wrangler…');
