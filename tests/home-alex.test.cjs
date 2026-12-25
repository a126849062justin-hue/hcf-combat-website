const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const home = read('index.html');
const entry = home.match(/<section class="act2" id="actAlex"[^]*?<\/section>/)[0];
const profile = read('coach-alex.html');
const url = 'https://www.hsinchucombat.com/coach-alex';

test('Alex follows both striking coaches and links to a dedicated profile', () => {
  const positions = ['actK', 'act2', 'actAlex', 'venue-tour'].map(id => home.indexOf('id="' + id + '"'));
  assert.ok(positions.every((n,i) => n >= 0 && (!i || n > positions[i-1])), positions.join(' '));
  assert.match(entry, /class="a2-btn" href="\/coach-alex"/);
  assert.deepEqual([...entry.matchAll(/data-cnt="(\d+)"/g)].map(m => m[1]), ['61','74','13']);
  for (const html of [entry,profile]) {
    for (const width of [640,1044]) {
      const asset = 'assets/coaches/alex-basketball-' + width + '.webp';
      assert.ok(html.includes(asset) && fs.existsSync(path.join(__dirname,'..',asset)), asset);
    }
  }
  assert.ok(profile.includes('rel="canonical" href="' + url + '"'));
  assert.match(profile,/href="\/booking"/);
  assert.match(profile,/href="\/team#card-alex"/);
  assert.match(read('team.html'),/id="card-alex"/);
  assert.ok(read('sitemap.xml').includes('<loc>' + url + '</loc>'));
  assert.ok(read('hcf-bgm.js').includes('"/coach-alex"'));
});

test('Alex titles, profile, image descriptions and controls all have four translation packs', () => {
  const text = entry + profile.match(/<main>[^]*?<\/main>/)[0] + profile.match(/<title>.*?<\/title>/)[0];
  for (const lang of ['en','ja','ko','th']) {
    const pack = JSON.parse(read('languages/' + lang + '.json'));
    for(const match of text.matchAll(/>([^<>]*[\u4e00-\u9fff][^<>]*)<|alt="([^"]+)"/g)) {
      const key = (match[1] || match[2]).trim().replace(/\s+/g,' ');
      assert.ok(pack[key], lang+' '+key);
    }
  }
});
