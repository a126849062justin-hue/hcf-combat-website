const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const team = read('team.html');

test('team artwork opens the corresponding profile and uses the same poster on both sides of the page', () => {
  const people = JSON.parse(team.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1])['@graph'][0].mentions;
  for (const [id, name, subject] of [
    ['huang', '黃謙和', '泰拳'], ['kao', '高大可', '纏抱'], ['alex', 'Alex', '重量訓練']
  ]) {
    const person = people.find(p => p['@id'] === 'https://www.hsinchucombat.com/team#card-' + id);
    assert.equal(person.name, name);
    assert.ok(person.knowsAbout.includes(subject));
    const poster = new URL(person.image).pathname.slice(1);
    const link = team.split('href="#card-' + id + '">')[1].split('</a>')[0];
    const card = team.split('id="card-' + id + '"')[1].split('</article>')[0];
    for (const block of [link, card]) {
      assert.ok(block.includes('src="' + poster + '"'));
      assert.match(block, /width="1122" height="1402"/);
    }
    assert.ok(card.includes('data-name="' + name + '"'));
    for (const file of [poster, poster.replace('1122.webp', '640.webp'), card.match(/class="pc-qr" src="([^"]+)"/)[1]]) {
      assert.ok(fs.statSync(path.join(__dirname, '..', file)).size > 0, file);
    }
  }
});

test('Alex has a trial link and translated weight training guidance', () => {
  const bio = team.split('id="card-alex"')[1].split('</article>')[0];
  assert.ok(bio.includes('href="/booking"'));
  assert.doesNotMatch(bio, /現役選手/);
  const strings = [...bio.matchAll(/>([^<>]*[\u4e00-\u9fff][^<>]*)<|alt="([^"]+)"/g)]
    .map(match => (match[1] || match[2]).trim().replace(/\s+/g, ' '));
  assert.ok(strings.includes('重量訓練教練'));
  for (const locale of ['en', 'ja', 'ko', 'th']) {
    const dict = JSON.parse(read('languages/' + locale + '.json'));
    for (const text of ['認識 Alex', 'Alex 教練 重量訓練專長', ...strings]) assert.ok(dict[text], locale + ' ' + text);
  }
});

test('Alex’s personal story keeps the basketball photo separate from the original poster', () => {
  const profile = team.split('id="card-alex"')[1].split('</article>')[0];
  assert.match(profile, /href="#alex-story"/);
  const story = profile.split('id="alex-story"')[1];
  assert.ok(story);
  assert.match(story, /178 公分.*61 公斤.*兩年多.*74 公斤/);
  assert.match(story, /開始學泰拳/);
  assert.match(story, /正式教學經驗/);
  assert.match(story, /width="1044" height="1569"/);
  for (const size of [640, 1044]) {
    const image = 'assets/coaches/alex-basketball-' + size + '.webp';
    assert.ok(story.includes(image + ' ' + size + 'w'));
    assert.ok(fs.statSync(path.join(__dirname, '..', image)).size > 0);
  }
  assert.match(story, /href="\/booking"/);
});
