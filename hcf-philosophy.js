(() => {
  'use strict';
  const stage = document.querySelector('.phil-stage');
  if (!stage) return;
  const art = stage.querySelector('.phil-stage-art');
  const slides = Array.from(art.querySelectorAll('img'));
  const lines = stage.querySelectorAll('.phil-lines p');
  const controls = stage.querySelector('.phil-switch');
  const choices = controls.querySelectorAll('[data-value]');
  const toggle = controls.querySelector('.phil-toggle');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = document.querySelector('.phil-viewer');
  let active = 0, timer, visible = false, playing = !reduce.matches;

  function schedule() {
    clearTimeout(timer);
    toggle.toggleAttribute('data-play', !playing);
    toggle.setAttribute('aria-label', playing ? '暫停輪播' : '開始輪播');
    if (visible && playing && !document.hidden && !dialog.open) {
      timer = setTimeout(() => select(active + 1), 6500);
    }
  }
  function select(index) {
    active = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const on = i === active;
      slide.classList.toggle('active', on);
      lines[i].classList.toggle('active', on);
      choices[i].setAttribute('aria-pressed', String(on));
    });
    schedule();
  }
  controls.hidden = false;
  choices.forEach((choice, i) => choice.addEventListener('click', () => {
    playing = false;
    select(i);
  }));
  toggle.addEventListener('click', () => {playing = !playing; schedule();});
  controls.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key) || event.target === toggle) return;
    event.preventDefault();
    playing = false;
    select(active + (event.key === 'ArrowRight' ? 1 : -1));
    choices[active].focus({preventScroll:true});
  });
  let start;
  art.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.pointerType === 'mouse') return;
    start = {x:event.clientX,y:event.clientY};
    art.setPointerCapture(event.pointerId);
  });
  art.addEventListener('pointercancel', () => {start = null;});
  art.addEventListener('pointerup', event => {
    if (!start || !event.isPrimary) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      playing = false;
      select(active + (dx < 0 ? 1 : -1));
    }
  });
  reduce.addEventListener('change', () => {
    if (reduce.matches) {playing = false; schedule();}
  });
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(entries => {
    visible = entries[entries.length-1].isIntersecting;
    schedule();
  }).observe(stage);
  // The mobile chat bubble and holiday dock can cover the controls or poster copy.
  const reading = new Set();
  const reader = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) reading.add(entry.target);
      else reading.delete(entry.target);
    }
    document.body.classList.toggle('phil-reading', reading.size > 0);
  }, {rootMargin:'-80px 0px -60px'});
  document.querySelectorAll('.phil-stage, .manifesto, .codes .code').forEach(el => reader.observe(el));
  schedule();

  // Keep the actual poster link as a fallback for browsers without dialog.
  if (!dialog.showModal) return;
  const posters = Array.from(document.querySelectorAll('.phil-poster'));
  const large = dialog.querySelector('img');
  const count = dialog.querySelector('output');
  let current = 0, opener;
  function show(index) {
    current = (index + posters.length) % posters.length;
    large.src = posters[current].href;
    large.alt = posters[current].querySelector('img').alt;
    count.textContent = (current + 1) + ' / ' + posters.length;
  }
  posters.forEach((link, i) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.altKey || event.shiftKey || event.metaKey || event.button !== 0) return;
    event.preventDefault();
    opener = link;
    show(i);
    dialog.showModal();
    schedule();
  }));
  dialog.querySelector('.exit').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-prev]').addEventListener('click', () => show(current-1));
  dialog.querySelector('[data-next]').addEventListener('click', () => show(current+1));
  dialog.addEventListener('click', event => {if (event.target === dialog) dialog.close();});
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  dialog.addEventListener('close', () => {
    opener?.focus({preventScroll:true});
    schedule();
  });
})();
