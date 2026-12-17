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
  // Match each garland to the free space between two rows of cards.
  const compact = matchMedia('(max-width:900px)');
  const colors = ['gold','red','gold','green'];
  let wires = [];
  function hangLights() {
    wires = [];
    world.querySelectorAll('.wish-strand').forEach(wire => wire.remove());
    const key = compact.matches ? '--my' : '--y';
    const rows = [...new Set(photos.map(card => parseFloat(card.style.getPropertyValue(key))))].sort((a,b)=>a-b);
    const lights = document.createDocumentFragment();
    for (let i = 1; i < rows.length; i++) {
      const strand = document.createElement('button');
      strand.type = 'button';
      strand.className = 'wish-strand';
      strand.setAttribute('aria-label','點擊切換這串聖誕燈的顏色');
      strand.style.top = (rows[i-1]+rows[i])/2 + '%';
      const startWidth = compact.matches ? 58 : 36;
      strand.style.width = (startWidth + (i-1)*(92-startWidth)/Math.max(1,rows.length-2)) + '%';
      strand.innerHTML = '<svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 0Q50 20 100 0" vector-effect="non-scaling-stroke"/></svg>';
      const count = 4 + (compact.matches ? i : 2*i);
      const lamps = [];
      function paint(offset) {
        lamps.forEach((lamp,j) => { lamp.dataset.hcfxColor = colors[(j+i+offset)%colors.length]; });
      }
      for (let j=0; j<count; j++) {
        const t = j/(count-1);
        const lamp = document.createElement('span');
        lamp.className = 'wish-tree-lamp';
        lamp.style.left = t*100 + '%';
        lamp.style.top = 4*t*(1-t)*100 + '%';
        lamp.style.setProperty('--delay', -(i*0.34+j*0.23) + 's');
        lamps.push(lamp);
        strand.append(lamp);
      }
      let offset = 0;
      paint(offset);
      strand.addEventListener('click',()=>paint(++offset));
      lights.append(strand);
      wires.push(strand);
    }
    world.insertBefore(lights,star);
  }
  hangLights();
  compact.addEventListener('change',hangLights);
  let near = null, scheduled = 0, scrollFrame = 0, pointer = null, celebrationTimer = 0, touchTimer = 0;
  function pose(pitch = innerWidth <= 900 ? 1 : 2, yaw = innerWidth <= 900 ? -1.5 : -2, light = 42) {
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
    if (compact.matches || !fine.matches || event.pointerType !== 'mouse') return;
    if (!event.movementX && !event.movementY && pointer) return;
    if (event.target.closest('.wish-strand,.wish-tree-star')) {pointer = null;setNear(null);return;}
    pointer = {x:event.clientX,y:event.clientY};
    if (scheduled) return;
    scheduled = requestAnimationFrame(() => {
      scheduled = 0;
      if (!pointer) return;
      const r = scene.getBoundingClientRect();
      const px = Math.max(-1,Math.min(1,(pointer.x-r.left)/r.width*2-1));
      const py = Math.max(-1,Math.min(1,(pointer.y-r.top)/r.height*2-1));
      // The cards move with the branches. Use their projected positions.
      let closest = null, distance = Infinity;
      for (const card of photos) {
        const box = card.getBoundingClientRect();
        const d = Math.hypot(pointer.x-box.left-box.width/2, (pointer.y-box.top-box.height/2)*.75);
        if (d < distance) { closest = card; distance = d; }
      }
      pose(-py*1.5,px*2.5,50+px*18);
      setNear(distance < r.width * .105 ? closest : null);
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
    if (!compact.matches && !paused && !reduced.matches && pine && spinStart === null) {
      spinStart = performance.now();
      scrollPose();
    }
    status.textContent = lit ? '謝謝你讓這棵樹多了一道光' : '每一個你都是這棵樹上的光';
  });
  scene.addEventListener('pointerdown', event => {
    if (paused || reduced.matches || event.button !== 0 || !event.isPrimary || event.target.closest('a,button')) return;
    const r = scene.getBoundingClientRect();
    scene.style.setProperty('--touch-x', `${event.clientX-r.left}px`);
    scene.style.setProperty('--touch-y', `${event.clientY-r.top}px`);
    clearTimeout(touchTimer);
    scene.classList.remove('is-touch-lit');
    void scene.offsetWidth;
    scene.classList.add('is-touch-lit');
    touchTimer = setTimeout(() => scene.classList.remove('is-touch-lit'), 1450);
  }, {passive:true});
  let paused = false;
  function updateMotion() {
    root.classList.toggle('is-still', paused || reduced.matches);
    motion.setAttribute('aria-pressed', String(paused || reduced.matches));
    motion.textContent = reduced.matches ? '已依裝置設定減少動畫' : paused ? '開啟聖誕樹動畫' : '暫停聖誕樹動畫';
    motion.disabled = reduced.matches;
    pose();
    if (paused || reduced.matches) clearScroll();
    scrollPose();
    if (paused || reduced.matches) {scene.classList.remove('is-celebrating', 'is-touch-lit');clearTimeout(touchTimer);}
  }
  motion.addEventListener('click', () => {paused = !paused;updateMotion();});
  reduced.addEventListener('change', updateMotion);
  const observer = new IntersectionObserver(entries => root.classList.toggle('is-visible', entries[0].isIntersecting), {rootMargin:'80px'});
  observer.observe(root);
  // Measure the untransformed stage once per frame. Each row responds to
  // its distance from the reading line, even when scrolling backwards.
  const clamp = value => Math.min(1,Math.max(0,value));
  const smooth = value => value * value * (3 - 2 * value);
  const cards = photos.map(card => ({
    card,
    y:parseFloat(card.style.getPropertyValue('--my'))/100,
    side:parseFloat(card.style.getPropertyValue('--mx'))/50-1,
    row:parseFloat(card.style.getPropertyValue('--y'))/100,
    x:parseFloat(card.style.getPropertyValue('--x'))/50-1
  }));
  for (const {card,side} of cards) card.style.setProperty('--side',side);
  const aura = scene.querySelector('.wish-tree-aura');
  const motes = scene.querySelector('.wish-tree-sparkles');
  let inView = false, pine = null, loading = false, spinStart = null;
  // Desktop only. Keep the inline SVG if Canvas is unavailable or loading fails.
  async function loadPine() {
    if (compact.matches || pine || loading || !inView) return;
    loading = true;
    try {
      const module = await import('./hcf-tree-orbit.js?v=20261217-orbit');
      if (!compact.matches && inView) {
        pine = module.createPine(world);
        scrollPose();
      }
    } catch (_) { /* The original illustration stays interactive. */ }
    finally { loading = false; }
  }
  function releasePine() {
    pine?.remove();
    pine = null;
    scene.classList.remove('has-pine');
  }
  function desktopPose(progress, width, height, still) {
    let turn = still ? 0 : clamp((progress-.04)/.92);
    if (spinStart !== null) {
      const elapsed = clamp((performance.now()-spinStart)/3700);
      if (elapsed < 1) {
        turn += smooth(elapsed);
        scrollPose();
      } else spinStart = null;
    }
    if (pine) {
      pine.draw(turn,width,height);
      scene.classList.add('has-pine');
    }
    const phase = turn * Math.PI * 2;
    world.style.setProperty('--orbit-yaw',(pine ? 0 : 16*Math.sin(phase)).toFixed(2)+'deg');
    star.style.setProperty('--twist',(phase*180/Math.PI).toFixed(2)+'deg');
    return phase;
  }
  function clearScroll() {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    spinStart = null;
    star.style.removeProperty('--twist');
    world.style.removeProperty('--orbit-yaw');
    document.body.classList.remove('wish-tree-in-view');
    scene.classList.remove('is-travelling','is-finale');
    for (const {card} of cards) {
      for (const key of ['--focus','--drift','--face']) card.style.removeProperty(key);
    }
    for (const wire of wires) {
      wire.classList.remove('is-passing','is-reached');
      wire.style.removeProperty('--spark-x');
      wire.style.removeProperty('--spark-y');
    }
    aura.style.removeProperty('transform');
    motes.style.removeProperty('transform');
    star.style.removeProperty('--rise');
  }
  function drawScroll() {
    scrollFrame = 0;
    if (!inView || document.hidden || dialog.open) return;
    const rect = scene.getBoundingClientRect();
    const height = window.visualViewport?.height || innerHeight;
    const line = height * .50;
    const local = line - rect.top;
    const inside = local >= 0 && local <= rect.height;
    const mobile = compact.matches;
    const span = world.offsetHeight;
    const y = local - world.offsetTop;
    const reach = Math.min(rect.width * (mobile ? .52 : .31), height * .5);
    const progress = clamp(y / span);
    const still = paused || reduced.matches;
    const phase = mobile ? 0 : desktopPose(progress,rect.width,span,still);
    document.body.classList.toggle('wish-tree-in-view',inside);
    if (still) return;
    scene.classList.add('is-travelling');
    scene.classList.toggle('is-finale',progress > .89);
    // A moving pool of light behind the photos, with slower foreground dust.
    aura.style.transform = 'translate3d(0,'+Math.round(local)+'px,0)';
    motes.style.transform = 'translate3d(0,'+Math.round((progress-.5)*rect.width*.45)+'px,0)';
    star.style.setProperty('--rise',smooth(clamp(1-Math.abs(y-rect.width*(mobile ? .14 : .07))/reach)).toFixed(3));
    for (const item of cards) {
      const {card} = item;
      const row = mobile ? item.y : item.row;
      const side = mobile ? item.side : item.x;
      const distance = (row*span-y)/reach;
      if (!mobile && Math.abs(row*span-y) < height*.55+rect.width*.28) {
        // Sway along each tier without carrying a face to the back of the tree.
        const swing = Math.sin(phase + side*.75 - row*.9);
        const amplitude = (.012 + .028*Math.sin(row*Math.PI)) * (1 - .95*Math.abs(side));
        const drift = rect.width * amplitude * swing;
        card.style.setProperty('--drift',drift.toFixed(1)+'px');
        card.style.setProperty('--face',(swing*12-side*14).toFixed(1)+'deg');
      }
      const focus = smooth(clamp(1-Math.abs(distance+side*.13)));
      const next = focus.toFixed(3);
      if (card.style.getPropertyValue('--focus')!==next) card.style.setProperty('--focus',next);
    }
    for (const [i,wire] of wires.entries()) {
      const delta = y - span * parseFloat(wire.style.top)/100;
      const t = clamp(.5 + delta/(reach*.94));
      const passing = t>0 && t<1;
      wire.classList.toggle('is-reached',t>=1);
      wire.classList.toggle('is-passing',passing);
      if (!passing) continue;
      const x = i%2 ? 1-t : t;
      wire.style.setProperty('--spark-x',(100*x).toFixed(2)+'%');
      wire.style.setProperty('--spark-y',(400*x*(1-x)).toFixed(2)+'%');
    }
  }
  function scrollPose() {
    if (inView && !scrollFrame && !document.hidden && !dialog.open)
      scrollFrame=requestAnimationFrame(drawScroll);
  }
  const stageObserver = new IntersectionObserver(entries => {
    inView = entries[entries.length-1].isIntersecting;
    if (inView) {loadPine();scrollPose();}
    else {clearScroll();releasePine();}
  },{rootMargin:'100px'});
  stageObserver.observe(scene);
  compact.addEventListener('change',() => {
    clearScroll();
    if (compact.matches) releasePine(); else loadPine();
    pose();
    scrollPose();
  });
  window.addEventListener('scroll',() => {
    if (!compact.matches) setNear(null);
    scrollPose();
  },{passive:true});
  window.addEventListener('resize',() => {setNear(null);pose();scrollPose();},{passive:true});
  window.visualViewport?.addEventListener('resize',scrollPose,{passive:true});
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {root.classList.remove('is-visible');clearScroll();}
    else {observer.unobserve(root);observer.observe(root);scrollPose();}
  });
  const dialog = document.createElement('dialog');
  dialog.className = 'wish-tree-viewer';
  dialog.setAttribute('aria-labelledby', 'wish-tree-viewer-title');
  dialog.innerHTML = '<div class="wish-tree-viewer-head"><span>HCF CHRISTMAS MEMORIES</span><button type="button" data-tree-close aria-label="關閉照片與影片">關閉</button></div><div class="wish-tree-viewer-media"></div><div class="wish-tree-viewer-foot"><h3 id="wish-tree-viewer-title"></h3><p class="wish-tree-viewer-note"></p><div class="wish-tree-viewer-nav"><button type="button" data-tree-prev>上一個</button><span aria-live="polite"></span><button type="button" data-tree-next>下一個</button></div></div>';
  document.body.append(dialog);
  updateMotion();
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
    spinStart = null;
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
  dialog.addEventListener('close', () => {swipe = null;activePointers.clear();clearMedia();document.body.style.overflow = oldOverflow;trigger?.focus({preventScroll:true});scrollPose();});
  window.addEventListener('pageshow', () => {observer.observe(root);stageObserver.observe(scene);scrollPose();});
  window.addEventListener('pagehide', () => {if (dialog.open) dialog.close();clearMedia();cancelAnimationFrame(scheduled);scheduled=0;clearScroll();stageObserver.disconnect();clearTimeout(celebrationTimer);clearTimeout(touchTimer);scene.classList.remove('is-touch-lit');observer.disconnect();});
})();
