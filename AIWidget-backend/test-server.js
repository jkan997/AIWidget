require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const https = require('https');

// Load AIWidget-ui .env as fallback (e.g. MAPBOX_ACCESS_TOKEN) without overriding existing env vars
const uiDir = path.resolve(__dirname, '../AIWidget-ui');
require('dotenv').config({ path: path.join(uiDir, '.env') });

const app = express();
const PORT = process.env.PORT || 3048;

// Enable CORS so the frontend dashboard on port 8081 can request backend services
app.use(cors());



// Parse JSON and URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Polregio KB PDF files statically
app.use('/polregio_kb_pdf', express.static(path.join(__dirname, '../polregio_kb_pdf')));

// Serve HTML, JS, and CSS files from AIWidget-ui under /ai
const ALLOWED_UI_EXTS = new Set(['.html', '.js', '.css']);
app.use('/ai', (req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }

  // Redirect /ai to /ai/ so relative assets (dist/aiwn.js, map.js) resolve under /ai/
  if (req.originalUrl === '/ai' || req.originalUrl.startsWith('/ai?')) {
    const query = req.originalUrl.slice(3);
    return res.redirect(301, `/ai/${query}`);
  }

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(req.path === '/' ? '/index.html' : req.path);
  } catch (err) {
    return res.status(400).send('Bad Request');
  }

  const segments = decodedPath.split('/').filter(Boolean);
  if (segments.some(seg => seg === 'node_modules' || seg.startsWith('.'))) {
    return res.status(403).send('Forbidden');
  }

  const ext = path.extname(decodedPath).toLowerCase();
  if (!ALLOWED_UI_EXTS.has(ext)) {
    return res.status(403).send('Forbidden');
  }

  const resolvedPath = path.resolve(uiDir, '.' + decodedPath);
  if (!resolvedPath.startsWith(uiDir + path.sep)) {
    return res.status(403).send('Forbidden');
  }

  if (ext === '.html') {
    return fs.readFile(resolvedPath, 'utf8', (err, data) => {
      if (err) {
        return res.status(404).send('Not Found');
      }
      const mapboxToken = process.env.MAPBOX_ACCESS_TOKEN || '';
      const envScript = `<script>window.MAPBOX_ACCESS_TOKEN = ${JSON.stringify(mapboxToken)};</script>`;
      const headIndex = data.indexOf('</head>');
      const html = headIndex !== -1
        ? data.substring(0, headIndex) + envScript + '\n' + data.substring(headIndex)
        : envScript + '\n' + data;
      res.type('text/html').send(html);
    });
  }

  return next();
}, express.static(uiDir, {
  dotfiles: 'deny',
  index: false
}));

// Load and execute the AIWN route bindings
require('./AIWNServer')(app, 5555);

// Load SSL Certificate and Key

const sslOptions = {
  key: fs.readFileSync(path.join(__dirname, 'cert', 'travegeo.key')),
  cert: fs.readFileSync(path.join(__dirname, 'cert', 'travegeo.crt'))
};

// Start the HTTPS server
const server = https.createServer(sslOptions, app);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`==================================================`);
  console.log(` AIWidgetNext HTTPS Backend listening on port ${PORT}`);
  console.log(` Sandbox test URL: https://travegeo.com:${PORT}/aiwn?message=test`);
  console.log(` AIWidget UI URL:  https://travegeo.com:${PORT}/ai/`);
  console.log(`==================================================`);
});

module.exports = app;

