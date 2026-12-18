const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

test('public invitations use the same Google place with no form data or referrer', () => {
  const place = 'ChIJ4wHyGxk1aDQR8sdh3NtTfwE';
  for (const name of ['index', 'trial-review', 'group-feedback', 'status']) {
    const html = read(name + '.html');
    const links = html.match(/<a [^>]*\/local\/writereview[^>]*>/g) || [];
    assert.equal(links.length, name === 'index' ? 2 : 1, name);
    for (const link of links) {
      assert.equal(link.match(/href="([^"]+)"/)[1],
        'https://search.google.com/local/writereview?placeid=' + place);
      assert.match(link, /rel="noopener noreferrer"/);
    }
    if (name !== 'index') assert.match(html, /Google 評論會公開顯示你的個人檔案名稱/);
  }
});

test('course and trial receipts share one optional invitation across all scores', () => {
  const trial = read('trial-review.html');
  assert.match(trial, /id="result"[\s\S]*?<\/section>\s*<aside class="hcf-public-review" hidden>/);
  assert.match(read('group-feedback.html'), /<section id="done" class="completion" hidden>[^]*?<aside class="hcf-public-review">[^]*?<\/aside>\s*<\/section>/);
  const js = read('trial-review.js');
  assert.match(js, /getElementById\('doneReceipt'\).+result\.id;\s*document\.querySelector\('\.hcf-public-review'\)\.hidden=false;/);
});

test('press materials and article anchors lead to existing resources', () => {
  const html = read('partnership.html');
  assert.ok(read('index.html').includes('href="/partnership#press"'));
  const press = html.match(/<section [^>]*id="press"[^>]*>([^]*?)<\/section>/)[1];
  const local = [...press.matchAll(/href="\/([^"]+)"/g)].map(m => m[1]);
  assert.equal(local.length, 4);
  for (const target of local) {
    const [pathname, anchor] = target.split('#');
    if (pathname.endsWith('.pdf')) {
      const file = fs.readFileSync(path.join(__dirname, '..', pathname));
      assert.equal(file.toString('ascii',0,5), '%PDF-');
    } else {
      const page = read(pathname + '.html');
      if (anchor) assert.ok(page.includes('id="' + anchor + '"'), target);
    }
  }
});

test('coach and press pages identify the same public sources and current location', () => {
  const coach = read('coach-huang.html');
  const person = JSON.parse(coach.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1]);
  assert.equal(person['@type'], 'Person');
  assert.equal(person.sameAs[0], 'https://www.tkba.tw/Fighter/A00080');
  assert.equal(person.subjectOf.url, 'https://www.youtube.com/watch?v=pKzXWJIAmsg');
  for (const html of [coach, read('partnership.html')]) {
    const archive = html.match(/id="media-archive"[^>]*>([^]*?)<\/section>/)[1];
    assert.ok(archive.includes(person.sameAs[0]));
    assert.ok(archive.includes(person.subjectOf.url));
    assert.match(archive, /tw\.sports\.yahoo\.com\/news\//);
    assert.ok(archive.includes('新竹市北區林森路 301 號 2 樓'));
  }
});
