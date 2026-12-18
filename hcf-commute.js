(() => {
  const travel = document.getElementById('travel');
  const home = document.getElementById('travel-back');
  const warning = document.getElementById('range-note');
  const times = document.querySelectorAll('#departure [data-start]');
  const checkIn = 15, lesson = 60, change = 15;
  function clock(total) {
    return [Math.floor(total / 60) % 24, total % 60]
      .map(n => String(n).padStart(2, '0')).join(':');
  }
  function calculate() {
    warning.hidden = travel.validity.valid && home.validity.valid;
    for (const field of [travel, home]) {
      field.setAttribute('aria-invalid', String(!field.validity.valid));
    }
    for (const element of times) {
      const [hour, minute] = element.dataset.start.split(':').map(Number);
      const start = hour * 60 + minute;
      const back = start + lesson + change + home.valueAsNumber;
      element.querySelector('[data-out]').textContent = travel.validity.valid
        ? clock(start - travel.valueAsNumber - checkIn) : '–';
      element.querySelector('[data-back]').textContent = home.validity.valid ? clock(back) : '–';
      element.querySelector('small').hidden = !(home.validity.valid && back >= 1440);
    }
  }
  travel.addEventListener('input', calculate);
  home.addEventListener('input', calculate);
  window.addEventListener('pageshow', calculate);
  calculate();
  travel.closest('.commute-input').hidden = false;

  // Keep floating controls off route links and departure times on phones.
  if ('IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      document.body.classList.toggle('reading-directions', visible.size > 0);
    }, {rootMargin: '-60px 0px'});
    document.querySelectorAll('.article-answer, .article-actions, #first-class, #hsinchu-city, #xiangshan, #hsinchu-county, #routes, .arrival-routes, .arrival-more, #departure, .hcf-arrival')
      .forEach(section => observer.observe(section));
  }
})();
