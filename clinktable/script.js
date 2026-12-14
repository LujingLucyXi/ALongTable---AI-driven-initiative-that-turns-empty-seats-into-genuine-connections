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
const signupFields = document.querySelector('#signup-fields');

fetch('/api/waitlist', { headers: { Accept: 'application/json' } })
  .then(async (response) => {
    if (!response.ok) throw new Error('Waitlist status unavailable.');
    return response.json();
  })
  .then(({ acceptingSignups }) => {
    if (!acceptingSignups) return;
    signupFields.disabled = false;
    message.textContent = 'Join the list for updates on ClinkTable’s Seattle pilot.';
  })
  .catch(() => {
    message.textContent = 'Signups aren’t open yet. We’ll open the list once it can securely save your details.';
  });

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
  if (signupFields.disabled) return;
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
      message.textContent = error.message;
    })
    .finally(() => { submit.disabled = false; });
});
