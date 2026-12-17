(() => {
  const travel = document.getElementById('travel');
  const warning = document.getElementById('range-note');
  const times = document.querySelectorAll('#departure [data-start]');
  const checkIn = 15;
  function calculate() {
    const valid = travel.validity.valid;
    warning.hidden = valid;
    travel.setAttribute('aria-invalid', String(!valid));
    for (const element of times) {
      const [hour, minute] = element.dataset.start.split(':').map(Number);
      const leave = hour * 60 + minute - travel.valueAsNumber - checkIn;
      element.textContent = valid
        ? [Math.floor(leave / 60), leave % 60].map(n => String(n).padStart(2, '0')).join(':')
        : '–';
    }
  }
  travel.addEventListener('input', calculate);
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
    document.querySelectorAll('#hsinchu-city, #xiangshan, #hsinchu-county, #routes, .arrival-routes, .arrival-more, #departure, .hcf-arrival')
      .forEach(section => observer.observe(section));
  }
})();
