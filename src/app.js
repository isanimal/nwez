const path = require('node:path');
const express = require('express');
const session = require('express-session');
const createMemoryStore = require('memorystore');
const { config } = require('./config');
const { authenticateWithLdap } = require('./ldapAuth');

const MemoryStore = createMemoryStore(session);

function createApp(options = {}) {
  const app = express();
  const ldapConfig = options.ldapConfig || config.ldap;
  const authenticator = options.authenticator || authenticateWithLdap;

  app.set('view engine', 'html');

  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(
    session({
      name: 'chronotask.sid',
      secret: options.sessionSecret || config.sessionSecret,
      store:
        options.sessionStore ||
        new MemoryStore({
          checkPeriod: 1000 * 60 * 60
        }),
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        maxAge: 1000 * 60 * 60 * 4
      }
    })
  );
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.get('/', (_req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
  });

  app.get('/login', (req, res) => {
    if (req.session.user) {
      return res.redirect('/dashboard');
    }

    return res.sendFile(path.join(__dirname, '..', 'public', 'login.html'));
  });

  app.get('/dashboard', requireLogin, (_req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'dashboard.html'));
  });

  app.get('/api/me', (req, res) => {
    if (!req.session.user) {
      return res.status(401).json({ message: 'Not signed in' });
    }

    return res.json({ user: req.session.user });
  });

  app.post('/api/login', async (req, res) => {
    const { username = '', password = '' } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Enter your username and password.' });
    }

    try {
      const user = await authenticator({ username, password, ldapConfig });
      if (!user) {
        return res.status(401).json({ message: 'The account details did not match our records.' });
      }

      req.session.user = user;
      return res.json({ redirectTo: '/dashboard', user });
    } catch (error) {
      console.error('Login lookup failed', error);
      return res.status(503).json({ message: 'Sign in is temporarily unavailable.' });
    }
  });

  app.post('/api/logout', (req, res) => {
    req.session.destroy(() => {
      res.clearCookie('chronotask.sid');
      res.json({ redirectTo: '/' });
    });
  });

  return app;
}

function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/login');
  }

  return next();
}

module.exports = { createApp };
