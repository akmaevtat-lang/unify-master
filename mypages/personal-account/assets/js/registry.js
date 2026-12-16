document.addEventListener('change', function (event) {
  const statusCheckbox = event.target.closest(
    '[data-company-favorite], [data-company-unreliable]'
  );

  if (!statusCheckbox) {
    return;
  }

  const companyRow = statusCheckbox.closest('tr');

  if (!companyRow) {
    return;
  }

  const registryFilter = document.body.getAttribute('data-registry-filter');
  const favoriteCheckbox = companyRow.querySelector('input[data-company-favorite]');
  const unreliableCheckbox = companyRow.querySelector('input[data-company-unreliable]');

  if (companyRow.hasAttribute('data-registry-invited') &&
      !saveInvitedCompanyMarks(companyRow, favoriteCheckbox.checked, unreliableCheckbox.checked)) {
    favoriteCheckbox.checked = companyRow.getAttribute('data-company-favorite') === 'true';
    unreliableCheckbox.checked = companyRow.getAttribute('data-company-unreliable') === 'true';
    return;
  }
  if (!companyRow.hasAttribute('data-registry-invited')) {
    try {
      saveRegisteredCompanyMarks(companyRow, {
        favorite: favoriteCheckbox.checked,
        unreliable: unreliableCheckbox.checked
      });
    } catch (error) {
      showRegistryInvitationFeedback('Не удалось сохранить отметки в браузере.');
    }
  }

  companyRow.setAttribute('data-company-favorite', String(favoriteCheckbox.checked));
  companyRow.setAttribute('data-company-unreliable', String(unreliableCheckbox.checked));
  companyRow.classList.toggle(
    'd-none',
    (registryFilter === 'favorite' && !favoriteCheckbox.checked) ||
    (registryFilter === 'unreliable' && !unreliableCheckbox.checked)
  );

  if (statusCheckbox.matches('[data-company-favorite]')) {
    const favoriteIndicator = companyRow.querySelector(
      '[data-favorite-indicator]'
    );

    const favoriteLabel = companyRow.querySelector(
      '[data-favorite-label]'
    );

    if (favoriteIndicator) {
      favoriteIndicator.classList.toggle(
        'd-none',
        !statusCheckbox.checked
      );
    }

    if (favoriteLabel) {
      favoriteLabel.classList.toggle(
        'd-none',
        !statusCheckbox.checked
      );
    }
  }

  if (statusCheckbox.matches('[data-company-unreliable]')) {
    const unreliableIndicator = companyRow.querySelector(
      '[data-unreliable-indicator]'
    );

    const unreliableLabel = companyRow.querySelector(
      '[data-unreliable-label]'
    );

    if (unreliableIndicator) {
      unreliableIndicator.classList.toggle(
        'd-none',
        !statusCheckbox.checked
      );
    }

    if (unreliableLabel) {
      unreliableLabel.classList.toggle(
        'd-none',
        !statusCheckbox.checked
      );
    }
  }
  applyRegistryFilters();
});

var registryAppliedFilters = { type: [], sells: [], buys: [], region: [], favorite: false, unreliable: false };

function updateRegistryFilterBadge() {
  const count = ['type', 'sells', 'buys', 'region'].filter(function (key) {
    return registryAppliedFilters[key].length > 0;
  }).length + Number(registryAppliedFilters.favorite) + Number(registryAppliedFilters.unreliable);

  document.querySelectorAll('[data-registry-filter-count]').forEach(function (badge) {
    badge.textContent = count ? String(count) : '';
    badge.classList.toggle('d-none', count === 0);
    badge.setAttribute('aria-label', 'Применено условий фильтра: ' + count);
  });
}

function applyRegistryFilters() {
  updateRegistryFilterBadge();
  const tab = document.body.getAttribute('data-registry-filter');
  const query = (document.getElementById('registrySearch') || {}).value || '';
  let visibleCount = 0;

  document.querySelectorAll('tr[data-company-name]').forEach(function (row) {
    const favorite = row.getAttribute('data-company-favorite') === 'true';
    const unreliable = row.getAttribute('data-company-unreliable') === 'true';
    const invited = row.hasAttribute('data-registry-invited');
    const searchText = row.getAttribute('data-company-name') + ' ' + row.getAttribute('data-company-inn');
    let visible = searchText.toLocaleLowerCase('ru').includes(query.trim().toLocaleLowerCase('ru'));

    visible = visible && (tab !== 'favorite' || favorite) && (tab !== 'unreliable' || unreliable);
    visible = visible && (tab !== 'invited' || invited);
    visible = visible && (tab !== null || !invited);
    visible = visible && (!registryAppliedFilters.favorite || favorite);
    visible = visible && (!registryAppliedFilters.unreliable || unreliable);

    ['type', 'sells', 'buys', 'region'].forEach(function (key) {
      const selected = registryAppliedFilters[key];
      const values = (row.getAttribute('data-company-' + key) || '').split(',').map(function (value) {
        return value.trim();
      });
      visible = visible && (!selected.length || selected.some(function (value) {
        return values.includes(value);
      }));
    });

    row.classList.toggle('d-none', !visible);
    if (visible) visibleCount += 1;
  });

  const emptyMessage = document.querySelector('[data-registry-empty]');
  if (emptyMessage) {
    const hasInvitations = document.querySelector('[data-registry-invited]');
    emptyMessage.textContent = tab === 'invited' && !hasInvitations
      ? 'Приглашённых компаний пока нет.'
      : 'Компании не найдены. Измените условия поиска или сбросьте фильтр.';
    emptyMessage.classList.toggle('d-none', visibleCount !== 0);
  }
}

document.addEventListener('include:loaded', applyRegistryFilters);

// Тот же тег Unify, что используется в разделе «Деятельность компании».
function styleRegistrySelectTags(select) {
  $(select).next('.chosen-container').find('.search-choice').addClass(
    'u-tags-v1 d-inline-flex align-items-center g-bg-gray-light-v5 ' +
    'g-color-main g-brd-none g-rounded-6 g-font-size-13 ' +
    'g-mr-5 g-my-3 g-pl-8 g-pr-25 g-py-4 g-box-shadow-none g-line-height-1_6'
  );
}

$(document).on('change chosen:updated', '#registryFilterForm [data-registry-select]', function () {
  styleRegistrySelectTags(this);
});

$(document).on('shown.bs.modal', '#registryFilterModal', function () {
  $(this).find('[data-registry-select]').each(function () {
    if (!$(this).data('chosen')) {
      $(this).chosen({
        width: '100%',
        inherit_select_classes: true,
        placeholder_text_multiple: 'По умолчанию все',
        no_results_text: 'Не найдено',
        search_contains: true
      });
    }
    styleRegistrySelectTags(this);
  });
});

document.addEventListener('submit', function (event) {
  const form = event.target;
  if (form.id === 'registryFilterForm') {
    event.preventDefault();
    ['type', 'sells', 'buys', 'region'].forEach(function (key) {
      registryAppliedFilters[key] = Array.from(form.elements[key].selectedOptions).map(function (option) {
        return option.value;
      });
    });
    registryAppliedFilters.favorite = form.elements.favorite.checked;
    registryAppliedFilters.unreliable = form.elements.unreliable.checked;
    applyRegistryFilters();
    $('#registryFilterModal').modal('hide');
  } else if (form.querySelector('#registrySearch')) {
    event.preventDefault();
    applyRegistryFilters();
  }
});

document.addEventListener('input', function (event) {
  if (event.target.id === 'registrySearch') applyRegistryFilters();
});

document.addEventListener('reset', function (event) {
  if (event.target.id !== 'registryFilterForm') return;
  registryAppliedFilters = { type: [], sells: [], buys: [], region: [], favorite: false, unreliable: false };
  window.setTimeout(function () {
    $('#registryFilterForm [data-registry-select]').trigger('chosen:updated');
    applyRegistryFilters();
  }, 0);
});

const registryInvitationsKey = 'personal-account.registry-invitations.v1';
const registryCompanyMarksKey = 'personal-account.registry-company-marks.v1';
const registryNoteKeyPrefix = 'personal-account.registry-note.v1.';

function getRegistryNoteKey(input) {
  const row = input.closest('tr[data-company-inn]');
  return registryNoteKeyPrefix + row.dataset.companyInn + '.' + input.dataset.registryNote;
}

function showRegistryNoteError(message) {
  const output = document.querySelector('[data-registry-note-error]');
  if (!output) return;
  output.textContent = message;
  output.classList.toggle('d-none', !message);
}

function loadRegistryNote(input) {
  try {
    input.value = localStorage.getItem(getRegistryNoteKey(input)) || '';
  } catch (error) {
    showRegistryNoteError('Не удалось загрузить заметки из хранилища браузера.');
  }
}

document.addEventListener('input', function (event) {
  const input = event.target;
  if (!input.matches('[data-registry-note]')) return;

  try {
    const key = getRegistryNoteKey(input);
    if (input.value.trim()) localStorage.setItem(key, input.value);
    else localStorage.removeItem(key);
    showRegistryNoteError('');
  } catch (error) {
    showRegistryNoteError('Не удалось сохранить заметку в этом браузере.');
  }
});

function readRegisteredCompanyMarks() {
  return JSON.parse(localStorage.getItem(registryCompanyMarksKey) || '{}');
}

function applyRegisteredCompanyMarks(row, marks) {
  if (!marks) return;
  ['favorite', 'unreliable'].forEach(function (key) {
    row.setAttribute('data-company-' + key, String(marks[key]));
    const input = row.querySelector('input[data-company-' + key + ']');
    if (input) input.checked = marks[key];
    row.querySelectorAll('[data-' + key + '-indicator], [data-' + key + '-label]').forEach(function (element) {
      element.classList.toggle('d-none', !marks[key]);
    });
  });
}

function saveRegisteredCompanyMarks(row, marks) {
  const saved = readRegisteredCompanyMarks();
  saved[row.dataset.companyInn] = marks;
  localStorage.setItem(registryCompanyMarksKey, JSON.stringify(saved));
  applyRegisteredCompanyMarks(row, marks);
}

function readRegistryInvitations() {
  return JSON.parse(localStorage.getItem(registryInvitationsKey) || '[]');
}

function writeRegistryInvitations(companies) {
  localStorage.setItem(registryInvitationsKey, JSON.stringify(companies));
}

function invitationDraftUrl(company) {
  const recipient = encodeURIComponent(company.email).replace(/%40/g, '@');
  const subject = encodeURIComponent('Приглашение на площадку «Онлайнконтракт»');
  const body = encodeURIComponent('Здравствуйте!\r\n\r\nПриглашаем вашу компанию зарегистрироваться на площадке «Онлайнконтракт»: https://www.onlinecontract.ru/');
  return 'mailto:' + recipient + '?subject=' + subject + '&body=' + body;
}

function showRegistryInvitationFeedback(message, company) {
  const feedback = document.querySelector('[data-registry-invitation-feedback]');
  if (!feedback) return;

  feedback.querySelector('[data-registry-invitation-message]').textContent = message;
  const link = feedback.querySelector('[data-registry-email-draft]');
  if (company) link.href = invitationDraftUrl(company);
  else link.removeAttribute('href');
  link.classList.toggle('d-none', !company);
  feedback.classList.remove('d-none');
}

function showRegistryFormMessage(container, selector, message) {
  const output = container.querySelector(selector);
  output.textContent = message;
  output.classList.toggle('d-none', !message);
}

function renderRegistryInvitations() {
  const list = document.querySelector('[data-registry-company-list]');
  if (!list) return;

  let companies;
  try {
    companies = readRegistryInvitations();
  } catch (error) {
    showRegistryInvitationFeedback('Не удалось загрузить приглашённые компании из хранилища браузера.');
    return;
  }

  list.querySelectorAll('[data-registry-invited]').forEach(function (row) {
    row.remove();
  });
  companies.forEach(function (company) {
    const row = list.insertRow();
    row.dataset.include = '../partials/registry-company-row.html';
    row.dataset.registryInvited = '';
    row.dataset.companyName = company.name;
    row.dataset.companyInn = company.inn;
    row.dataset.companyType = company.type || '';
    row.dataset.companyRegion = '—';
    row.dataset.companyFavorite = String(company.favorite);
    row.dataset.companyUnreliable = String(company.unreliable);
    row.dataset.invitationDraft = invitationDraftUrl(company);
    row.dispatchEvent(new CustomEvent('include:request', { bubbles: true }));
  });
  applyRegistryFilters();
}

document.addEventListener('include:loaded', function (event) {
  const element = event.detail;
  if (!element || !element.isConnected) return;
  if (element.matches('tr[data-company-inn]')) {
    element.querySelectorAll('[data-registry-note]').forEach(function (input) {
      input.setAttribute('aria-label', input.getAttribute('aria-label') + ' — ' + element.dataset.companyName);
      loadRegistryNote(input);
    });
  }
  if (element.querySelector('[data-registry-company-list]')) {
    renderRegistryInvitations();
    const form = document.getElementById('registryAddCompanyForm');
    if (form && form.elements.inn.value) refreshRegistryLookup(form);
  }
  if (!element.hasAttribute('data-registry-invited')) {
    if (element.matches('tr[data-company-inn]')) {
      try {
        applyRegisteredCompanyMarks(element, readRegisteredCompanyMarks()[element.dataset.companyInn]);
        applyRegistryFilters();
      } catch (error) {
        showRegistryInvitationFeedback('Не удалось загрузить сохранённые отметки.');
      }
    }
    return;
  }

  element.querySelector('[data-company-name-output]').removeAttribute('href');
  element.querySelector('[data-company-logo-output]').classList.add('d-none');
  const placeholder = element.querySelector('[data-registry-company-placeholder]');
  placeholder.classList.replace('d-none', 'd-flex');
  element.querySelectorAll('[data-registry-invited-indicator], [data-registry-invited-actions]').forEach(function (item) {
    item.classList.remove('d-none');
  });
  element.querySelector('[data-registry-invitation-draft]').href = element.dataset.invitationDraft;
});

window.addEventListener('storage', function (event) {
  if (event.key === registryInvitationsKey || event.key === null) renderRegistryInvitations();
  if (event.key !== null && !event.key.startsWith(registryNoteKeyPrefix)) return;
  document.querySelectorAll('[data-registry-note]').forEach(function (input) {
    if (input !== document.activeElement && (event.key === null || event.key === getRegistryNoteKey(input))) {
      loadRegistryNote(input);
    }
  });
});

function saveInvitedCompanyMarks(row, favorite, unreliable) {
  try {
    const companies = readRegistryInvitations();
    const company = companies.find(function (item) { return item.inn === row.dataset.companyInn; });
    if (!company) {
      renderRegistryInvitations();
      return false;
    }

    company.favorite = favorite;
    company.unreliable = unreliable;
    writeRegistryInvitations(companies);
    return true;
  } catch (error) {
    showRegistryInvitationFeedback('Не удалось сохранить отметки в браузере.');
    return false;
  }
}

function findRegisteredCompany(inn) {
  return Array.from(document.querySelectorAll('tr[data-company-inn]:not([data-registry-invited])'))
    .find(function (row) { return row.dataset.companyInn === inn; });
}

function refreshRegistryLookup(form) {
  const fields = form.elements;
  const inn = fields.inn.value;
  const details = form.querySelector('[data-registry-company-fields]');
  const newFields = form.querySelector('[data-registry-new-company-fields]');
  const lookup = form.querySelector('[data-registry-lookup]');
  const status = form.querySelector('[data-registry-lookup-status]');
  const facts = form.querySelector('[data-registry-lookup-details]');
  const submit = form.querySelector('[type="submit"]');
  const ready = fields.inn.validity.valid && Boolean(document.querySelector('[data-registry-company-list]'));

  details.disabled = true;
  details.classList.add('d-none');
  lookup.classList.add('d-none');
  submit.disabled = true;
  submit.textContent = 'Добавить';
  showRegistryFormMessage(form, '[data-registry-add-error]', '');
  if (!ready) {
    delete form.dataset.lookupInn;
    return;
  }

  try {
    const registered = findRegisteredCompany(inn);
    const invited = readRegistryInvitations().find(function (company) { return company.inn === inn; });
    const existing = registered || invited;
    const name = registered ? registered.dataset.companyName : invited && invited.name;

    if (form.dataset.lookupInn !== inn) {
      const savedMarks = registered && readRegisteredCompanyMarks()[inn];
      fields.companyName.value = name || '';
      fields.favorite.checked = registered
        ? (savedMarks ? savedMarks.favorite : registered.dataset.companyFavorite === 'true')
        : Boolean(invited && invited.favorite);
      fields.unreliable.checked = registered
        ? (savedMarks ? savedMarks.unreliable : registered.dataset.companyUnreliable === 'true')
        : Boolean(invited && invited.unreliable);
    }

    fields.companyName.readOnly = Boolean(existing);
    newFields.disabled = Boolean(existing);
    newFields.classList.toggle('d-none', Boolean(existing));
    status.textContent = registered ? 'Компания есть в реестре'
      : invited ? 'Компания уже в списке приглашённых' : 'Компании пока нет в реестре';
    facts.replaceChildren();
    if (existing) {
      const values = ['Наименование: ' + name, 'ИНН: ' + inn];
      if (registered && registered.dataset.companyRegion) values.push('Регион: ' + registered.dataset.companyRegion);
      values.forEach(function (value) {
        const item = document.createElement('li');
        item.textContent = value;
        facts.appendChild(item);
      });
    }
    facts.classList.toggle('d-none', !existing);
    lookup.classList.remove('d-none');
    details.disabled = false;
    details.classList.remove('d-none');
    submit.disabled = false;
    if (existing) submit.textContent = 'Сохранить отметки';
    form.dataset.lookupInn = inn;
  } catch (error) {
    showRegistryFormMessage(form, '[data-registry-add-error]', 'Хранилище браузера недоступно.');
  }
}

document.addEventListener('input', function (event) {
  if (event.target.id !== 'registryCompanyInn') return;
  refreshRegistryLookup(event.target.form);
});

$(document).on('hidden.bs.modal', '#registryAddCompanyModal', function () {
  const form = this.querySelector('form');
  form.reset();
  refreshRegistryLookup(form);
});

document.addEventListener('submit', function (event) {
  const form = event.target;
  if (form.id !== 'registryAddCompanyForm') return;
  event.preventDefault();

  if (!document.querySelector('[data-registry-company-list]')) {
    showRegistryFormMessage(form, '[data-registry-add-error]', 'Дождитесь загрузки реестра и повторите попытку.');
    return;
  }

  const fields = form.elements;
  const company = {
    name: fields.companyName.value.trim(),
    inn: fields.inn.value,
    phone: fields.phone.value.trim(),
    email: fields.email.value.trim(),
    activity: fields.activity.value.trim(),
    type: fields.companyType.value,
    favorite: fields.favorite.checked,
    unreliable: fields.unreliable.checked
  };

  try {
    const companies = readRegistryInvitations();
    const registered = findRegisteredCompany(company.inn);
    const invited = companies.find(function (item) { return item.inn === company.inn; });
    if (registered) {
      saveRegisteredCompanyMarks(registered, { favorite: company.favorite, unreliable: company.unreliable });
    } else if (invited) {
      invited.favorite = company.favorite;
      invited.unreliable = company.unreliable;
      writeRegistryInvitations(companies);
    } else {
      if (fields.companyName.readOnly || !form.reportValidity()) {
        delete form.dataset.lookupInn;
        refreshRegistryLookup(form);
        return;
      }
      writeRegistryInvitations([company].concat(companies));
    }
    renderRegistryInvitations();
    if (registered || invited) showRegistryInvitationFeedback('Отметки компании сохранены.');
    else showRegistryInvitationFeedback('Компания добавлена на вкладку «Не зарегистрированные».', company);
  } catch (error) {
    showRegistryFormMessage(form, '[data-registry-add-error]', 'Не удалось сохранить компанию в браузере.');
    return;
  }

  $('#registryAddCompanyModal').modal('hide');
});

$(document).on('show.bs.modal', '#registryRemoveInvitedModal', function (event) {
  const row = event.relatedTarget && event.relatedTarget.closest('[data-registry-invited]');
  if (!row) {
    event.preventDefault();
    return;
  }
  this.dataset.companyInn = row.dataset.companyInn;
  this.querySelector('[data-registry-remove-name]').textContent = row.dataset.companyName;
  showRegistryFormMessage(this, '[data-registry-remove-error]', '');
});

$(document).on('click', '[data-registry-remove-confirm]', function () {
  const modal = this.closest('#registryRemoveInvitedModal');
  try {
    const companies = readRegistryInvitations();
    writeRegistryInvitations(companies.filter(function (company) {
      return company.inn !== modal.dataset.companyInn;
    }));
  } catch (error) {
    showRegistryFormMessage(modal, '[data-registry-remove-error]', 'Не удалось удалить компанию из хранилища браузера.');
    return;
  }
  renderRegistryInvitations();
  showRegistryInvitationFeedback('Компания удалена из списка приглашённых.');
  $(modal).modal('hide');
});
