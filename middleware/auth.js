/**
 * middleware/auth.js
 * ------------------
 * Guards API routes that require a logged-in user. Relies on express-session
 * having populated `req.session.userId` at login time.
 */

function requireAuth(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  return res.status(401).json({ success: false, message: 'Not authenticated. Please log in.' });
}

module.exports = { requireAuth };
