const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { products, contacts, search, readSelection, enquiryText, whatsappLink } = require('../catalog.js');
const ids = matches => matches.map(product => product.id);

test('all 26 bilingual products point to distinct local menu photographs', () => {
  assert.equal(products.length, 26);
  assert.equal(new Set(ids(products)).size, 26);
  assert.equal(new Set(products.map(item => item.name)).size, 26);
  assert.equal(new Set(products.map(item => item.zh)).size, 26);
  for (const product of products) {
    assert.match(product.zh, /\p{Script=Han}/u);
    assert.match(product.name, /[a-z]/i);
    assert.ok(product.description.trim());
    assert.equal(product.photo, 'assets/menu/' + product.id + '.webp');
    assert.ok(fs.statSync(path.resolve(__dirname, '..', product.photo)).size > 0);
  }
});

test('All follows the category tabs, keeping similar dishes together in searches', () => {
  assert.deepEqual(search(), ['pau', 'dim-sum', 'rice'].flatMap(category => search('', category)));
  assert.deepEqual(ids(search('tai pau')), ['103', '104']);
  assert.deepEqual(ids(search('', 'dim-sum')).slice(0, 5), ['90', '91', '88', '87', '86']);
  assert.deepEqual(ids(search('fish ball')), ['92', '89']);
  assert.deepEqual(ids(search('lotus')), ['102', '111']);
});

test('Featured filter returns only the five recommended menu items', () => {
  assert.deepEqual(ids(search('', 'featured')), ['110', '109', '108', '107', '111']);
  assert.ok(search('pau', 'featured').every(item => item.featured));
});

test('all products have whole-ringgit prices while enquiries still request quotes', () => {
  assert.ok(products.every(product => /^RM \d+ \/ (?:piece|portion|mini bun)(?: · estimate)?$/.test(product.price)));
  assert.doesNotMatch(enquiryText(ids(products)), /RM\s*\d|Price on request/i);
});

test('both sales numbers open direct WhatsApp chats with the same enquiry', () => {
  assert.deepEqual(contacts.map(contact => contact.label), ['+60 18-352 8113', '+60 10-360 0208']);
  const text = enquiryText(['110', '90']);
  const links = contacts.map(contact => whatsappLink(text, contact.number).href);
  assert.equal(whatsappLink(text).href, links[0]);
  assert.deepEqual(links, ['60183528113', '60103600208'].map(number =>
    'https://wa.me/' + number + '?text=' + encodeURIComponent(text)));
});

test('category membership and featured products match the client’s menu', () => {
  assert.deepEqual(new Set(ids(search('', 'pau'))), new Set(['103', '104', '110', '99', '106', '101', '109', '108', '102', '100', '112', '105']));
  assert.deepEqual(new Set(ids(search('', 'dim-sum'))), new Set(['90', '91', '83', '81', '89', '88', '85', '82', '92', '87', '86', '84']));
  assert.deepEqual(new Set(ids(search('', 'rice'))), new Set(['107', '111']));
  assert.deepEqual(ids(products.filter(item => item.featured)).sort(), ['107', '108', '109', '110', '111']);
});

test('each printed English and Chinese name is searchable, including compatibility characters', () => {
  for (const product of products) {
    assert.ok(ids(search(product.name)).includes(product.id));
    assert.ok(ids(search(product.zh)).includes(product.id));
  }
  assert.deepEqual(ids(search('⼤⽩⻥圆')), ['92']);
  assert.deepEqual(ids(search('  tＥＯ - Chew     Siew MAI  ')), ['91']);
  assert.deepEqual(ids(search('TAI PAU（pork）')), ['103']);
});

test('common English and Chinese aliases find the original records without renaming them', () => {
  const aliases = {
    冬菇烧卖: '88', 生肉包: '106', 咖椰包: '108', 糯米鸡: '107', 荷叶饭: '111',
    mantou: '112', 'char siu': '110', 'char siew pau': '110', 'vegetable bao': '101', 'peanut bao': '100',
    pandan: '112', pumpkin: '112', taro: '112', 'sweet potato': '112',
  };
  for (const [query, id] of Object.entries(aliases)) assert.deepEqual(ids(search(query)), [id], query);
  assert.ok(ids(search('siu mai')).includes('90'));
  assert.equal(search('冬菇烧卖')[0].zh, '冬姑烧卖');
  assert.equal(search('咖椰包')[0].zh, '加椰飽');
  assert.equal(search('bao').length, 11);
});

test('filters intersect with search and clear independently', () => {
  assert.deepEqual(ids(search('lotus', 'rice')), ['111']);
  assert.deepEqual(ids(search('lotus', 'pau')), ['102']);
  assert.deepEqual(search('lotus', 'dim-sum'), []);
  assert.deepEqual(search('叉烧包', 'rice'), []);
  assert.deepEqual(search('<img src=x>'), []);
  assert.equal(search('  ', 'pau').length, 12);
  assert.equal(search('', 'all').length, 26);
});

test('stored selections retain first-added order and ignore malformed or obsolete values', () => {
  for (const raw of [null, '', 'bad json', '{}', '42', 'null', '"110"', '["12345", 110, null]']) {
    assert.deepEqual(readSelection(raw), []);
  }
  assert.deepEqual(readSelection('["110","88","110","bad","108","88",null]'), ['110', '88', '108']);
});

test('enquiries use plain text and unique bilingual names in the customer’s order', () => {
  const text = enquiryText(['108', '90', '108', 'not-an-id']);
  assert.match(text, /wholesale prices, pack sizes and minimum order quantities/);
  assert.deepEqual(text.split('\n').filter(line => line.startsWith('•')), ['• Kaya Pau 加椰飽', '• Siew Mai 香港烧卖']);
  assert.equal(enquiryText([]), '');
  assert.equal(enquiryText(new Set(ids(products))).split('•').length - 1, 26);
});

test('missing, malformed and placeholder contacts safely open the WhatsApp recipient chooser', () => {
  const text = enquiryText(ids(products));
  for (const number of ['', '   ', null, '1234', '6012XXXXXXX', '0123456789', '1234567890123456', '12345678?text=other']) {
    const { direct, href } = whatsappLink(text, number);
    assert.equal(direct, false);
    const url = new URL(href);
    assert.equal(url.origin, 'https://wa.me');
    assert.equal(url.pathname, '/');
    assert.equal(url.searchParams.get('text'), text);
  }
});

test('a configured international number addresses a chat with exactly one encoded message', () => {
  const text = 'Pau & Dim Sum\n加椰飽 + 叉烧包';
  for (const number of ['+12025550123', '12025550123']) {
    const { direct, href } = whatsappLink(text, number);
    assert.equal(direct, true);
    assert.equal(href, 'https://wa.me/12025550123?text=' + encodeURIComponent(text));
  }
});
