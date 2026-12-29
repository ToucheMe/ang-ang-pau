'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { PassThrough } = require('node:stream');
const { once } = require('node:events');
const { createServer } = require('../server.cjs');
const { products } = require('../catalog.js');

// Exercise the HTTP handler with real files, including in offline workspaces.
const server = createServer();
async function request(url, method = 'GET', headers = {}) {
  const response = new PassThrough();
  response.headers = {};
  response.statusCode = 200;
  response.setHeader = (name, value) => { response.headers[name] = value; };
  response.writeHead = (status, fields) => {
    response.statusCode = status;
    Object.assign(response.headers, fields);
  };
  const chunks = [];
  response.on('data', data => chunks.push(data));
  const complete = once(response, 'end');
  server.emit('request', { method, url, headers }, response);
  await complete;
  return { status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks) };
}

test('the homepage and each of its local resources can be served', async () => {
  const { body, status, headers } = await request('/?preview');
  assert.equal(status, 200);
  assert.match(headers['Content-Type'], /^text\/html/);
  assert.equal(headers['Content-Length'], body.byteLength);
  const files = Array.from(body.toString().matchAll(/(?:src|href)="([^"#]+)"/g), match => match[1])
    .filter(file => !file.startsWith('https://'));
  assert.ok(files.includes('styles.css'));
  assert.ok(files.some(file => file.endsWith('.pdf')));
  for (const file of new Set(files)) {
    const resource = await request('/' + file, 'HEAD');
    assert.equal(resource.status, 200, file);
    assert.ok(resource.headers['Content-Length'] > 0, file);
    assert.match(resource.headers['Content-Type'], /^(image|text|application|font)\//, file);
    assert.equal(resource.body.length, 0);
  }
});

test('the menu and its three highlighted dishes use working local WebP files', async () => {
  const images = products.map(product => product.photo)
    .concat(['110', '90', '107'].map(id => 'assets/hero/' + id + '.webp'));
  for (const image of images) {
    const { status, headers, body } = await request('/' + image);
    assert.equal(status, 200, image);
    assert.equal(headers['Content-Type'], 'image/webp');
    assert.equal(body.subarray(8, 12).toString(), 'WEBP', image);
  }
});

test('the original PDF opens from its public URL and supports cache revalidation', async () => {
  const url = '/assets/menu.pdf';
  const first = await request(url);
  assert.equal(first.status, 200);
  assert.equal(first.headers['Content-Type'], 'application/pdf');
  assert.equal(first.body.subarray(0, 5).toString(), '%PDF-');
  const repeat = await request(url, 'GET', { 'if-none-match': first.headers.ETag });
  assert.equal(repeat.status, 304);
  assert.equal(repeat.body.length, 0);
});

test('unpublished project files and invalid requests stay outside the preview', async () => {
  for (const url of ['/server.cjs', '/docs/implementation-plan.md', '/assets/../package.json', '/tmp/']) {
    assert.equal((await request(url)).status, 404);
  }
  assert.equal((await request('/%xx')).status, 400);
  assert.equal((await request('/', 'POST')).status, 405);
});
