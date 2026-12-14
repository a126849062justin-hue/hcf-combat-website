const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const {JSDOM} = require('jsdom');
const site = 'https://www.hsinchucombat.com/';
const guide = 'miaoli-hsinchu-muay-thai';
const read = name => readFileSync(resolve(__dirname, '../..', name), 'utf8');
const page = name => new JSDOM(read(name + '.html'), {url:site + name}).window.document;
const schema = d => [...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(script => {
  const obj = JSON.parse(script.textContent);
  return obj['@graph'] || [obj];
});

test('local guide is crawlable from the course pages and knowledge list', () => {
  const sitemap = new JSDOM(read('sitemap.xml'), {contentType:'application/xml'}).window.document;
  const urls = [...sitemap.querySelectorAll('loc')].map(el => el.textContent);
  for (const name of [guide, 'index', 'hsinchu-muay-thai','private-training','group-classes','schedule','knowledge']) {
    const doc = page(name);
    const canonical = site + (name === 'index' ? '' : name);
    assert.equal(doc.querySelector('link[rel=canonical]').href, canonical);
    assert.equal(urls.filter(u => u === canonical).length, 1);
    assert.equal(doc.querySelector('meta[property="og:url"]').content, canonical);
    const data = schema(doc);
    if (name !== guide) assert.ok(doc.querySelector('a[href="'+guide+'.html"]'),name);
    if (name === 'knowledge') {
      const list = data.find(item => item['@type'] === 'CollectionPage').mainEntity;
      const cards = [...doc.querySelectorAll('a.kart')];
      assert.equal(list.numberOfItems,cards.length);
      assert.deepEqual(list.itemListElement.map(x => [x.position, x.url]),
        cards.map((a,i) => [i+1,a.href.replace(/\.html$/, '')]));
    }
    if (name === 'index') {
      const days = data.find(x => x['@type']==='SportsActivityLocation').openingHoursSpecification.flatMap(x=>x.dayOfWeek);
      assert.ok(!days.includes('Sunday'));
      assert.match(doc.querySelector('.loc-info').textContent,/週日公休/);
    }
    doc.defaultView.close();
  }
});

test('static article, navigation and private trial links match published content', () => {
  const doc = page(guide);
  const post = schema(doc).find(x => x['@type'] === 'BlogPosting');
  assert.equal(post.url,site+guide);
  assert.equal(post.description,doc.querySelector('meta[name=description]').content);
  assert.equal(post.image,doc.querySelector('article img').src);
  assert.match(post.about.address.addressLocality,/新竹市/);
  assert.equal(doc.querySelectorAll('h1').length,1);
  for (const a of doc.querySelectorAll('article a[href^="#"]')) assert.ok(doc.getElementById(a.hash.slice(1)));
  for (const suffix of ['', '#private=one', '#private=two', '#private=unsure']) {
    assert.ok(doc.querySelector('article a[data-intent][href="booking.html'+suffix+'"]'));
  }
  doc.defaultView.close();
});

test('commute calculator works with and without JS and rejects invalid times', () => {
  const {window:w} = new JSDOM(read(guide+'.html'), {runScripts:'outside-only'});
  const d = w.document;
  const input = d.querySelector('#travel');
  const values = () => [...d.querySelectorAll('[data-start]')].map(el=>el.textContent);
  const set = v => {input.value = v; input.dispatchEvent(new w.Event('input'));};
  assert.deepEqual(values(), ['18:00','10:00']);
  assert.ok(input.closest('[hidden]'));
  w.eval(read('hcf-commute.js'));
  assert.equal(input.closest('[hidden]'), null);
  set('55');
  assert.deepEqual(values(), ['17:50','09:50']);
  for(const n of ['0', '1.25', '', '-5','361']) {
    set(n);
    assert.equal(input.getAttribute('aria-invalid'),'true');
    assert.deepEqual(values(),['–','–']);
  }
  set('90');
  assert.ok(d.querySelector('#range-note').hidden);
  assert.deepEqual(values(),['17:15','09:15']);
  w.close();
});
