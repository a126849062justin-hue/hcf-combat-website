const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const jsonLD = html => JSON.parse(html.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1]);
const guide = 'hsinchu-muay-thai-solo';
const comparison = 'group-vs-private-training';
const base = 'https://www.hsinchucombat.com/';

test('solo and comparison articles agree with their cards, structured data, and sitemap', () => {
  const hub = read('knowledge.html');
  const list = jsonLD(hub).mainEntity;
  const cards = [...hub.matchAll(/<a class="kart" href="([^"]+)">/g)].map(m => m[1]);
  assert.equal(list.numberOfItems, cards.length);
  assert.equal(list.itemListElement.length, cards.length);
  const sitemap = read('sitemap.xml');
  for (const slug of [guide, comparison]) {
    const html = read(slug + '.html');
    const schema = jsonLD(html)['@graph'].find(node => node['@type'] === 'BlogPosting');
    const item = list.itemListElement.find(node => node.url === base + slug);
    assert.equal(cards[item.position - 1], slug + '.html');
    assert.equal(item.name, schema.headline);
    assert.ok(html.includes('<title>' + schema.headline));
    assert.ok(html.includes('rel="canonical" href="' + item.url + '"'));
    assert.equal(schema.url, item.url);
    for (const [key, value] of Object.entries({url: item.url, title: item.name, image: schema.image, description: schema.description})) {
      assert.ok(html.includes('property="og:' + key + '" content="' + value + '"'), slug + ' ' + key);
    }
    assert.ok(fs.existsSync(path.join(__dirname, '..', new URL(schema.image).pathname)));
    assert.ok(html.includes('datetime="' + schema.dateModified + '"'));
    assert.ok(schema.datePublished <= schema.dateModified);
    assert.equal(sitemap.split('<loc>' + item.url + '</loc>').length, 2);
    assert.ok(sitemap.split('<loc>' + item.url + '</loc>')[1].split('</url>')[0].includes('<lastmod>' + schema.dateModified + '</lastmod>'));
    for (const locale of ['en', 'ja', 'ko', 'th']) {
      assert.ok(JSON.parse(read('languages/' + locale + '.json'))[schema.headline]);
    }
  }
});

test('readers can move from the solo guide to the matching class or a private trial', () => {
  const article = read(guide + '.html');
  for (const source of ['index', 'group-classes', comparison]) {
    assert.ok(read(source + '.html').includes('href="/' + guide + '"'), source);
  }
  for (const href of ['/booking', '/schedule', '/' + comparison + '#first-session']) {
    assert.ok(article.includes('href="' + href + '"'), href);
  }
  for (const [, slug, anchor] of article.matchAll(/href="\/([\w-]+)#([\w-]+)"/g)) {
    assert.ok(read(slug + '.html').includes('id="' + anchor + '"'), slug + '#' + anchor);
  }
  const choices = read(comparison + '.html').match(/id="first-session"([^]*?)<\/section>/)[1];
  for (const size of ['one', 'two']) assert.ok(choices.includes('href="/booking#private=' + size + '"'));
});
