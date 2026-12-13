const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, readdirSync } = require('node:fs');
const { resolve } = require('node:path');
const { JSDOM } = require('jsdom');

const root = resolve(__dirname, '../..');
const read = file => readFileSync(resolve(root, file), 'utf8');
const codes = ['en','ja','ko','th'];
const packs = Object.fromEntries(codes.map(code => [code, JSON.parse(read('languages/'+code+'.json'))]));
const tick = () => new Promise(resolve => setImmediate(resolve));

test('every public page has one switcher and a translation for its visible Chinese copy', () => {
  const pages = readdirSync(root).filter(f => f.endsWith('.html') && !/^google| \d+\.html$/.test(f));
  for (const name of readdirSync(resolve(root, 'shop'), {recursive:true})) {
    if (name.endsWith('.html') && !/ \d+\.html$/.test(name)) pages.push('shop/'+name);
  }
  assert.ok(pages.length >= 66);
  const missing = new Set();
  for (const file of pages) {
    const {window:w} = new JSDOM(read(file));
    const d = w.document;
    assert.equal(d.querySelectorAll('script[src^="/hcf-languages.js"]').length,1,file);
    assert.equal(d.querySelectorAll('link[href^="/hcf-languages.css"]').length,1,file);
    const texts = d.createTreeWalker(d.body,w.NodeFilter.SHOW_TEXT);
    for (let node; (node=texts.nextNode());) {
      if (node.parentElement.closest('script,style,noscript,template,textarea,code,pre,[translate="no"]')) continue;
      const key = node.data.trim().replace(/\s+/g, ' ');
      if (!/[\u3400-\u9fff]/.test(key)) continue;
      for (const lang of codes) if (!packs[lang][key]) missing.add(file+' '+lang+' '+key.slice(0,65));
    }
    w.close();
  }
  assert.deepEqual([...missing],[]);
});

async function setup(html, stored, fetcher) {
  const {window:w} = new JSDOM(html, {url:'https://www.hsinchucombat.com/booking',runScripts:'outside-only'});
  const d = w.document;
  const calls = [];
  w.fetch = fetcher || (async url => {
    calls.push(url);
    const code = /^\/languages\/(en|ko|ja|th)\.json\?v=\d+$/.exec(url)[1];
    return {ok:true,json:async () => packs[code]};
  });
  w.scrollTo = () => {};
  w.matchMedia = () => ({matches:false});
  w.HTMLElement.prototype.scrollIntoView = () => {};
  if (stored) w.localStorage.setItem('hcf.language', stored);
  w.eval(read('hcf-languages.js'));
  await tick();
  return {w,d,calls,choose:async lang => {
    d.querySelector('#hcf-languages button[lang="'+lang+'"]').click();
    await tick();
  }};
}

test('switching does not lose answers or change form data, option values or LINE drafts', async () => {
  const {w,d,choose,calls} = await setup(read('booking.html'));
  assert.equal(calls.length,0);
  w.eval(read('booking-app.js'));
  d.getElementById('startBtn').click();
  assert.equal(d.querySelector('#pgWrap').style.display !== 'none',true);
  const name = d.querySelector('input[name="稱呼"]');
  name.value = '團體課程';
  const goal = d.querySelector('input[name="想改善"]');
  goal.click();
  const selection = d.createElement('select');
  selection.innerHTML = '<option>教練團隊</option>';
  d.body.append(selection);
  const serialize = () => JSON.stringify([...new w.FormData(d.querySelector('#diagForm'))]);
  const original = serialize();
  const title = d.title;
  const receipt = d.getElementById('doneMsg');
  receipt.textContent = '安排我的第一堂體驗';
  for (const lang of [...codes,'zh-Hant']) {
    await choose(lang);
    assert.equal(d.documentElement.lang,lang);
    assert.equal(w.localStorage.getItem('hcf.language'),lang);
    assert.equal(d.querySelector('#hcf-languages [aria-pressed=true]').lang,lang);
    assert.equal(serialize(),original);
    assert.equal(name.value,'團體課程');
    assert.equal(goal.checked,true);
    assert.equal(selection.value,'教練團隊');
    assert.equal(receipt.textContent,'安排我的第一堂體驗');
    if (lang !== 'zh-Hant') assert.equal(selection.options[0].textContent,packs[lang]['教練團隊']);
  }
  assert.equal(d.title,title);
  assert.equal(calls.length,4);
  w.close();
});

test('remembered language covers dynamic elements and the assistant without rewriting user text',async () => {
  const {w,d,choose} = await setup('<body><h1>團體課程</h1></body>', 'en');
  const h = d.querySelector('h1');
  assert.equal(h.textContent,'Group classes');
  h.textContent = '第 2 步 / 共 4 步';
  const host = d.createElement('div');
  const shadow = host.attachShadow({mode:'open'});
  shadow.innerHTML = '<div class="message user">教練團隊</div><button aria-label="教練團隊">選單</button>';
  d.body.append(host);
  await tick();
  assert.equal(h.textContent,'Step 2 of 4');
  assert.equal(shadow.querySelector('button').getAttribute('aria-label'),'Coaches');
  assert.equal(shadow.querySelector('div').textContent,'教練團隊');
  await choose('zh-Hant');
  assert.equal(h.textContent,'第 2 步 / 共 4 步');
  assert.equal(shadow.querySelector('button').textContent,'選單');
  w.close();
});

test('late responses cannot overwrite the latest choice and failed downloads are retryable',async () => {
  const requests = [];
  const {w,d,choose} = await setup('<body><h1>團體課程</h1></body>', 'invalid', () => new Promise(resolve => requests.push(resolve)));
  await choose('en');
  await choose('ja');
  requests[1]({ok:true,json:async()=>packs.ja});
  requests[0]({ok:true,json:async()=>packs.en});
  await tick();
  await choose('ko');
  requests[2]({ok:false});
  await tick();
  assert.equal(d.documentElement.lang,'ja');
  assert.ok(d.querySelector('[role=status]').textContent);
  await choose('ko');
  requests[3]({ok:true,json:async()=>packs.ko});
  await tick();
  assert.equal(d.documentElement.lang,'ko');
  w.close();
});

test('the server-rendered chapter rail alone must not trigger early translation', async () => {
  const {w,d} = await setup('<body><header class="arena-header"></header><nav class="chapter-rail"><a aria-current="location">進場</a></nav></body>', 'en');
  assert.equal(d.querySelector('#hcf-languages'),null);
  assert.equal(d.querySelector('nav a').textContent,'進場');
  d.documentElement.classList.add('arena-motion');
  await tick();
  assert.equal(d.querySelector('nav a').textContent,'Enter');
  assert.equal(d.querySelectorAll('#hcf-languages button').length,5);
  w.close();
});

test('all translated prices preserve the original amounts and language packs have matching keys', () => {
  for (const code of codes) {
    assert.deepEqual(Object.keys(packs[code]).sort(),Object.keys(packs.en).sort());
    for (const [source,value] of Object.entries(packs[code])) {
      assert.ok(value.trim(),source);
      for (const match of source.matchAll(/\$([\d,]+)/g)) {
        assert.ok(value.replace(/[.,\s]/g,'').includes(match[1].replaceAll(',','')),source+' '+code);
      }
    }
  }
});
