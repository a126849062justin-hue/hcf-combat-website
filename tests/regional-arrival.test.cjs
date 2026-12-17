const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const site = 'https://www.hsinchucombat.com/';
const routes = [
  '/hsinchu-muay-thai#hsinchu-city', '/hsinchu-muay-thai#hsinchu-county',
  '/miaoli-hsinchu-muay-thai#miaoli-city', '/miaoli-hsinchu-muay-thai#miaoli-county'
];

test('canonical pages link directly to the four local transport sections without JS', () => {
  const urls = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  assert.equal(urls.length, new Set(urls).size);
  for (const slug of ['booking','group-classes','private-training','schedule','fighters']) {
    assert.ok(urls.includes(site + slug));
  }
  for (const url of urls) {
    assert.ok(url.startsWith(site));
    const slug = url.slice(site.length);
    const file = !slug || slug.endsWith('/') ? slug+'index.html' : slug.endsWith('.html') ? slug : slug+'.html';
    const html = read(file);
    assert.ok(html.includes('rel="canonical" href="'+url+'"'), file);
    assert.doesNotMatch(html, /<meta[^>]+noindex/i, file);
    assert.equal(html.match(/class="hcf-arrival"/g)?.length, 1, file);
    assert.equal(html.match(/id="hcf-arrival-style"/g)?.length, 1, file);
    const nav = html.match(/<aside class="hcf-arrival"[^]*?<\/aside>/)[0];
    for (const route of routes) assert.ok(nav.includes('href="'+route+'"'), file+route);
    assert.ok(nav.includes('香山區') && nav.includes('新竹市北區林森路 301 號 2 樓'), file);
    if (slug === 'private-training') assert.ok(nav.includes('href="/booking#private=unsure"'));
    for (const script of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)) {
      assert.doesNotThrow(() => JSON.parse(script[1]), file);
    }
  }
  for (const route of routes) {
    const [slug,id] = route.slice(1).split('#');
    assert.ok(read(slug+'.html').includes('id="'+id+'"'));
  }
});

test('area links use local offices as starting points and the one gym as destination', () => {
  const origins = new Set();
  for (const [file,count] of [['hsinchu-muay-thai.html',16],['miaoli-hsinchu-muay-thai.html',18]]) {
    const html = read(file);
    assert.equal(html.match(/id="travel"/g)?.length, 1);
    const links = [...html.matchAll(/<div class="arrival-routes">([^]*?)<\/div>/g)].map(m=>m[1]).join('');
    const entries = [...links.matchAll(/href="([^"]+)"[^>]*>([^<]+)<\/a>/g)];
    assert.equal(entries.length, count);
    for (const [,href,name] of entries) {
      const route = new URL(href.replaceAll('&amp;','&'));
      const origin = route.searchParams.get('origin');
      assert.equal(route.origin+route.pathname, 'https://www.google.com/maps/dir/');
      assert.equal(route.searchParams.get('destination'), '新竹市北區林森路301號');
      assert.ok(origin.endsWith(name+'公所'));
      origins.add(origin);
    }
  }
  assert.equal(origins.size,34);
  assert.ok(origins.has('新竹市香山區公所'));
  for (const [prefix,count] of [['新竹市',3],['新竹縣',13],['苗栗縣',18]]) {
    assert.equal([...origins].filter(o=>o.startsWith(prefix)).length,count);
  }
});

test('mobile tree rows have space for individual photo targets and the leading card', () => {
  const rows = new Map();
  for (const [,y] of read('index.html').matchAll(/<a class="wish-tree-photo"[^>]*?--my:([\d.]+)%/g)) {
    rows.set(y, (rows.get(y)||0)+1);
  }
  assert.ok(rows.size >= 9);
  assert.equal(rows.values().next().value, 1);
  assert.ok(Math.max(...rows.values()) <= 3);
});
