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
})();
