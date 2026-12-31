import './app.css';
import { racePlan } from './pace.js';

const byId = (id) => document.getElementById(id);
const presets = document.querySelectorAll('[data-km]');
const number = (value) => value.toLocaleString('ru-RU', { maximumFractionDigits: 4 });

function readNumber(id) {
  const text = byId(id).value.trim();
  return /^\d+([.,]\d+)?$/.test(text) ? Number(text.replace(',', '.')) : NaN;
}

function render() {
  const km = readNumber('km');
  for (const button of presets) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.km) === km));
  }
  byId('rows').replaceChildren();
  try {
    const plan = racePlan(km, readNumber('hours'), readNumber('minutes'),
      readNumber('seconds'), readNumber('step'));
    byId('error').textContent = '';
    byId('pace').textContent = plan.pace;
    byId('speed').textContent = plan.speed.toLocaleString('ru-RU', {
      minimumFractionDigits: 1, maximumFractionDigits: 1,
    }) + ' км/ч';
    for (const row of plan.rows) {
      const tr = document.createElement('tr');
      tr.insertCell().textContent = number(row.km) + ' км' + (row.km === km ? ' · Финиш' : '');
      tr.insertCell().textContent = row.time;
      byId('rows').append(tr);
    }
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    byId('error').textContent = error.message;
    byId('pace').textContent = '—';
    byId('speed').textContent = '—';
  }
}

for (const button of presets) {
  button.addEventListener('click', () => {
    byId('km').value = number(Number(button.dataset.km));
    render();
  });
}
for (const input of document.querySelectorAll('input, select')) {
  input.addEventListener('input', render);
}
render();
