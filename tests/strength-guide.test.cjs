const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const ld = html => JSON.parse(html.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1]);
const guide = 'hsinchu-muay-thai-strength';
const frequency = 'how-often-train-muay-thai';
const site = 'https://www.hsinchucombat.com/';

test('the knowledge index lists each article once in visible order', () => {
  const page = read('knowledge.html');
  const list = ld(page).mainEntity;
  const cards = [...page.matchAll(/<a class="kart" href="([^"]+)\.html">.*?<b>(.*?)<\/b>/g)];
  assert.equal(cards.length, list.numberOfItems);
  assert.equal(new Set(cards.map(m => m[1])).size, cards.length);
  assert.deepEqual(list.itemListElement.map(e => [e.position, e.url, e.name]),
    cards.map((m, i) => [i + 1, site + m[1], m[2]]));
});

test('both planning guides have consistent article and discovery metadata', () => {
  const map = read('sitemap.xml');
  for (const slug of [guide, frequency]) {
    const html = read(slug + '.html');
    const graph = ld(html)['@graph'];
    const post = graph.find(e => e['@type'] === 'BlogPosting');
    const last = graph.find(e => e['@type'] === 'BreadcrumbList').itemListElement.at(-1);
    assert.equal(post.url, site + slug);
    assert.equal(last.item, post.url);
    assert.equal(last.name, post.headline);
    assert.ok(html.includes('rel="canonical" href="' + post.url + '"'));
    for (const [key, value] of Object.entries({url:post.url, title:post.headline, description:post.description, image:post.image})) {
      assert.ok(html.includes('property="og:' + key + '" content="' + value + '"'), key);
    }
    assert.equal(post.datePublished, slug === frequency ? '2026-10-06' : '2026-12-28');
    assert.ok(html.includes('datetime="' + post.dateModified + '"'));
    assert.ok(map.includes('<loc>' + post.url + '</loc><lastmod>' + post.dateModified + '</lastmod>'));
    assert.ok(html.includes('href="/' + (slug === guide ? frequency : guide) + '"'));
    for (const lang of ['en','ja','ko','th']) {
      const dict = JSON.parse(read('languages/' + lang + '.json'));
      assert.ok(dict[post.headline], slug + ' ' + lang);
      assert.ok(dict[post.description], slug + ' ' + lang);
    }
  }
});

test('students can find both schedules and reach the booking form from the strength guide', () => {
  for (const from of ['index', 'strength', 'coach-alex']) {
    assert.ok(read(from + '.html').includes('href="/' + guide + '"'));
  }
  const html = read(guide + '.html');
  for (const [,dest,id] of html.matchAll(/href="\/?([\w-]*)#([\w-]+)"/g)) {
    assert.ok((dest ? read(dest + '.html') : html).includes('id="' + id + '"'), id);
  }
  for (const dest of ['schedule','booking','hsinchu-muay-thai-solo','coach-alex','strength','booking#private=unsure']) {
    assert.ok(html.includes('href="/' + dest + '"'));
  }
  const alt = html.match(/<figure class="article-photo"><img [^>]*alt="([^"]+)"/)[1];
  for (const key of ['og:image:alt','twitter:image:alt']) assert.ok(html.includes(key + '" content="' + alt + '"'));
  assert.ok(!html.includes('href="/' + guide + '"'));
  for (const [,image] of html.matchAll(/(assets\/venue-[^ "]+\.webp)/g)) assert.ok(fs.statSync(path.join(__dirname, '..', image)).size > 0);
});
