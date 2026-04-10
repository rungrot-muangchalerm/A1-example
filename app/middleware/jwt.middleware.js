const jwt = require('jsonwebtoken');
const appConfig = require('../config/app.config');

const secret = process.env.JWT_SECRET || 'restaurant-order-secret';
const blacklist = new Set();

function getToken(req) {
  const bearer = req.headers.authorization;
  if (bearer && bearer.startsWith('Bearer ')) return bearer.slice(7).trim();
  return req.cookies?.[appConfig.authCookieName] ?? null;
}

function buildCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.SECURE === 'production',
    maxAge: 24 * 60 * 60 * 1000,
  };
}

function redirectToLogin(req, res, path) {
  const nextValue = encodeURIComponent(req.originalUrl || '/');
  res.redirect(`${path}?next=${nextValue}`);
}

function verifyTokenValue(token) {
  return jwt.verify(token, secret);
}

function normalizeUserPayload(user) {
  return {
    id: user.id,
    username: user.username,
    display_name: user.display_name,
    phone: user.phone,
    role: user.role,
  };
}

module.exports = {
  verify: verifyTokenValue,
  getToken,
  attachUser: (req, res, next) => {
    const token = getToken(req);
    if (!token || blacklist.has(token)) {
      res.locals.currentUser = null;
      return next();
    }

    try {
      req.user = verifyTokenValue(token);
      res.locals.currentUser = req.user;
      next();
    } catch (error) {
      res.locals.currentUser = null;
      next();
    }
  },
  issueToken: (user) => jwt.sign(normalizeUserPayload(user), secret, { expiresIn: '24h' }),
  setTokenCookie: (res, user) => {
    const token = jwt.sign(normalizeUserPayload(user), secret, { expiresIn: '24h' });
    res.cookie(appConfig.authCookieName, token, buildCookieOptions());
    return token;
  },
  clearTokenCookie: (res) => {
    res.clearCookie(appConfig.authCookieName, buildCookieOptions());
  },
  authenticate: (req, res, next) => {
    const token = getToken(req);
    if (!token) return res.status(401).json({ message: 'Missing or invalid token' });
    if (blacklist.has(token)) return res.status(401).json({ message: 'Token has been revoked' });

    try {
      req.user = verifyTokenValue(token);
      next();
    } catch (error) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  },
  verifyToken: (req, res, next) => {
    const token = req.cookies?.[appConfig.authCookieName];
    if (!token) return redirectToLogin(req, res, '/auth/login');
    if (blacklist.has(token)) return redirectToLogin(req, res, '/auth/login');

    try {
      req.user = verifyTokenValue(token);
      next();
    } catch (error) {
      return redirectToLogin(req, res, '/auth/login');
    }
  },
  verifyCustomerToken: (req, res, next) => {
    const token = req.cookies?.[appConfig.authCookieName];
    if (!token) return redirectToLogin(req, res, '/customer/login');
    if (blacklist.has(token)) return redirectToLogin(req, res, '/customer/login');

    try {
      req.user = verifyTokenValue(token);
      next();
    } catch (error) {
      return redirectToLogin(req, res, '/customer/login');
    }
  },
  requireRole: (roles, redirectPath = '/auth/login') => {
    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    return (req, res, next) => {
      if (!req.user) return redirectToLogin(req, res, redirectPath);
      if (!allowedRoles.includes(req.user.role)) return redirectToLogin(req, res, redirectPath);
      next();
    };
  },
  requireRoleApi: (roles) => {
    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    return (req, res, next) => {
      if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
      if (!allowedRoles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
      next();
    };
  },
  revoke: (req, res, next) => {
    const token = getToken(req);
    if (token) blacklist.add(token);
    next();
  },
  verify: (req, res, next) => module.exports.verifyToken(req, res, next),
  role: (roles, redirectPath = '/auth/login') => module.exports.requireRole(roles, redirectPath),
};
