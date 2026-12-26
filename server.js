const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 8080;
const ROOT = __dirname;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
};

function sendFile(req, res, filePath) {
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      console.log(`404 ${req.method} ${req.url}`);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';
    const range = req.headers.range;

    // Support HTTP Range requests for smooth video/audio playback
    if (range && (ext === '.mp4' || ext === '.webm' || ext === '.mp3' || ext === '.m4a' || ext === '.wav' || ext === '.ogg')) {
      const m = /bytes=(\d*)-(\d*)/.exec(range);
      const start = m && m[1] ? parseInt(m[1], 10) : 0;
      const end = m && m[2] ? Math.min(parseInt(m[2], 10), stat.size - 1) : stat.size - 1;
      if (start >= stat.size || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        'Content-Type': contentType,
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Cache-Control': 'no-cache',
      });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stat.size,
      'Accept-Ranges': 'bytes',
      'Cache-Control': (ext === '.html' || ext === '.js' || ext === '.css') ? 'no-cache' : 'public, max-age=3600',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = decodeURIComponent(url.pathname);

  // Primary routes
  if (pathname === '/' || pathname === '/invites/gulabi-mahal' || pathname === '/invites/gulabi-mahal/') {
    return sendFile(req, res, path.join(ROOT, 'index.html'));
  }
  if (pathname === '/i/demo' || pathname === '/i/demo/' || pathname === '/invite' || pathname === '/demo') {
    return sendFile(req, res, path.join(ROOT, 'i', 'demo.html'));
  }
  if (pathname === '/i/demo/card' || pathname === '/i/demo/card/') {
    return sendFile(req, res, path.join(ROOT, 'i', 'card.html'));
  }
  if (pathname === '/i/demo/og') {
    return sendFile(req, res, path.join(ROOT, 'logo', 'og-gulabi-mahal.png'));
  }

  // Stub telemetry / session API calls locally so the console stays clean
  if (pathname === '/api/me') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end('null');
  }
  if (pathname === '/api/events') {
    res.writeHead(204);
    return res.end();
  }

  // Prevent path traversal
  const safePath = path.normalize(path.join(ROOT, pathname));
  if (!safePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  sendFile(req, res, safePath);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Gulabi Mahal local server running:`);
  console.log(`  Showcase page:      http://localhost:${PORT}/invites/gulabi-mahal`);
  console.log(`  Root shortcut:      http://localhost:${PORT}/`);
  console.log(`  Interactive invite: http://localhost:${PORT}/i/demo?t=gulabi-mahal&lang=en&run=0`);
});
