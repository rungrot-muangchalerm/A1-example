console.clear();
require('dotenv').config({ quiet: true });
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const expressLayouts = require('express-ejs-layouts');
const appConfig = require('./app/config/app.config');
const jwtMiddleware = require('./app/middleware/jwt.middleware');

const app = express();
const port = process.env.PORT || 3000;

function buildAlert(query) {
  if (!query) return null;
  if (query.success) return { type: 'success', message: query.success };
  if (query.error) return { type: 'danger', message: query.error };
  if (query.info) return { type: 'info', message: query.info };
  return null;
}

// View engine
app.set('view engine', 'ejs');
app.set('layout', false);
app.use(expressLayouts);
app.locals.appConfig = appConfig;

// Body & cookies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(jwtMiddleware.attachUser);
app.use((req, res, next) => {
  res.locals.appConfig = appConfig;
  res.locals.currentUser = res.locals.currentUser || req.user || null;
  res.locals.currentPath = req.path;
  res.locals.query = req.query || {};
  res.locals.alert = buildAlert(req.query);
  res.locals.pageData = {};
  next();
});

// Static: /assets and fallback to assets
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use(express.static(path.join(__dirname, 'assets')));

// LiveReload (optional, when LIVERELOAD=true)
require('./tools/live_server')(app);

// Main router (frontend + API)
app.use(require('./app/routes/router'));

const server = app.listen(port, () => {
  console.log(`App listening at http://localhost:${port}`);
});

module.exports = {
  app,
  server,
};
