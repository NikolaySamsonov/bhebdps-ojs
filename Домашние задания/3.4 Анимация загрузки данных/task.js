'use strict';

const loader = document.getElementById('loader');
const items = document.getElementById('items');
const request = new XMLHttpRequest();

function showError(message) {
  items.textContent = message;
  loader.classList.remove('loader_active');
}

function createCurrency(currency) {
  const item = document.createElement('div');
  item.className = 'item';

  const fields = [
    ['item__code', currency.CharCode],
    ['item__value', currency.Value],
    ['item__currency', 'руб.']
  ];

  fields.forEach(([className, value]) => {
    const field = document.createElement('div');
    field.className = className;
    field.textContent = value;
    item.appendChild(field);
  });

  return item;
}

request.open('GET', 'https://students.netoservices.ru/nestjs-backend/slow-get-courses');
request.responseType = 'json';
request.timeout = 60000;

request.addEventListener('load', () => {
  if (request.status < 200 || request.status >= 300) {
    showError('Не удалось загрузить курсы валют. Обновите страницу.');
    return;
  }

  const currencies = request.response?.response?.Valute;
  if (!currencies || typeof currencies !== 'object' || Array.isArray(currencies)) {
    showError('Сервер вернул некорректные данные. Обновите страницу.');
    return;
  }

  const fragment = document.createDocumentFragment();
  const values = Object.values(currencies);
  if (values.length === 0 || values.some(currency => !currency
    || typeof currency.CharCode !== 'string' || !Number.isFinite(currency.Value))) {
    showError('Сервер вернул некорректные данные. Обновите страницу.');
    return;
  }

  values.forEach(currency => fragment.appendChild(createCurrency(currency)));
  items.replaceChildren(fragment);
  loader.classList.remove('loader_active');
});

request.addEventListener('error', () => {
  showError('Ошибка сети. Проверьте подключение и обновите страницу.');
});

request.addEventListener('timeout', () => {
  showError('Сервер не ответил вовремя. Обновите страницу.');
});

request.send();
