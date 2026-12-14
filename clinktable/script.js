const menuButton = document.querySelector('.menu-toggle');
const menuPanel = document.querySelector('#menu-panel');

function setMenuOpen(isOpen) {
  if (!menuButton || !menuPanel) return;
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuPanel.hidden = !isOpen;
  menuButton.querySelector('.menu-label').textContent = isOpen ? 'Close' : 'Menu';
}

menuButton?.addEventListener('click', () => {
  setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
});

menuPanel?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenuOpen(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuButton.focus();
  }
});

const form = document.querySelector('#signup-form');
const message = document.querySelector('.form-message');
const roleField = form?.elements.role;
const pilotAreaField = document.querySelector('#pilot-area-field');
const pilotAreaSelect = form?.elements.pilot_area;

function updatePilotAreaField() {
  if (!roleField || !pilotAreaField || !pilotAreaSelect) return;
  const relevant = ['host', 'guest'].includes(roleField.value);
  pilotAreaField.hidden = !relevant;
  if (!relevant) pilotAreaSelect.value = '';
}

roleField?.addEventListener('change', updatePilotAreaField);
form?.addEventListener('reset', () => setTimeout(updatePilotAreaField, 0));
updatePilotAreaField();

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const submit = form.querySelector('button[type="submit"]');
  const payload = Object.fromEntries(new FormData(form).entries());
  payload.consent = form.elements.consent.checked;
  submit.disabled = true;
  message.textContent = 'Joining…';

  fetch('/api/waitlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
    .then(async (response) => {
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'The waitlist is unavailable right now. Please try again later.');
      message.textContent = result.message || 'You’re on the list. We’ll be in touch when ClinkTable is ready.';
      form.reset();
    })
    .catch((error) => {
      message.textContent = location.protocol === 'file:'
        ? 'The waitlist works on the published site; local preview submissions are not sent.'
        : error.message;
    })
    .finally(() => { submit.disabled = false; });
});
