/* Native links work without JavaScript. Media loads only after a deliberate click. */
(() => {
  'use strict';
  const root = document.getElementById('christmas-wishes');
  if (!root?.classList.contains('wish-tree-feature') || root.dataset.treeReady) return;
  root.dataset.treeReady = 'true';
  const scene = root.querySelector('.wish-tree-scene');
  const world = root.querySelector('.wish-tree-world');
  const photos = [...root.querySelectorAll('[data-tree-photo]')];
  const films = [...root.querySelectorAll('[data-tree-film]')];
  const star = root.querySelector('.wish-tree-star');
  const status = root.querySelector('.wish-tree-status');
  const motion = root.querySelector('[data-tree-motion]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let near = null, scheduled = 0, scrollFrame = 0, pointer = null, celebrationTimer = 0, touchTimer = 0;
  function pose(pitch = innerWidth <= 900 ? 1 : 4, yaw = innerWidth <= 900 ? -1.5 : -6, light = 42) {
    if (paused || reduced.matches) {pitch = 0; yaw = 0;}
    world.style.setProperty('--tree-pitch', `${pitch.toFixed(2)}deg`);
    world.style.setProperty('--tree-yaw', `${yaw.toFixed(2)}deg`);
    scene.style.setProperty('--tree-light-x', `${light.toFixed(1)}%`);
  }
  const setNear = next => {
    if (near === next) return;
    near?.classList.remove('is-near'); near = next; near?.classList.add('is-near');
  };
  scene.addEventListener('pointermove', event => {
    if (innerWidth <= 900 || !fine.matches || event.pointerType !== 'mouse') return;
    pointer = {x:event.clientX,y:event.clientY};
    if (scheduled) return;
    scheduled = requestAnimationFrame(() => {
      scheduled = 0;
      if (!pointer) return;
      const r = scene.getBoundingClientRect();
      const px = Math.max(-1,Math.min(1,(pointer.x-r.left)/r.width*2-1));
      const py = Math.max(-1,Math.min(1,(pointer.y-r.top)/r.height*2-1));
      pose(-py*4,px*7,50+px*18);
      let closest = null, distance = Infinity;
      for (const card of photos) {
        const x = r.left + r.width * parseFloat(card.style.getPropertyValue('--x')) / 100;
        const y = r.top + r.height * parseFloat(card.style.getPropertyValue('--y')) / 100;
        const d = Math.hypot((pointer.x-x), (pointer.y-y)*.75);
        if (d < distance) { closest = card; distance = d; }
      }
      setNear(distance < r.width * .145 ? closest : null);
    });
  }, {passive:true});
  scene.addEventListener('pointerleave', () => {pointer = null;setNear(null);pose();});
  star.addEventListener('click', () => {
    const lit = star.getAttribute('aria-pressed') !== 'true';
    star.setAttribute('aria-pressed', String(lit)); scene.classList.toggle('is-lit', lit);
    clearTimeout(celebrationTimer);
    scene.classList.remove('is-celebrating');
    if (lit && !reduced.matches && !paused) {
      scene.classList.add('is-celebrating');
      celebrationTimer = setTimeout(() => scene.classList.remove('is-celebrating'), 1900);
    }
    status.textContent = lit ? '謝謝你讓這棵樹多了一道光' : '每一個你都是這棵樹上的光';
  });
  scene.addEventListener('pointerdown', event => {
    if (innerWidth > 900 || paused || reduced.matches || event.button !== 0 || !event.isPrimary || event.target.closest('a,button')) return;
    const r = scene.getBoundingClientRect();
    scene.style.setProperty('--touch-x', `${event.clientX-r.left}px`);
    scene.style.setProperty('--touch-y', `${event.clientY-r.top}px`);
    clearTimeout(touchTimer);
    scene.classList.remove('is-touch-lit');
    void scene.offsetWidth;
    scene.classList.add('is-touch-lit');
    touchTimer = setTimeout(() => scene.classList.remove('is-touch-lit'), 1450);
  }, {passive:true});
  let paused = reduced.matches;
  function updateMotion() {
    root.classList.toggle('is-still', paused || reduced.matches);
    motion.setAttribute('aria-pressed', String(paused || reduced.matches));
    motion.textContent = reduced.matches ? '已依裝置設定減少動畫' : paused ? '開啟燈光動畫' : '暫停燈光動畫';
    motion.disabled = reduced.matches;
    pose();
    if (paused || reduced.matches) {scene.classList.remove('is-celebrating', 'is-touch-lit');clearTimeout(touchTimer);}
  }
  motion.addEventListener('click', () => {paused = !paused;updateMotion();});
  reduced.addEventListener('change', updateMotion); updateMotion();
  const observer = new IntersectionObserver(entries => root.classList.toggle('is-visible', entries[0].isIntersecting), {rootMargin:'80px'});
  observer.observe(root);
  const scrollPose = () => {
    if (innerWidth > 900 || paused || reduced.matches || !root.classList.contains('is-visible') || scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      const r = scene.getBoundingClientRect();
      const progress = Math.max(-1,Math.min(1,(innerHeight*.55-r.top-r.height*.5)/innerHeight));
      pose(1+progress*2,-1.5+progress*1.5,45+progress*12);
    });
  };
  window.addEventListener('scroll', scrollPose, {passive:true});
  window.addEventListener('resize', () => {setNear(null);pose();}, {passive:true});
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) root.classList.remove('is-visible');
    else {observer.unobserve(root);observer.observe(root);}
  });
  const dialog = document.createElement('dialog');
  dialog.className = 'wish-tree-viewer';
  dialog.setAttribute('aria-labelledby', 'wish-tree-viewer-title');
  dialog.innerHTML = '<div class="wish-tree-viewer-head"><span>HCF CHRISTMAS MEMORIES</span><button type="button" data-tree-close aria-label="關閉照片與影片">關閉</button></div><div class="wish-tree-viewer-media"></div><div class="wish-tree-viewer-foot"><h3 id="wish-tree-viewer-title"></h3><p class="wish-tree-viewer-note"></p><div class="wish-tree-viewer-nav"><button type="button" data-tree-prev>上一個</button><span aria-live="polite"></span><button type="button" data-tree-next>下一個</button></div></div>';
  document.body.append(dialog);
  const media = dialog.querySelector('.wish-tree-viewer-media');
  const title = dialog.querySelector('h3');
  const note = dialog.querySelector('.wish-tree-viewer-note');
  const count = dialog.querySelector('.wish-tree-viewer-nav span');
  let items = photos, current = 0, trigger = null, oldOverflow = '';
  function clearMedia() {
    const video = media.querySelector('video');
    if (video) {video.pause();video.removeAttribute('src');video.load();}
    media.replaceChildren();
  }
  function render() {
    clearMedia();
    const item = items[current];
    const film = item.hasAttribute('data-tree-film');
    dialog.classList.toggle('is-film', film);
    const element = document.createElement(film ? 'video' : 'img');
    element.src = item.href;
    if (film) {
      element.controls = true; element.muted = true; element.playsInline = true;
      element.preload = 'metadata'; element.poster = item.dataset.poster;
      element.setAttribute('aria-label', item.dataset.caption);
      note.textContent = '點播放看教練寫下祝福';
    } else {element.draggable = false;element.alt = item.dataset.caption;note.textContent = '左右滑動 看更多聖誕回憶';}
    media.append(element); title.textContent = item.dataset.caption; count.textContent = `${current+1} / ${items.length}`;
  }
  function open(item) {
    items = item.hasAttribute('data-tree-film') ? films : photos;
    current = items.indexOf(item); trigger = item;
    render(); oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; dialog.showModal();
    dialog.querySelector('[data-tree-close]').focus({preventScroll:true});
  }
  root.addEventListener('click', event => {
    const item = event.target.closest('[data-tree-photo],[data-tree-film]');
    if (!item || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.showModal) return;
    event.preventDefault();setNear(null);open(item);
  });
  dialog.querySelector('[data-tree-close]').addEventListener('click', () => dialog.close());
  const advance = step => {current = (current + step + items.length) % items.length;render();};
  dialog.querySelector('[data-tree-prev]').addEventListener('click', () => advance(-1));
  dialog.querySelector('[data-tree-next]').addEventListener('click', () => advance(1));
  let swipe = null;
  const activePointers = new Set();
  media.addEventListener('pointerdown', event => {
    if (dialog.classList.contains('is-film') || event.button !== 0) return;
    activePointers.add(event.pointerId);
    if (activePointers.size !== 1 || !event.isPrimary) {swipe = null;return;}
    swipe = {x:event.clientX,y:event.clientY,id:event.pointerId};
    media.setPointerCapture(event.pointerId);
  });
  media.addEventListener('pointerup', event => {
    const start = swipe; swipe = null; activePointers.delete(event.pointerId);
    if (!start || activePointers.size || start.id !== event.pointerId) return;
    const dx = event.clientX-start.x, dy = event.clientY-start.y;
    if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.6) advance(dx<0 ? 1 : -1);
  });
  media.addEventListener('pointercancel', event => {activePointers.delete(event.pointerId);swipe = null;});
  dialog.addEventListener('keydown', event => {
    if (event.target.tagName === 'VIDEO') return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {event.preventDefault();advance(event.key === 'ArrowRight' ? 1 : -1);}
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {swipe = null;activePointers.clear();clearMedia();document.body.style.overflow = oldOverflow;trigger?.focus({preventScroll:true});});
  window.addEventListener('pageshow', () => observer.observe(root));
  window.addEventListener('pagehide', () => {if (dialog.open) dialog.close();clearMedia();cancelAnimationFrame(scheduled);cancelAnimationFrame(scrollFrame);clearTimeout(celebrationTimer);clearTimeout(touchTimer);scene.classList.remove('is-touch-lit');observer.disconnect();});
})();
