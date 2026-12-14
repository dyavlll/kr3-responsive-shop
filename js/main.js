'use strict';

// Без JavaScript ссылки меню остаются видимыми.
const menu = document.querySelector('.menu');
const header = menu.closest('header');
menu.hidden = false;
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
});
header.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeMenu();
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) closeMenu();
});
matchMedia('(min-width: 960px)').addEventListener('change', closeMenu);

const dialog = document.querySelector('#consultation');
if (dialog) {
  document.querySelector('#consult').addEventListener('click', () => dialog.showModal());
  dialog.querySelector('.modal__close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}

const filters = document.querySelector('#filters');
if (filters) {
  const panel = filters.closest('details');
  const desktop = matchMedia('(min-width: 960px)');
  panel.open = desktop.matches;
  desktop.addEventListener('change', () => { panel.open = desktop.matches; });

  const list = document.querySelector('.product-list');
  const cards = Array.from(list.children);
  const query = filters.querySelector('#query');
  const series = filters.querySelector('#series');
  const sort = filters.querySelector('#sort');
  function updateCatalog() {
    const search = query.value.trim().toLowerCase();
    let count = 0;
    // Сортируем копию, чтобы сброс возвращал исходный порядок.
    const ordered = cards.slice().sort((a, b) => sort.value * (a.dataset.price - b.dataset.price));
    for (const card of ordered) {
      const title = card.querySelector('h2').textContent.toLowerCase();
      card.hidden = !title.includes(search) || !title.includes(series.value);
      if (!card.hidden) count++;
      list.append(card);
    }
    document.querySelector('#empty').hidden = count !== 0;
    document.querySelector('.catalog-results strong').textContent = series.selectedOptions[0].text;
    document.querySelector('[role="status"]').textContent = 'Найдено моделей — ' + count;
  }
  filters.addEventListener('input', updateCatalog);
  filters.addEventListener('reset', () => setTimeout(updateCatalog, 0));
  filters.addEventListener('submit', event => {
    event.preventDefault();
    updateCatalog();
    if (!desktop.matches) panel.open = false;
  });
  window.addEventListener('pageshow', updateCatalog);
}

const model = document.querySelector('#customer-product');
if (model) {
  const requested = new URLSearchParams(location.search).get('product');
  if (Array.from(model.options).some(option => option.value === requested)) model.value = requested;
}

const form = document.querySelector('.order-form');
if (form) {
  const status = form.querySelector('[role="status"]');
  form.addEventListener('input', () => { status.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const selected = model?.value ? ' Выбрана модель ' + model.value + '.' : '';
    status.textContent = 'Поля заполнены верно.' + selected + ' Данные никуда не отправлены.';
  });
}
