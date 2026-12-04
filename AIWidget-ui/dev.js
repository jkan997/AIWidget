const esbuild = require('esbuild');
const less = require('less');
const fs = require('fs');
const path = require('path');
const http = require('http');

// SSE clients list
let clients = [];

function loadEnvToken(key) {
  if (process.env[key]) {
    return process.env[key];
  }
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) {
    return '';
  }
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const k = trimmed.slice(0, eqIndex).trim();
    if (k === key) {
      return trimmed.slice(eqIndex + 1).trim().replace(/^['"]|['"]$/g, '');
    }
  }
  return '';
}

async function compileLess() {
  const lessPath = path.join(__dirname, 'src', 'aiwn.less');
  const cssDir = path.join(__dirname, 'dist');
  const cssPath = path.join(cssDir, 'aiwn.css');

  if (!fs.existsSync(cssDir)) {
    fs.mkdirSync(cssDir, { recursive: true });
  }

  try {
    const lessContent = fs.readFileSync(lessPath, 'utf8');
    const output = await less.render(lessContent, {
      filename: lessPath,
      compress: true
    });
    fs.writeFileSync(cssPath, output.css);
    console.log('[Dev] Successfully compiled LESS to dist/aiwn.css');
  } catch (error) {
    console.error('[Dev] Error compiling LESS:', error);
  }
}

function copyToTarget() {
  const targetDir = '/Users/jakaniew/git/Private/ShareMapTraveller/ShareMapTraveller-fb/js/lib/aiwn';
  console.log(`[Dev] Copying built assets to ${targetDir}...`);
  try {
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    fs.copyFileSync(
      path.join(__dirname, 'dist', 'aiwn.js'),
      path.join(targetDir, 'aiwn.js')
    );
    fs.copyFileSync(
      path.join(__dirname, 'dist', 'aiwn.css'),
      path.join(targetDir, 'aiwn.css')
    );
    console.log('[Dev] Successfully copied assets to target directory!');
  } catch (error) {
    console.log('[Dev] Target directory copy bypassed or not available (this is normal if not in the full environment).');
  }
}

function notifyClients() {
  console.log('[Dev] Sending reload signal to clients...');
  clients.forEach(res => {
    try {
      res.write('data: reload\n\n');
    } catch (e) {
      // client disconnected
    }
  });
}

// Simple MIME types map
const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
};

// Create Dev Server
function startServer(port = 8087) {
  const server = http.createServer((req, res) => {
    // SSE Endpoint for reload notification
    if (req.url === '/live-reload') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      });
      clients.push(res);
      req.on('close', () => {
        clients = clients.filter(c => c !== res);
      });
      return;
    }

    // Resolve file path
    let urlPath = req.url.split('?')[0];
    if (urlPath === '/' || urlPath === '') {
      urlPath = '/map.html';
    }

    let decodedPath = urlPath;
    try {
      decodedPath = decodeURIComponent(urlPath);
    } catch (e) {
      // fallback to raw path
    }

    const filePath = path.join(__dirname, decodedPath);

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      if (ext === '.html') {
        // Inject reloading script into HTML
        fs.readFile(filePath, 'utf8', (err, data) => {
          if (err) {
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Internal Server Error');
            return;
          }

          const reloadScript = `
            <script>
              (function() {
                const sse = new EventSource('/live-reload');
                sse.onmessage = function(e) {
                  if (e.data === 'reload') {
                    console.log('[Dev] Reloading page...');
                    window.location.reload();
                  }
                };
                sse.onerror = function() {
                  console.warn('[Dev] Reload connection lost. Retrying...');
                };
              })();
            </script>
          `;

          const mapboxToken = loadEnvToken('MAPBOX_ACCESS_TOKEN');
          const envScript = `<script>window.MAPBOX_ACCESS_TOKEN = ${JSON.stringify(mapboxToken)};</script>`;

          // Inject env script before </head> so it is available to map.js
          const headIndex = data.indexOf('</head>');
          let responseContent = data;
          if (headIndex !== -1) {
            responseContent = data.substring(0, headIndex) + envScript + '\n' + data.substring(headIndex);
          } else {
            responseContent = envScript + '\n' + responseContent;
          }

          // Append reload script before </body>
          const bodyIndex = responseContent.lastIndexOf('</body>');
          if (bodyIndex !== -1) {
            responseContent = responseContent.substring(0, bodyIndex) + reloadScript + responseContent.substring(bodyIndex);
          } else {
            responseContent += reloadScript;
          }

          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(responseContent);
        });
      } else {
        // Serve static file directly
        res.writeHead(200, { 'Content-Type': contentType });
        const stream = fs.createReadStream(filePath);
        stream.pipe(res);
      }
    });
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`[Dev] Port ${port} is in use. Trying port ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error('[Dev] Server error:', err);
    }
  });

  server.listen(port, () => {
    console.log(`[Dev] Server running at http://localhost:${port}/map.html`);
  });
}

async function startDev() {
  console.log('[Dev] Starting custom development server...');

  // Initial build
  await compileLess();

  // Watch LESS files in src/
  const lessSrcDir = path.join(__dirname, 'src');
  fs.watch(lessSrcDir, async (eventType, filename) => {
    if (filename && filename.endsWith('.less')) {
      console.log(`[Dev] Less file changed: ${filename}. Recompiling...`);
      await compileLess();
      copyToTarget();
      notifyClients();
    }
  });

  // Watch map.js and map.html changes
  fs.watch(__dirname, (eventType, filename) => {
    if (filename === 'map.js' || filename === 'map.html') {
      console.log(`[Dev] Root file changed: ${filename}. Reloading...`);
      notifyClients();
    }
  });

  // Start esbuild watch context for TypeScript
  console.log('[Dev] Starting esbuild in watch mode...');
  try {
    const ctx = await esbuild.context({
      entryPoints: ['src/aiwn.ts'],
      bundle: true,
      minify: true,
      sourcemap: true,
      format: 'iife',
      outfile: 'dist/aiwn.js',
      plugins: [{
        name: 'on-rebuild',
        setup(build) {
          build.onEnd(result => {
            if (result.errors.length > 0) {
              console.error('[Dev] esbuild build failed:', result.errors);
            } else {
              console.log('[Dev] esbuild build succeeded.');
              copyToTarget();
              notifyClients();
            }
          });
        },
      }],
    });
    await ctx.watch();
    console.log('[Dev] Watching TypeScript files...');
  } catch (error) {
    console.error('[Dev] Error setting up esbuild watch:', error);
  }

  // Start server
  startServer(8080);
}

startDev();
