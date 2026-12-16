import { auctionNames, auctionUrl, deliveryLabel, sessions } from './sessions.js';

(function () {
  'use strict';

  const storageKey = 'bp-market.favorites.v1';
  const favorites = loadFavorites();
  const filters = document.getElementById('bpFilters');
  const searchForm = document.getElementById('bpSearchForm');
  const search = document.getElementById('bpSearch');
  const list = document.getElementById('bpSessionList');
  const template = document.getElementById('bpSessionRow');
  const count = document.getElementById('bpResultCount');
  const empty = document.getElementById('bpEmpty');

  function loadFavorites() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(saved)) return new Set(saved);
    } catch (error) {
      // Избранное остаётся доступным в пределах открытой страницы.
    }
    return new Set(['105617', '105632']);
  }

  function fillOptions(select, values, format) {
    values.forEach(function (value) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = format(value);
      select.appendChild(option);
    });
  }

  const sellers = [...new Set(sessions.map(session => session.seller))].sort((a, b) => a.localeCompare(b, 'ru'));
  const months = [...new Set(sessions.map(session => session.delivery))].sort();
  fillOptions(filters.elements.seller, sellers, seller => seller);
  fillOptions(filters.elements.delivery, months, deliveryLabel);

  function updateFavorite(button, session) {
    const selected = favorites.has(session.id);
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', 'Избранное, сессия № ' + session.id);
    button.querySelector('i').className = selected ? 'fa fa-star' : 'fa fa-star-o';
  }

  const rows = sessions.map(function (session, index) {
    const row = template.content.firstElementChild.cloneNode(true);
    const text = {
      order: index + 1,
      id: session.id,
      tax: session.tax ? '(' + session.tax + ')' : '',
      deliveryLabel: deliveryLabel(session.delivery),
      product: session.product,
      seller: session.seller,
      lot: 'Лот: ' + session.lot + '. Обеспечение: ' + session.security + '.',
      hours: session.hours,
      offer: session.offer || 'Нет предложений',
      demand: session.demand || 'Нет заявок',
      sold: session.sold
    };
    row.querySelectorAll('[data-text]').forEach(function (field) {
      field.textContent = text[field.dataset.text];
    });

    const auctionLink = row.querySelector('[data-auction-link]');
    auctionLink.href = auctionUrl(session.id);
    auctionLink.dataset.auctionLink = session.id;

    const badge = row.querySelector('[data-auction-badge]');
    const auctionName = auctionNames[session.auction];
    badge.textContent = session.auction;
    badge.setAttribute('title', auctionName);
    badge.setAttribute('aria-label', session.auction + ' — ' + auctionName);
    badge.classList.toggle('bp-auction-badge--dutch', session.auction === 'ГА');
    badge.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') $(badge).tooltip('hide');
    });

    const favorite = row.querySelector('[data-favorite]');
    updateFavorite(favorite, session);
    favorite.addEventListener('click', function () {
      if (favorites.has(session.id)) favorites.delete(session.id);
      else favorites.add(session.id);

      try {
        localStorage.setItem(storageKey, JSON.stringify([...favorites]));
      } catch (error) {
        // Переключение работает и при недоступном хранилище.
      }

      updateFavorite(favorite, session);
      filterSessions();
      if (row.hidden) filters.elements.view[1].focus();
    });

    list.appendChild(row);
    $(badge).tooltip({ container: 'body', trigger: 'hover focus' });
    return { session, row };
  });

  function filterSessions() {
    const fields = filters.elements;
    const view = fields.view.value;
    const query = search.value.trim().toLocaleLowerCase('ru');
    let visibleCount = 0;

    rows.forEach(function ({ session, row }) {
      const matchesQuery = session.id.includes(query) || session.product.toLocaleLowerCase('ru').includes(query);
      const matchesView = (view !== 'favorites' || favorites.has(session.id)) && (view !== 'bids' || Boolean(session.demand));
      const matchesFilters = (!fields.seller.value || session.seller === fields.seller.value) &&
        (!fields.auction.value || session.auction === fields.auction.value) &&
        (!fields.delivery.value || session.delivery === fields.delivery.value);

      row.hidden = !(matchesQuery && matchesView && matchesFilters);
      if (!row.hidden) visibleCount += 1;
    });

    count.textContent = 'Найдено: ' + visibleCount;
    empty.hidden = visibleCount !== 0;
  }

  filters.addEventListener('change', filterSessions);
  filters.addEventListener('reset', function () {
    window.setTimeout(filterSessions, 0);
  });
  search.addEventListener('input', filterSessions);
  searchForm.addEventListener('submit', function (event) {
    event.preventDefault();
    filterSessions();
  });

  filterSessions();
}());
