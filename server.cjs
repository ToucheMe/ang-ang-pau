// Small, dependency-free preview server. Only the website and customer menu are public.
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const siteFiles = new Set([
  '/index.html', '/styles.css', '/catalog.js', '/app.js', '/hero.js', '/location.js',
  '/assets/menu.pdf',
]);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

function respond(req, res) {
  function finish(status, message) {
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(message);
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return finish(405, 'Method not allowed');
  }

  let url;
  try {
    url = decodeURIComponent(req.url.split('?')[0]);
  } catch {
    return finish(400, 'Invalid request');
  }
  if (url === '/') url = '/index.html';
  if (url === '/favicon.ico') url = '/assets/logo.svg';
  const asset = /^\/assets\/(?:[\w-]+\/)*[\w-]+\.(?:css|svg|png|webp|woff2)$/.test(url);
  if (!siteFiles.has(url) && !asset) return finish(404, 'Page not found');

  const file = path.join(__dirname, url);
  fs.stat(file, (error, info) => {
    if (error || !info.isFile()) return finish(404, 'File not found');

    const etag = 'W/"' + info.size + '-' + info.mtimeMs + '"';
    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304);
      return res.end();
    }
    res.setHeader('Content-Type', types[path.extname(file)]);
    res.setHeader('Content-Length', info.size);
    if (req.method === 'HEAD') return res.end();
    const stream = fs.createReadStream(file);
    stream.on('error', () => res.destroy());
    res.on('close', () => stream.destroy());
    stream.pipe(res);
  });
}

function createServer() {
  return http.createServer(respond);
}

if (require.main === module) {
  const port = Number(process.env.PORT || 4173);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a number between 1 and 65535.');
  }
  const server = createServer();
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE'
      ? 'Port ' + port + ' is busy. Set PORT to an available port and run npm start again.'
      : error.message);
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () => {
    console.log('Ang Ang Pau & Dim Sum is available at http://127.0.0.1:' + port + '/');
  });
}

module.exports = { createServer };
