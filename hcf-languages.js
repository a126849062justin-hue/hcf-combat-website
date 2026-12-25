// Translation is local to this page. Only a language code is stored or requested.
(() => {
  'use strict';
  const root = document.documentElement;
  const storageKey = 'hcf.language';
  const choices = [
    ['zh-Hant', '中文', '切換語言', '載入失敗 請再按一次'],
    ['en', 'English', 'Language', 'Please tap again to retry'],
    ['ja', '日本語', '言語を選択', 'もう一度押してください'],
    ['ko', '한국어', '언어 선택', '다시 눌러 주세요'],
    ['th', 'ไทย', 'เลือกภาษา', 'กรุณากดเพื่อลองอีกครั้ง']
  ];
  const sourceLang = choices[0][0];
  const attributes = ['alt', 'title', 'placeholder', 'aria-label', 'aria-description', 'aria-valuetext'];
  const ignore = 'script,style,noscript,template,code,pre,[translate="no"],[contenteditable]:not([contenteditable="false"]),#doneMsg,.message.user';
  const originals = new WeakMap();
  const packs = new Map();
  const bar = document.createElement('div');
  const status = document.createElement('span');
  let active = sourceLang, request = 0, dictionary = null;
  const hasChinese = /[\u3400-\u9fff]/;
  const normalize = text => text.trim().replace(/\s+/g, ' ');

  function preference() {
    try {
      const value = localStorage.getItem(storageKey);
      if (choices.some(([lang]) => lang === value)) return value;
    } catch { /* Private browsing can disable storage. */ }
    return sourceLang;
  }

  // Dynamic counts are formatted from UI templates, never from a visitor's answers.
  function lookup(key) {
    if (!hasChinese.test(key)) return key;
    if (Object.hasOwn(dictionary, key)) return dictionary[key];
    const parts = key.match(/^第\s*(\d+)\s*步\s*\/\s*共\s*(\d+)\s*步$/);
    if (parts) return dictionary['@step'].replace('{n}', parts[1]).replace('{total}', parts[2]);
    const slot = key.match(/^(今天|週[一二三四五六日])(\s+\d+:\d+.*)$/);
    if (slot) return lookup(slot[1]) + slot[2];
    const clock = key.match(/^(\d+)天 (\d+:\d+:\d+)$/);
    if (clock) return dictionary['@day'].replace('{n}', clock[1]) + ' ' + clock[2];
    const light = key.match(/^第 (\d+) 盞聖誕燈 點擊換色$/);
    if (light) return dictionary['@light'].replace('{n}', light[1]);
    const lit = key.match(/^(.*) 已點亮 (\d+) 個$/);
    if (lit) return lookup(lit[1]) + ' ' + dictionary['@lit'].replace('{n}', lit[2]);
    const gloves = key.match(/^已點亮 (\d+) 個拳套 還有 (\d+) 個$/);
    if (gloves) return dictionary['@gloves'].replace('{n}', gloves[1]).replace('{left}', gloves[2]);
    const photo = key.match(/^第 (\d+) 張 (.+)$/);
    if (photo) return dictionary['@image'].replace('{n}', photo[1]) + ' ' + lookup(photo[2]);
    const count = key.match(/^已選\s*(\d+)\s*項$/);
    if (count) return dictionary['@count'].replace('{n}', count[1]);
    const score = key.match(/^(\d+)\s*\/\s*5 顆星$/);
    if (score) return score[1] + ' / 5 ★';
    const receipt = key.match(/^APP 收件編號 (.+)$/);
    if (receipt) return dictionary['@receipt'] + ' ' + receipt[1];
    const edit = key.match(/^修改[：\s]*(.+)$/);
    if (edit) return dictionary['修改'] + ' ' + lookup(edit[1]);
    // Combined labels and calls to action are built from separate strings in the forms.
    const pieces = key.split(/(\s*[｜·│→↗←]\s*|\s+\/\s+)/);
    if (pieces.length > 1) return pieces.map((s, i) => i % 2 ? s : lookup(s)).join('');
    if (key.includes('、')) {
      const labels = key.split('、').map(lookup);
      if (labels.every(s => !hasChinese.test(s) || active === 'ja')) return labels.join(active === 'ja' ? '、' : ', ');
    }
    return key;
  }

  function update(node, field, current) {
    if (current == null) return;
    let record = originals.get(node);
    const old = record?.[field];
    // If a component has changed the label, it becomes the new source.
    const source = old && old.shown === current ? old.source : current;
    if (!hasChinese.test(source)) {
      if (old) delete record[field];
      return;
    }
    const key = normalize(source);
    const translated = dictionary ? lookup(key) : key;
    let shown = source;
    if (translated !== key) {
      shown = source.replace(source.trim(), () => translated);
      if (!field && (active === 'en' || active === 'ko')) {
        const inline = el => el?.matches?.('b,strong,i,em,a,span,small,mark,u');
        if (inline(node.previousSibling) && /^[\p{L}\d]/u.test(shown)) shown = ' ' + shown;
        if ((inline(node.nextSibling) && /[\p{L}\d]$/u.test(shown)) ||
            (node.nextSibling?.nodeName === 'BR' && !/\s$/.test(shown))) shown += ' ';
      }
    }
    if (!record) originals.set(node, record = Object.create(null));
    record[field] = {source, shown};
    if (current === shown) return;
    if (field) node.setAttribute(field, shown);
    else node.nodeValue = shown;
  }

  const options = {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes};
  const observer = new MutationObserver(changes => {
    if (!dictionary) return;
    for (const change of changes) {
      const element = change.target.nodeType === 3 ? change.target.parentElement : change.target;
      if (!element?.isConnected || element.closest?.(ignore)) continue;
      if (change.type === 'attributes') {
        update(element, change.attributeName, element.getAttribute(change.attributeName));
      } else if (change.type === 'characterData') {
        visit(change.target);
      } else {
        for (const added of change.addedNodes) if (added.isConnected) visit(added);
      }
    }
  });

  function visit(node) {
    if (node.nodeType === 3) {
      // The native value of an option without a value attribute is its text.
      const option = node.parentElement;
      if (option?.tagName === 'OPTION' && !option.hasAttribute('value') && hasChinese.test(node.data)) {
        option.setAttribute('value', option.value);
      }
      update(node, '', node.data);
      return;
    }
    if (node.nodeType === 1) {
      if (node.matches(ignore)) return;
      for (const key of attributes) if (node.hasAttribute(key)) update(node, key, node.getAttribute(key));
      if (node.matches('input,textarea')) return;
      if (node.shadowRoot) {
        visit(node.shadowRoot);
        if (dictionary) observer.observe(node.shadowRoot, options);
      }
    }
    for (const child of node.childNodes) visit(child);
  }

  async function load(lang) {
    if (lang === sourceLang) return null;
    if (!packs.has(lang)) {
      const promise = fetch('/languages/' + lang + '.json?v=20261225-alex-home', {credentials: 'omit'})
        .then(response => {
          if (!response.ok) throw new Error('Language unavailable');
          return response.json();
        }).then(pack => {
          if (!pack?.['@step'] || !pack['@count']) throw new Error('Invalid translation file');
          return pack;
        }).catch(error => { packs.delete(lang); throw error; });
      packs.set(lang, promise);
    }
    return packs.get(lang);
  }

  async function select(lang, remember = false) {
    const choice = choices.find(row => row[0] === lang);
    if (!choice) return;
    const sequence = ++request;
    status.textContent = '';
    bar.setAttribute('aria-busy', 'true');
    try {
      const next = await load(lang);
      if (sequence !== request) return;
      if (active !== lang) {
        observer.disconnect();
        dictionary = next;
        active = lang;
        root.lang = lang;
        root.toggleAttribute('data-hcf-translated', !!dictionary);
        visit(document.body);
        const title = document.querySelector('title');
        if (title) visit(title);
        if (dictionary) {
          observer.observe(document.body, options);
          if (title) observer.observe(title, options);
        }
      }
      if (remember) {
        try { localStorage.setItem(storageKey, lang); } catch { /* Still works on this page. */ }
      }
      bar.setAttribute('aria-label', choice[2]);
      for (const button of bar.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button.lang === lang));
      }
    } catch {
      if (sequence === request) {
        status.lang = lang;
        status.textContent = choice[3];
      }
    } finally {
      if (sequence === request) bar.setAttribute('aria-busy', 'false');
    }
  }

  function mount() {
    if (document.getElementById('hcf-languages')) return;
    bar.id = 'hcf-languages';
    bar.translate = false;
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', choices[0][2]);
    bar.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/></svg>';
    for (const [lang, label] of choices) {
      const button = document.createElement('button');
      button.type = 'button';
      button.lang = lang;
      button.textContent = label;
      button.setAttribute('aria-pressed', String(lang === active));
      button.addEventListener('click', () => select(lang, true));
      bar.append(button);
    }
    status.setAttribute('role', 'status');
    bar.append(status);
    document.body.prepend(bar);
    if (document.querySelector('body > main.stage')) document.body.classList.add('hcf-language-card');

    // Move fixed elements with the strip until the original header reaches the top.
    const nav = document.querySelector('header#nav');
    if (nav && getComputedStyle(nav).position === 'fixed') nav.classList.add('hcf-language-nav');
    let last;
    function position() {
      const y = Math.max(0, 44 - Math.max(0, window.scrollY));
      if (last === y) return;
      root.style.setProperty('--hcf-language-offset', y + 'px');
      last = y;
    }
    position();
    window.addEventListener('scroll', position, {passive: true});
    window.addEventListener('storage', event => {
      if (event.key === storageKey || event.key === null) select(preference());
    });
    window.addEventListener('pageshow', event => {
      if (event.persisted) { position(); select(preference()); }
    });
    select(preference());
  }

  function start() {
    if (!document.querySelector('.arena-header')) return mount();
    // Let React claim the server-rendered nodes before changing the fighters page.
    // The rail already has aria-current in the HTML, so it is not a hydration signal.
    // The motion class is set by the arena's client effect. Allow a load fallback
    // for visitors who have reduced motion enabled or a blocked renderer.
    const ready = new MutationObserver(() => {
      if (root.classList.contains('arena-motion')) finish();
    });
    let timer;
    function finish() {
      ready.disconnect();
      clearTimeout(timer);
      window.removeEventListener('load', fallback);
      mount();
    }
    function fallback() { timer = setTimeout(finish, 1000); }
    if (root.classList.contains('arena-motion')) return finish();
    ready.observe(root, {attributes:true, attributeFilter:['class']});
    if (document.readyState === 'complete') fallback();
    else window.addEventListener('load', fallback, {once:true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once: true});
  else start();
})();
