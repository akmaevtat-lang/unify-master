import { auctionNames, auctionUrl, deliveryLabel, sessions } from './sessions.js';

const demoBooks = {
  '113694': {
    date: '08.05.2026',
    lotSize: 100,
    priceStep: 6,
    currency: 'RUB',
    settlementDelay: '40 секунд',
    deliveryTerms: 'Железнодорожным транспортом',
    paymentTerms: '100% предоплата',
    offers: [{ lots: 1, price: 11110998 }, { lots: 9, price: 99996 }],
    bids: [{ lots: 1, price: 92598, ownId: 1 }, { lots: 1, price: 9168 }],
    nextOwnId: 2,
    deals: []
  }
};

const modal = document.getElementById('bpAuctionModal');
const pageTitle = document.getElementById('bpAuctionPageTitle');
const sessionId = new URLSearchParams(location.search).get('id');
const openSessions = new WeakMap();
let orderContext = null;
let catalogLink = null;

function formatAmount(amount, currency) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2
  }).format(amount);
}

function setAuctionValues(host, values) {
  host.querySelectorAll('[data-auction-value]').forEach(function (element) {
    element.textContent = values[element.dataset.auctionValue];
  });
}

function renderParams(host, session, book) {
  const params = host.querySelector('[data-auction-params]');
  const values = [
    ['Дата торгов', book && book.date],
    ['Время (МСК)', session.hours],
    ['Размер лота', session.lot],
    ['Шаг торгов', book && formatAmount(book.priceStep, book.currency)],
    ['НДС', session.tax],
    ['Обеспечение', session.security],
    ['Отсрочка сделки', book && book.settlementDelay],
    ['Условия поставки', book && book.deliveryTerms],
    ['Условия оплаты', book && book.paymentTerms]
  ];

  params.replaceChildren();
  values.forEach(function ([label, value]) {
    if (!value) return;
    const name = document.createElement('dt');
    const detail = document.createElement('dd');
    name.textContent = label;
    detail.textContent = value;
    params.append(name, detail);
  });
}

function appendTableRow(body, values, alignRight = []) {
  const row = body.insertRow();
  values.forEach(function (value, index) {
    const cell = row.insertCell();
    cell.textContent = value;
    if (alignRight.includes(index)) cell.className = 'text-right';
  });
  return row;
}

function showTableMessage(body, message, columns) {
  const cell = body.insertRow().insertCell();
  cell.colSpan = columns;
  cell.className = 'text-center g-color-gray-dark-v3 g-py-15';
  cell.textContent = message;
}

function appendBookSummary(body, title, quotes, book) {
  const row = body.insertRow();
  row.className = 'bp-book-summary';
  const header = document.createElement('th');
  header.scope = 'rowgroup';
  header.colSpan = 5;
  const content = document.createElement('div');
  content.className = 'd-flex flex-wrap justify-content-between align-items-center';
  const label = document.createElement('span');
  label.textContent = title;
  const total = document.createElement('span');
  total.className = 'g-font-size-12 g-font-weight-400 g-color-gray-dark-v3';
  if (quotes.length) {
    const lots = quotes.reduce((sum, quote) => sum + quote.lots, 0);
    const amount = quotes.reduce((sum, quote) => sum + quote.lots * quote.price * book.lotSize, 0);
    total.textContent = 'Всего лотов: ' + lots + ' · ' + formatAmount(amount, book.currency);
  }
  content.append(label, total);
  header.appendChild(content);
  row.appendChild(header);
}

function appendOrderArrows(cell, quote) {
  const group = document.createElement('div');
  group.className = 'btn-group btn-group-sm';
  [['raise', 'Повысить цену', 'fa-arrow-up'], ['lower', 'Понизить цену', 'fa-arrow-down']]
    .forEach(function ([action, label, icon]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn u-btn-outline-primary g-px-8';
      button.dataset.orderAction = action;
      button.dataset.ownId = quote.ownId;
      button.title = label;
      button.setAttribute('aria-label', label + ' заявки');
      button.setAttribute('aria-haspopup', 'dialog');
      const arrow = document.createElement('i');
      arrow.className = 'fa ' + icon;
      arrow.setAttribute('aria-hidden', 'true');
      button.appendChild(arrow);
      group.appendChild(button);
    });
  cell.appendChild(group);
}

function appendBookQuotes(body, quotes, book, isOffer, overview) {
  if (!quotes.length) {
    showTableMessage(body, overview || (isOffer ? 'Нет предложений' : 'Нет заявок'), 5);
    return;
  }

  const maxLots = Math.max(...quotes.map(quote => quote.lots));
  quotes.forEach(function (quote, index) {
    const rank = isOffer ? quotes.length - index : index + 1;
    const row = appendTableRow(body, [rank, quote.lots, formatAmount(quote.price, book.currency),
      formatAmount(quote.price * quote.lots * book.lotSize, book.currency), ''], [2, 3, 4]);
    row.className = 'bp-book-quote';
    if (rank === 1) row.classList.add('bp-book-best');
    row.cells[1].className = 'bp-book-volume';
    row.cells[1].style.setProperty('--bp-volume', quote.lots / maxLots * 100 + '%');
    if (quote.ownId) {
      const own = document.createElement('span');
      own.className = 'd-block g-font-size-11 g-font-weight-400 g-color-gray-dark-v3';
      own.textContent = 'Ваша';
      row.cells[0].appendChild(own);
      appendOrderArrows(row.cells[4], quote);
    }
  });
}

function renderOrderBook(host, session, book) {
  const offerRows = host.querySelector('[data-book-offers]');
  const bidRows = host.querySelector('[data-book-bids]');
  const offers = book ? [...book.offers].sort((a, b) => b.price - a.price) : [];
  const bids = book ? [...book.bids].sort((a, b) => b.price - a.price) : [];
  offerRows.replaceChildren();
  bidRows.replaceChildren();
  appendBookSummary(offerRows, 'Предложение', offers, book);
  appendBookQuotes(offerRows, offers, book, true, session.offer);
  appendBookQuotes(bidRows, bids, book, false, session.demand);
  appendBookSummary(bidRows, 'Спрос', bids, book);
}

function renderDeals(host, book) {
  const body = host.querySelector('[data-auction-deal-rows]');
  const summary = host.querySelector('[data-auction-deal-summary]');
  body.replaceChildren();
  summary.textContent = '';

  if (!book) {
    showTableMessage(body, 'Детали сделок для этой сессии недоступны', 5);
    return;
  }

  const lots = book.deals.reduce((total, deal) => total + deal.lots, 0);
  summary.textContent = 'Всего сделок: ' + book.deals.length + ' · Куплено лотов: ' + lots;
  if (!book.deals.length) showTableMessage(body, 'Сделок пока нет', 5);

  book.deals.forEach(function (deal) {
    appendTableRow(body, [deal.time, deal.lots, formatAmount(deal.price, book.currency),
      formatAmount(deal.price * deal.lots * book.lotSize, book.currency), deal.buyer], [1, 2, 3]);
  });
}

function renderAuction(host, session) {
  const book = demoBooks[session.id];
  openSessions.set(host, session);
  setAuctionValues(host, {
    label: auctionNames[session.auction] + ' № ' + session.id,
    delivery: deliveryLabel(session.delivery),
    seller: 'Продавец: ' + session.seller
  });
  renderParams(host, session, book);
  renderOrderBook(host, session, book);
  renderDeals(host, book);
  host.querySelector('[data-auction-buy]').classList.toggle('d-none', !book);
  host.querySelector('[data-order-feedback]').classList.add('d-none');
  host.querySelector('[data-auction-panel]').classList.remove('d-none');
}

if (modal) {
  const host = modal.querySelector('[data-auction-content]');
  document.addEventListener('click', function (event) {
    const link = event.target.closest('[data-auction-link]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey || !host.querySelector('[data-auction-panel]')) return;

    const session = sessions.find(item => item.id === link.dataset.auctionLink);
    if (!session) return;
    event.preventDefault();
    renderAuction(host, session);
    document.getElementById('bpAuctionModalTitle').textContent = session.product;
    modal.querySelector('[data-auction-detached]').href = auctionUrl(session.id);
    catalogLink = link;
    $(modal).modal('show');
  });
  $(modal).on('hidden.bs.modal', function () {
    if (!orderContext && catalogLink) catalogLink.focus();
  });
}

function readOrder(form, book) {
  const lots = form.elements.lots.valueAsNumber;
  const rawPrice = form.elements.price.value.trim().replace(/\s/g, '').replace(',', '.');
  const price = /^\d+(?:\.\d{1,2})?$/.test(rawPrice) ? Number(rawPrice) : NaN;
  const amount = lots * price * book.lotSize;
  return Number.isSafeInteger(lots) && lots > 0 && price > 0 && amount <= Number.MAX_SAFE_INTEGER / 100
    ? { lots, price, amount } : null;
}

function updateOrderTotal(form) {
  const order = readOrder(form, orderContext.book);
  form.querySelector('[data-order-total]').textContent = order
    ? 'Сумма: ' + formatAmount(order.amount, orderContext.book.currency) : '';
  return order;
}

function openOrder(button, dialog, host, session, book, quote) {
  const form = dialog.querySelector('[data-order-form]');
  const fromCatalog = Boolean(modal && modal.contains(host) && modal.classList.contains('show'));
  orderContext = { host, session, book, quote, button, fromCatalog, scrollTop: fromCatalog ? modal.scrollTop : 0 };
  form.reset();
  form.elements.price.setCustomValidity('');
  form.querySelector('[data-order-price-label]').textContent = 'Цена за 1 т, ' + (book.currency === 'RUB' ? '₽' : book.currency);

  if (quote) {
    const step = button.dataset.orderAction === 'raise' ? book.priceStep : -book.priceStep;
    const price = Math.round((quote.price + step) * 100) / 100;
    form.elements.lots.value = quote.lots;
    form.elements.price.value = price > 0 ? String(price).replace('.', ',') : '';
  }
  updateOrderTotal(form);

  $(dialog).one('shown.bs.modal', function () { form.elements.lots.focus(); });
  $(dialog).one('hidden.bs.modal', function () {
    const context = orderContext;
    orderContext = null;

    if (context.fromCatalog) {
      $(modal).one('shown.bs.modal', function () {
        modal.scrollTop = context.scrollTop;
        context.button.focus({ preventScroll: true });
      }).modal('show');
    } else {
      context.button.focus();
    }
  });

  if (fromCatalog) {
    $(modal).one('hidden.bs.modal', function () { $(dialog).modal('show'); }).modal('hide');
  } else {
    $(dialog).modal('show');
  }
}

document.addEventListener('click', function (event) {
  const button = event.target.closest('[data-order-action]');
  if (!button || orderContext) return;
  const host = button.closest('[data-auction-content]');
  const session = openSessions.get(host);
  const dialog = document.getElementById('bpOrderModal');
  const book = session && demoBooks[session.id];
  if (!dialog || !book) return;

  const quote = book.bids.find(item => item.ownId === Number(button.dataset.ownId));
  if (button.dataset.orderAction !== 'new' && !quote) return;
  openOrder(button, dialog, host, session, book, quote);
});

document.addEventListener('input', function (event) {
  const form = event.target.closest('[data-order-form]');
  if (!form || !orderContext) return;
  form.elements.price.setCustomValidity('');
  updateOrderTotal(form);
});

document.addEventListener('submit', function (event) {
  const form = event.target;
  if (!form.matches('[data-order-form]')) return;
  event.preventDefault();
  if (!orderContext) return;

  const { book, host, session, quote } = orderContext;
  const order = updateOrderTotal(form);
  if (!order) {
    form.elements.price.setCustomValidity('Введите положительную цену с точностью до двух знаков после запятой.');
    form.elements.price.reportValidity();
    return;
  }

  if (quote) {
    quote.lots = order.lots;
    quote.price = order.price;
  } else {
    book.bids.push({ lots: order.lots, price: order.price, ownId: book.nextOwnId++ });
  }
  renderOrderBook(host, session, book);
  if (quote) {
    const action = orderContext.button.dataset.orderAction;
    orderContext.button = host.querySelector('[data-own-id="' + quote.ownId + '"][data-order-action="' + action + '"]');
  }
  const feedback = host.querySelector('[data-order-feedback]');
  feedback.textContent = quote ? 'Демо-заявка обновлена.' : 'Демо-заявка добавлена в стакан.';
  feedback.classList.remove('d-none');
  $('#bpOrderModal').modal('hide');
});

if (pageTitle) {
  const session = sessionId === null ? sessions[0] : sessions.find(item => item.id === sessionId);
  if (session) {
    pageTitle.textContent = session.product;
    document.title = session.product + ' · сессия № ' + session.id + ' | Биржевые продукты';
    document.addEventListener('include:loaded', function (event) {
      if (event.detail.matches('[data-auction-content]')) renderAuction(event.detail, session);
    });
  } else {
    document.getElementById('bpAuctionNotFound').classList.remove('d-none');
  }
}
