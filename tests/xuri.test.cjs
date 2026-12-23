const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('home and news show the same tea offer before the existing holiday section', () => {
  const news = read('news.html');
  for (const html of [read('index.html'), news]) {
    const section = html.match(/<section id="xuri-tea"[^>]*>([^]*?)<\/section>/)[1];
    assert.ok(html.indexOf(section) < html.indexOf('id="christmas-wishes"'));
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    for (const label of ['練完這回合', '來杯旭日', '在新竹格鬥消費每滿 1,000 元', '送旭日無糖綠茶 1 杯', '以私人課 40 堂為例', '62,000 元', '送 62 杯']) {
      assert.ok(section.includes(label), label);
    }
    assert.ok(section.includes('href="https://hcf-xuri-tea.vercel.app/"'));
    assert.match(section,/href="(?:\/news)?#xuri-cups"/);
    for (const [, file] of section.matchAll(/\/(assets\/hcf-xuri-shark[\w.-]+)/g)) {
      assert.ok(fs.statSync(path.join(__dirname, '..', file)).size > 0);
    }
  }
  assert.ok(news.includes('id="xuri-cups"'));
  const webPage = JSON.parse(news.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1])['@graph'][0];
  assert.ok(news.includes('property="og:image" content="' + webPage.image + '"'));
  for (const lang of ['en', 'ja', 'ko', 'th']) {
    const dict = JSON.parse(read('languages/' + lang + '.json'));
    for (const [, key] of news.split('<section id="xuri-tea"')[1].split('<section class="hcf-wishes')[0].matchAll(/>([^<>]*[\u3400-\u9fff][^<>]*)</g)) {
      assert.ok(dict[key.trim()], lang + ' ' + key);
    }
  }
});

test('green tea calculator awards one cup per complete NT$1,000 and rejects invalid amounts', () => {
  const listeners = {};
  const field = {
    value: '62,000', addEventListener(name, fn) { listeners[name] = fn; },
    setAttribute() {}, select() {}
  };
  const result = {}, error = {};
  const nodes = {'xuri-amount': field, 'xuri-count': result, 'xuri-error': error, 'xuri-cups': {}};
  vm.runInNewContext(read('hcf-xuri.js'), {
    document: {getElementById: id => nodes[id], querySelector: () => ({})},
    window: {addEventListener() {}}
  });
  assert.equal(result.textContent, '62');
  for (const [value, expected] of [['0','0'], ['999','0'], ['1,000','1'], ['1,999','1'], ['２，０００','2'], ['62000','62'], ['62999','62'], ['63000','63']]) {
    field.value = value;
    listeners.input();
    assert.equal(result.textContent, expected, value);
    assert.ok(error.hidden);
  }
  for (const value of ['1,00', '-1000', '1e4', '1000.02', 'abc']) {
    field.value = value;
    listeners.input();
    assert.equal(result.textContent, '–');
    assert.equal(error.hidden, false);
  }
});

test('the counter shortcut goes directly to the shop without any pairing or member code', () => {
  const matches = read('_redirects').split('\n').map(row => row.trim().split(/\s+/)).filter(([url]) => url === '/tea');
  assert.deepEqual(matches, [['/tea', 'https://hcf-admin-free.a126849062justin.workers.dev/?xuri=shop', '302']]);
});
