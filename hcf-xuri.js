// Whole thousands earn cups. Keep the amount on the device and out of the URL.
(() => {
  // Restore the floating controls when the campaign leaves the screen.
  if ('IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      document.body.classList.toggle('xuri-reading', visible.size > 0);
    }, {rootMargin: '-80px 0px -80px 0px'});
    for (const area of document.querySelectorAll('#xuri-tea, #xuri-cups')) observer.observe(area);
  }

  const field = document.getElementById('xuri-amount');
  if (!field) return;
  const result = document.getElementById('xuri-count');
  const error = document.getElementById('xuri-error');
  const format = new Intl.NumberFormat('zh-TW');

  function calculate() {
    const raw = field.value.normalize('NFKC').trim();
    const amount = Number(raw.replace(/,/g, ''));
    const valid = /^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(raw) && Number.isSafeInteger(amount);
    error.hidden = valid || !raw;
    field.setAttribute('aria-invalid', String(!error.hidden));
    result.textContent = valid ? format.format(Math.floor(amount / 1000)) : '–';
    return valid ? amount : null;
  }

  field.addEventListener('input', calculate);
  field.addEventListener('focus', () => {
    const amount = calculate();
    if (amount !== null) {
      field.value = String(amount);
      field.select();
    }
  });
  field.addEventListener('blur', () => {
    const amount = calculate();
    if (amount !== null) field.value = format.format(amount);
  });
  field.addEventListener('keydown', event => {
    if (event.key === 'Enter') field.blur();
  });
  window.addEventListener('pageshow', calculate);
  calculate();
  document.getElementById('xuri-cups').hidden = false;
  document.querySelector('.xuri-primary').hidden = false;
})();
