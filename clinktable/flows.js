const flowTabs = [...document.querySelectorAll('.flow-tab')];
const flowPanels = [...document.querySelectorAll('.flow-panel')];

function activateFlow(panelId, updateHash = false) {
  flowTabs.forEach((tab) => {
    const active = tab.getAttribute('aria-controls') === panelId;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  flowPanels.forEach((panel) => {
    const active = panel.id === panelId;
    panel.hidden = !active;
    panel.classList.toggle('is-active', active);
    panel.tabIndex = active ? 0 : -1;
  });
  if (updateHash) history.replaceState(null, '', `#${panelId}`);
}

flowTabs.forEach((tab, index) => {
  tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
  tab.addEventListener('click', () => activateFlow(tab.getAttribute('aria-controls'), true));
  tab.addEventListener('keydown', (event) => {
    const nextIndex = event.key === 'ArrowRight' ? (index + 1) % flowTabs.length
      : event.key === 'ArrowLeft' ? (index - 1 + flowTabs.length) % flowTabs.length
        : event.key === 'Home' ? 0
          : event.key === 'End' ? flowTabs.length - 1 : -1;
    if (nextIndex < 0) return;
    event.preventDefault();
    const nextTab = flowTabs[nextIndex];
    activateFlow(nextTab.getAttribute('aria-controls'), true);
    nextTab.focus();
  });
});

if (location.hash === '#guest-flow' || location.hash === '#restaurant-flow' || location.hash === '#maker-flow' || location.hash === '#creator-flow') {
  activateFlow(location.hash.slice(1));
}

const makerForm = document.querySelector('#maker-form');
if (makerForm) {
  const makerDate = document.querySelector('#maker-date');
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  makerDate.min = localToday;

  const makerPreview = () => {
    const dateValue = makerDate.value;
    const dateLabel = dateValue
      ? new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(`${dateValue}T12:00:00`))
      : 'Choose a date';
    document.querySelector('#maker-preview-theme').textContent = document.querySelector('#maker-theme').value.trim() || 'A night of good company';
    document.querySelector('#maker-preview-restaurant').textContent = document.querySelector('#maker-restaurant').value;
    document.querySelector('#maker-preview-city').textContent = document.querySelector('#maker-city').value.trim() || 'Your city';
    document.querySelector('#maker-preview-when').textContent = `${dateLabel} · ${document.querySelector('#maker-time').value}`;
    document.querySelector('#maker-preview-seats').textContent = `${Number.parseInt(document.querySelector('#maker-seats').value, 10)} open seats`;
    document.querySelector('#maker-preview-note').textContent = document.querySelector('#maker-note').value.trim() || 'Your invitation will appear here. Add a note to help guests picture the night.';
  };

  makerForm.addEventListener('input', makerPreview);
  makerForm.addEventListener('change', makerPreview);
  makerForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!makerForm.reportValidity()) return;
    makerPreview();
    document.querySelector('#maker-message').textContent = 'Your invitation preview is ready. Publishing and bookings are not connected.';
  });
  makerPreview();
}

const venueData = {
  juniper: {
    name: 'Juniper & Rye',
    theme: 'A table for curious eaters',
    prixFixe: { 2: 36, 3: 46 },
    courses: [
      { id: 'starter', title: 'Starter', options: [
        { id: 'tomato-salad', name: 'Market tomato salad', description: 'Stone fruit, basil, toasted seeds', dietaryInfo: 'Plant-based · listed allergens: seeds' },
        { id: 'ricotta-toast', name: 'Whipped ricotta toast', description: 'Grilled sourdough, honey, herbs', dietaryInfo: 'Vegetarian · listed allergens: milk, wheat' },
      ] },
      { id: 'main', title: 'Main', options: [
        { id: 'roast-chicken', name: 'Herb-roasted chicken', description: 'Creamy polenta, garden greens', dietaryInfo: 'Listed allergens: milk' },
        { id: 'mushroom-pasta', name: 'Wild mushroom pappardelle', description: 'Brown butter, parmesan, thyme', dietaryInfo: 'Vegetarian · listed allergens: milk, wheat' },
        { id: 'miso-cod', name: 'Miso butter cod', description: 'Crispy rice, bok choy', dietaryInfo: 'Listed allergens: fish, milk, soy' },
      ] },
      { id: 'dessert', title: 'Dessert', options: [
        { id: 'olive-cake', name: 'Olive oil cake', description: 'Citrus cream, seasonal berries', dietaryInfo: 'Vegetarian · listed allergens: milk, wheat, eggs' },
        { id: 'chocolate-tart', name: 'Dark chocolate tart', description: 'Sea salt, crème fraîche', dietaryInfo: 'Vegetarian · listed allergens: milk, wheat' },
      ] },
    ],
  },
  casa: {
    name: 'Casa Verde',
    theme: 'A bright, shared-table supper',
    prixFixe: { 2: 31, 3: 40 },
    courses: [
      { id: 'starter', title: 'Starter', options: [
        { id: 'esquites', name: 'Esquites', description: 'Sweet corn, lime, cotija', dietaryInfo: 'Vegetarian · listed allergens: milk' },
        { id: 'guacamole', name: 'Guacamole & tostadas', description: 'Avocado, charred salsa, radish', dietaryInfo: 'Plant-based · no listed allergens' },
      ] },
      { id: 'main', title: 'Main', options: [
        { id: 'mole-enchiladas', name: 'Mole enchiladas', description: 'Roasted squash, rice, crema', dietaryInfo: 'Vegetarian · listed allergens: milk' },
        { id: 'poblano-tamales', name: 'Poblano mushroom tamales', description: 'Black beans, salsa verde', dietaryInfo: 'Plant-based · no listed allergens' },
        { id: 'adobo-chicken', name: 'Adobo chicken', description: 'Cilantro rice, pickled onion', dietaryInfo: 'No listed allergens' },
      ] },
      { id: 'dessert', title: 'Dessert', options: [
        { id: 'churro-cake', name: 'Churro cake', description: 'Cinnamon sugar, vanilla', dietaryInfo: 'Vegetarian · listed allergens: milk, wheat, eggs' },
        { id: 'flan', name: 'Vanilla bean flan', description: 'Caramel, orange zest', dietaryInfo: 'Vegetarian · listed allergens: milk, eggs' },
      ] },
    ],
  },
  tide: {
    name: 'Terra & Tide',
    theme: 'A coast-to-table evening',
    prixFixe: { 2: 44, 3: 57 },
    courses: [
      { id: 'starter', title: 'Starter', options: [
        { id: 'citrus-scallops', name: 'Citrus scallops', description: 'Fennel, chili oil, herbs', dietaryInfo: 'Listed allergens: shellfish' },
        { id: 'crab-toast', name: 'Dungeness crab toast', description: 'Sourdough, celery leaf, lemon', dietaryInfo: 'Listed allergens: shellfish, wheat' },
      ] },
      { id: 'main', title: 'Main', options: [
        { id: 'charred-salmon', name: 'Charred salmon', description: 'Wild rice, spring vegetables', dietaryInfo: 'Listed allergens: fish' },
        { id: 'mushroom-farro', name: 'Roasted mushroom farro', description: 'Asparagus, aged pecorino', dietaryInfo: 'Vegetarian · listed allergens: milk, wheat' },
        { id: 'hanger-steak', name: 'Grilled hanger steak', description: 'Crispy potatoes, salsa verde', dietaryInfo: 'No listed allergens' },
      ] },
      { id: 'dessert', title: 'Dessert', options: [
        { id: 'lemon-cake', name: 'Lemon olive cake', description: 'Whipped crème fraîche', dietaryInfo: 'Vegetarian · listed allergens: milk, wheat, eggs' },
        { id: 'honey-panna-cotta', name: 'Honey panna cotta', description: 'Poached pear, toasted oats', dietaryInfo: 'Vegetarian · listed allergens: milk, oats' },
      ] },
    ],
  },
};

const slotData = {
  quiet: { day: 'Wednesday', time: '5:30 PM', discount: 20, seatsLeft: 3 },
  shoulder: { day: 'Thursday', time: '6:30 PM', discount: 10, seatsLeft: 2 },
  busy: { day: 'Saturday', time: '7:30 PM', discount: 0, seatsLeft: 4 },
};

const money = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
const sampleTaxRate = 0.10;
const venueSelect = document.querySelector('#venue');
const slotSelect = document.querySelector('#slot');
const courseList = document.querySelector('#course-list');
const tableDetail = document.querySelector('#table-detail');
const guestForm = document.querySelector('#guest-form');
const guestMessage = document.querySelector('#guest-message');

function selectedCourses() {
  const venue = venueData[venueSelect.value];
  const count = Number(document.querySelector('input[name="course-count"]:checked').value);
  return venue.courses.slice(0, count).flatMap((course) => {
    const choice = courseList.querySelector(`input[name="course-${course.id}"]:checked`);
    if (!choice) return [];
    const item = course.options.find((option) => option.id === choice.value);
    return [{ category: course.title, name: item.name }];
  });
}

function renderMenu() {
  const venue = venueData[venueSelect.value];
  const count = Number(document.querySelector('input[name="course-count"]:checked').value);
  courseList.innerHTML = venue.courses.slice(0, count).map((course) => `
    <fieldset class="course-group">
      <legend>${course.title}<span>Required · choose one</span></legend>
      ${course.options.map((item, index) => `
        <label class="course-row" for="course-${course.id}-${index}">
          <input id="course-${course.id}-${index}" name="course-${course.id}" type="radio" value="${item.id}" ${index === 0 ? 'checked required' : ''} />
          <span><span class="course-name">${item.name}</span><span class="course-description">${item.description}</span><span class="dietary-info">${item.dietaryInfo}</span></span>
          <strong class="course-price">Included</strong>
        </label>`).join('')}
    </fieldset>`).join('');
  courseList.querySelectorAll('input').forEach((input) => input.addEventListener('change', updateMeal));
  updateTable();
  updateMeal();
}

function updateTable() {
  const venue = venueData[venueSelect.value];
  const slot = slotData[slotSelect.value];
  const discountCopy = slot.discount ? `${slot.discount}% off the meal` : 'regular menu price';
  document.querySelector('#table-detail').textContent = `${slot.seatsLeft} seats left · ${venue.theme} · ${discountCopy}`;
  document.querySelector('#order-venue').textContent = venue.name;
  document.querySelector('#order-theme').textContent = venue.theme;
  document.querySelector('#order-time').textContent = `${slot.day} · ${slot.time}`;
  document.querySelector('#order-discount').textContent = `${slot.discount}%`;
}

function updateMeal() {
  const courses = selectedCourses();
  const courseCount = Number(document.querySelector('input[name="course-count"]:checked').value);
  const regularPrice = venueData[venueSelect.value].prixFixe[courseCount];
  const discount = slotData[slotSelect.value].discount;
  const savings = Number((regularPrice * discount / 100).toFixed(2));
  const discountedPrice = Number((regularPrice - savings).toFixed(2));
  const tax = Number((discountedPrice * sampleTaxRate).toFixed(2));
  const total = Number((discountedPrice + tax).toFixed(2));
  document.querySelector('#meal-regular').textContent = money(regularPrice);
  document.querySelector('#meal-discount-rate').textContent = `${discount}%`;
  document.querySelector('#meal-savings').textContent = money(savings);
  document.querySelector('#meal-tax').textContent = money(tax);
  document.querySelector('#meal-total').textContent = money(total);
  document.querySelector('#order-courses').textContent = `${courseCount}-course prix fixe · ${courses.map((course) => `${course.category}: ${course.name}`).join(' · ')}`;
  document.querySelector('#order-regular').textContent = money(regularPrice);
  document.querySelector('#order-savings').textContent = `−${money(savings)}`;
  document.querySelector('#order-tax').textContent = money(tax);
  document.querySelector('#order-total').textContent = money(total);
}

venueSelect.addEventListener('change', renderMenu);
document.querySelectorAll('input[name="course-count"]').forEach((input) => input.addEventListener('change', renderMenu));
slotSelect.addEventListener('change', () => { updateTable(); updateMeal(); });
renderMenu();

guestForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!guestForm.reportValidity()) return;
  guestMessage.textContent = 'Meal reviewed. Secure checkout would be next; this demo does not take payment.';
});

const restaurantForm = document.querySelector('#restaurant-form');
const restaurantMessage = document.querySelector('#restaurant-message');
const restaurantNameInput = document.querySelector('#restaurant-name');
const aiAutopilot = document.querySelector('#ai-autopilot');
const serviceWindows = [
  { id: 'lunch', label: 'Lunch', time: '11:30 AM' },
  { id: 'early', label: 'Early dinner', time: '5:30 PM' },
  { id: 'dinner', label: 'Dinner', time: '7:00 PM' },
  { id: 'late', label: 'Late dinner', time: '8:30 PM' },
];
const emptyHistory = {
  Monday: [24, 58, 37, 18],
  Tuesday: [30, 64, 39, 20],
  Wednesday: [32, 72, 45, 22],
  Thursday: [28, 61, 50, 23],
  Friday: [18, 34, 17, 9],
  Saturday: [14, 26, 8, 5],
  Sunday: [22, 55, 34, 13],
};
let selectedWindow = { day: 'Wednesday', windowId: 'early', service: 'Early dinner', time: '5:30 PM', emptyPct: 72 };

function heatClass(emptyPct) {
  if (emptyPct < 20) return 'heat-low';
  if (emptyPct < 40) return 'heat-mid';
  if (emptyPct < 60) return 'heat-high';
  return 'heat-peak';
}

const blockedSlots = new Set();

function slotKey(day, windowId) {
  return `${day}|${windowId}`;
}

function renderHeatmap() {
  const heatmap = document.querySelector('#occupancy-heatmap');
  const autopilot = aiAutopilot.checked;
  const days = Object.keys(emptyHistory);
  heatmap.innerHTML = `
    <table class="heatmap-table" aria-label="Historical average empty seats by day and service time">
      <thead><tr><th scope="col">Day</th>${serviceWindows.map((window) => `<th scope="col">${window.label}<small>${window.time}</small></th>`).join('')}</tr></thead>
      <tbody>${days.map((day) => `<tr><th scope="row">${day.slice(0, 3)}</th>${emptyHistory[day].map((emptyPct, index) => {
        const window = serviceWindows[index];
        const selected = !autopilot && selectedWindow.day === day && selectedWindow.service === window.label;
        const blocked = blockedSlots.has(slotKey(day, window.id));
        return `<td><button type="button" class="heat-cell ${heatClass(emptyPct)} ${selected ? 'is-selected' : ''} ${blocked ? 'is-blocked' : ''}" data-day="${day}" data-window="${window.id}" data-service="${window.label}" data-time="${window.time}" data-empty="${emptyPct}" aria-pressed="${selected}" aria-disabled="${autopilot}" ${autopilot ? 'disabled' : ''} aria-label="${day}, ${window.label}, ${emptyPct}% of seats historically empty${blocked ? ', blocked from offers' : ''}">${emptyPct}%</button></td>`;
      }).join('')}</tr>`).join('')}</tbody>
    </table>`;

  heatmap.querySelectorAll('.heat-cell').forEach((cell) => {
    cell.addEventListener('click', () => {
      if (aiAutopilot.checked) return;
      selectedWindow = {
        day: cell.dataset.day,
        windowId: cell.dataset.window,
        service: cell.dataset.service,
        time: cell.dataset.time,
        emptyPct: Number(cell.dataset.empty),
      };
      renderHeatmap();
      updateOffer();
    });
  });
}

function renderSlotExclusions() {
  const list = document.querySelector('#slot-exclusion-list');
  list.innerHTML = `
    <table class="exclusion-table" aria-label="Recurring slots to block from autopilot">
      <thead><tr><th scope="col">Day</th>${serviceWindows.map((window) => `<th scope="col">${window.label}<small>${window.time}</small></th>`).join('')}</tr></thead>
      <tbody>${Object.keys(emptyHistory).map((day) => `<tr><th scope="row">${day.slice(0, 3)}</th>${serviceWindows.map((window) => {
        const key = slotKey(day, window.id);
        return `<td><input aria-label="Block ${day} ${window.label}" title="Block ${day} · ${window.label}" id="exclude-${day.toLowerCase()}-${window.id}" type="checkbox" value="${key}" ${blockedSlots.has(key) ? 'checked' : ''} /></td>`;
      }).join('')}</tr>`).join('')}</tbody>
    </table>`;
  list.querySelectorAll('input').forEach((input) => input.addEventListener('change', () => {
    if (input.checked) blockedSlots.add(input.value);
    else blockedSlots.delete(input.value);
    renderHeatmap();
    updateOffer();
  }));
}

function getAutopilotSchedule(cap, maxSeats) {
  return Object.keys(emptyHistory).flatMap((day) => emptyHistory[day].map((emptyPct, index) => ({
    day,
    ...serviceWindows[index],
    emptyPct,
  })))
    .filter((slot) => slot.emptyPct >= 40 && !blockedSlots.has(slotKey(slot.day, slot.id)))
    .sort((a, b) => b.emptyPct - a.emptyPct)
    .slice(0, 5)
    .map((slot) => {
      const baseSuggestion = slot.emptyPct >= 85 ? 25 : slot.emptyPct >= 70 ? 20 : slot.emptyPct >= 55 ? 15 : 10;
      return {
        ...slot,
        discount: Math.min(baseSuggestion, cap),
        seats: Math.min(maxSeats, Math.ceil(maxSeats * slot.emptyPct / 100)),
      };
    });
}

function updateOffer() {
  const emptyPct = selectedWindow.emptyPct;
  const aiMode = aiAutopilot.checked;
  const cap = Number(document.querySelector('#discount-cap').value);
  const maxSeats = Number.parseInt(document.querySelector('#offer-seats').value, 10);
  const baseSuggestion = emptyPct >= 85 ? 25 : emptyPct >= 70 ? 20 : emptyPct >= 55 ? 15 : emptyPct >= 40 ? 10 : 0;
  const discount = aiMode ? Math.min(baseSuggestion, cap) : Number(document.querySelector('#manual-discount').value);
  const seatCount = aiMode ? Math.min(maxSeats, Math.ceil(maxSeats * emptyPct / 100)) : Number(document.querySelector('#manual-seats').value);
  const schedule = getAutopilotSchedule(cap, maxSeats);
  const menuLabels = {
    'two-course': 'Two-course set menu',
    'three-course': 'Three-course set menu',
    'main-only': 'Main course only',
  };
  const restaurantName = restaurantNameInput.value.trim() || 'Your restaurant';

  document.querySelector('#autopilot-settings').hidden = !aiMode;
  document.querySelector('#manual-controls').hidden = aiMode;
  document.querySelector('#autopilot-schedule').hidden = !aiMode;
  document.querySelector('#manual-preview').hidden = aiMode;
  document.querySelector('#mode-state').textContent = aiMode ? 'ON' : 'FULL CONTROL';
  document.querySelector('#recommendation-badge').textContent = aiMode ? 'AI AUTOPILOT · PREVIEW' : 'FULL CONTROL · PREVIEW';
  document.querySelector('#recommendation-eyebrow').textContent = aiMode ? 'Autopilot schedule · preview' : 'Manual offer · preview';
  document.querySelector('#post-offer').innerHTML = `${aiMode ? 'Save autopilot settings' : 'Save manual offer'} <span>↗</span>`;
  document.querySelector('#recommendation-name').textContent = restaurantName;
  document.querySelector('#recommendation-time').textContent = `${selectedWindow.day} · ${selectedWindow.service} · ${selectedWindow.time}`;
  document.querySelector('#recommendation-discount').textContent = discount ? `${discount}% off` : 'Regular price';
  document.querySelector('#recommendation-menu').textContent = menuLabels[document.querySelector('#course-pref').value];
  document.querySelector('#auto-menu').textContent = menuLabels[document.querySelector('#course-pref').value];
  document.querySelector('#empty-label').textContent = `${emptyPct}%`;
  document.querySelector('#fill-meter').style.width = `${emptyPct}%`;
  document.querySelector('#seat-target').textContent = aiMode
    ? `AI would release ${seatCount} seat${seatCount === 1 ? '' : 's'} (up to your ${maxSeats}-seat limit).`
    : `You would release ${seatCount} seat${seatCount === 1 ? '' : 's'} in this window.`;
  document.querySelector('#window-guidance').textContent = aiMode
    ? 'Autopilot automatically picks the quietest eligible upcoming windows. Use settings to block recurring times; no hour selection is needed.'
    : `Manual window: ${selectedWindow.day} · ${selectedWindow.service} · ${selectedWindow.time} · ${emptyPct}% historically empty. Select any heat-map cell to change it.`;
  document.querySelector('#auto-schedule-list').innerHTML = schedule.length
    ? schedule.map((slot) => `<li><span><strong>${slot.day.slice(0, 3)} · ${slot.label}</strong><small>${slot.emptyPct}% historically empty · release ${slot.seats} seats</small></span><b>${slot.discount ? `${slot.discount}% off` : 'Regular price'}</b></li>`).join('')
    : '<li class="empty-schedule">No eligible windows. Remove a block to let autopilot find a slot.</li>';
  const note = aiMode
    ? `Autopilot ranks eligible windows by historical emptiness, then sets each discount and seat release within your limits. ${schedule.length} upcoming windows are selected.`
    : 'Full control is on. The heat map stays visible for context, but this offer uses the discount and seat count you choose.';
  document.querySelector('#recommendation-note').textContent = note;
}

restaurantForm.addEventListener('input', updateOffer);
restaurantForm.addEventListener('change', updateOffer);
restaurantForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!restaurantForm.reportValidity()) return;
  updateOffer();
  restaurantMessage.textContent = 'Restaurant profile preview ready. No information was sent.';
});
aiAutopilot.addEventListener('change', () => {
  renderHeatmap();
  updateOffer();
});

document.querySelector('#post-offer').addEventListener('click', () => {
  if (!restaurantForm.reportValidity()) return;
  const aiMode = aiAutopilot.checked;
  const cap = Number(document.querySelector('#discount-cap').value);
  const maxSeats = Number.parseInt(document.querySelector('#offer-seats').value, 10);
  const baseSuggestion = selectedWindow.emptyPct >= 85 ? 25 : selectedWindow.emptyPct >= 70 ? 20 : selectedWindow.emptyPct >= 55 ? 15 : selectedWindow.emptyPct >= 40 ? 10 : 0;
  const schedule = getAutopilotSchedule(cap, maxSeats);
  const preference = {
    restaurantName: restaurantNameInput.value.trim(),
    mode: aiMode ? 'AI autopilot' : 'Full control',
    blockedSlots: [...blockedSlots],
    scheduledSlots: aiMode ? schedule : [],
    manualWindow: aiMode ? null : selectedWindow,
    discount: aiMode ? null : Number(document.querySelector('#manual-discount').value),
    seats: aiMode ? null : Number(document.querySelector('#manual-seats').value),
    menu: document.querySelector('#course-pref').value,
  };
  try {
    localStorage.setItem('clinktable-offer-preview', JSON.stringify(preference));
    restaurantMessage.textContent = aiMode
      ? 'Autopilot schedule saved in this browser; no offers were published.'
      : 'Manual offer saved in this browser; no offer was published.';
  } catch {
    restaurantMessage.textContent = 'Preview saved in this session only; no offer was published.';
  }
});

renderSlotExclusions();
renderHeatmap();
updateOffer();
