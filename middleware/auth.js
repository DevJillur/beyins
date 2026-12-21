const bcrypt = require('bcryptjs');

// Credentials from env — set ADMIN_USER / ADMIN_PASSWORD before going live.
// Defaults are for local development only.
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS_HASH = bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'admin123', 10);

function requireAuth(req, res, next) {
  if (req.session && req.session.authed) return next();
  const back = encodeURIComponent(req.originalUrl || '/admin');
  return res.redirect(`/admin/login?back=${back}`);
}

function tryLogin(req, res) {
  const { username, password } = req.body || {};
  const ok =
    typeof username === 'string' &&
    username === ADMIN_USER &&
    typeof password === 'string' &&
    bcrypt.compareSync(password, ADMIN_PASS_HASH);
  if (ok) {
    req.session.authed = true;
    return true;
  }
  return false;
}

function logout(req, res) {
  req.session.destroy(() => {
    res.redirect('/admin/login');
  });
}

module.exports = { requireAuth, tryLogin, logout };
