document.addEventListener('DOMContentLoaded', function () {
  let contacts = [];
  let draftContacts = [];
  let initialized = false;

  function initializeContacts() {
    const list = document.querySelector('[data-company-contacts-list]');
    const modal = document.getElementById('companyContactsModal');

    if (initialized || !list || !modal) {
      return;
    }

    contacts = Array.prototype.map.call(list.querySelectorAll('[data-contact-id]'), function (item) {
      return {
        id: item.getAttribute('data-contact-id'),
        name: item.getAttribute('data-contact-name'),
        position: item.getAttribute('data-contact-position'),
        email: item.getAttribute('data-contact-email'),
        phone: item.getAttribute('data-contact-phone'),
        avatar: item.getAttribute('data-contact-avatar') || '',
        source: item.getAttribute('data-contact-source') || 'manual'
      };
    });

    initialized = true;
    renderContacts();
  }

  function escapeHtml(value) {
    const element = document.createElement('div');
    element.textContent = value || '';
    return element.innerHTML;
  }

  function phoneHref(phone) {
    return (phone || '').replace(/[^+\d]/g, '');
  }

  function contactAvatar(contact, size) {
    const avatar = contact.avatar || '../assets/img/user-avatar.png';

    return '<img class="g-width-' + size + ' g-height-' + size + ' rounded-circle g-mr-12 flex-shrink-0" src="' +
      escapeHtml(avatar) + '" alt="">';
  }

  function renderContacts() {
    const list = document.querySelector('[data-company-contacts-list]');
    const empty = document.querySelector('[data-company-contacts-empty]');

    if (!list || !empty) {
      return;
    }

    list.innerHTML = contacts.map(function (contact) {
      return '<div class="d-flex align-items-center g-py-6">' +
        contactAvatar(contact, 45) +
        '<div class="flex-grow-1">' +
          '<h3 class="g-font-size-14 g-font-weight-500 g-color-gray-dark-v2 g-mb-2">' + escapeHtml(contact.name) + '</h3>' +
          '<p class="g-color-gray-dark-v3 g-font-size-12 mb-0">' +
            (contact.position ? '<span>' + escapeHtml(contact.position) + '</span><span class="g-mx-3">•</span>' : '') +
            '<a class="g-color-gray-dark-v3" href="mailto:' + escapeHtml(contact.email) + '">' + escapeHtml(contact.email) + '</a>' +
            '<span class="g-mx-3">•</span>' +
            '<a class="g-color-gray-dark-v3" href="tel:' + phoneHref(contact.phone) + '">' + escapeHtml(contact.phone) + '</a>' +
          '</p>' +
        '</div>' +
        '<button class="btn btn-link g-color-gray-light-v1 g-pa-5 g-ml-10" type="button" aria-label="Написать ' +
          escapeHtml(contact.name) + '"><i class="fa fa-comment g-font-size-18" aria-hidden="true"></i></button>' +
      '</div>';
    }).join('');

    empty.classList.toggle('d-none', contacts.length !== 0);
  }

  function renderDraftContacts() {
    const list = document.querySelector('[data-company-contacts-selected]');
    const empty = document.querySelector('[data-company-contacts-selected-empty]');

    if (!list || !empty) {
      return;
    }

    list.innerHTML = draftContacts.map(function (contact) {
      return '<div class="d-flex align-items-center g-py-8" data-draft-contact-id="' + escapeHtml(contact.id) + '">' +
        contactAvatar(contact, 40) +
        '<div class="flex-grow-1">' +
          '<strong class="d-block g-font-size-14 g-font-weight-500 g-mb-2">' + escapeHtml(contact.name) + '</strong>' +
          '<span class="d-block g-color-gray-light-v1 g-font-size-12">' +
            [contact.position, contact.email, contact.phone].filter(Boolean).map(escapeHtml).join(' · ') + '</span>' +
        '</div>' +
        '<button class="btn btn-link g-color-red g-pa-5 g-ml-10" type="button" data-company-contact-remove="' +
          escapeHtml(contact.id) + '" aria-label="Удалить контакт ' + escapeHtml(contact.name) + '">' +
          '<i class="fa fa-trash-o" aria-hidden="true"></i></button>' +
      '</div>';
    }).join('');

    empty.classList.toggle('d-none', draftContacts.length !== 0);
  }

  function addDraftContact(contact) {
    const alreadyAdded = draftContacts.some(function (item) {
      return item.id === contact.id;
    });

    if (!alreadyAdded) {
      draftContacts.push(contact);
      renderDraftContacts();
    }
  }

  document.addEventListener('include:loaded', initializeContacts);
  initializeContacts();

  $(document).on('show.bs.modal', '#companyContactsModal', function () {
    initializeContacts();
    draftContacts = contacts.map(function (contact) {
      return Object.assign({}, contact);
    });
    renderDraftContacts();
  });

  document.addEventListener('click', function (event) {
    const addEmployeeButton = event.target.closest('[data-company-contact-add-employee]');
    const removeButton = event.target.closest('[data-company-contact-remove]');
    const clearButton = event.target.closest('[data-company-contacts-clear]');
    const saveButton = event.target.closest('[data-company-contacts-save]');

    if (addEmployeeButton) {
      const select = document.querySelector('[data-company-contact-employee]');
      const option = select && select.options[select.selectedIndex];

      if (option) {
        addDraftContact({
          id: option.value,
          name: option.getAttribute('data-name'),
          position: option.getAttribute('data-position'),
          email: option.getAttribute('data-email'),
          phone: option.getAttribute('data-phone'),
          avatar: option.getAttribute('data-avatar') || '',
          source: 'employee'
        });
      }
    }

    if (removeButton) {
      const contactId = removeButton.getAttribute('data-company-contact-remove');
      draftContacts = draftContacts.filter(function (contact) {
        return contact.id !== contactId;
      });
      renderDraftContacts();
    }

    if (clearButton) {
      draftContacts = [];
      renderDraftContacts();
    }

    if (saveButton) {
      contacts = draftContacts.map(function (contact) {
        return Object.assign({}, contact);
      });
      renderContacts();
      $('#companyContactsModal').modal('hide');
    }
  });

  document.addEventListener('submit', function (event) {
    const form = event.target.closest('[data-company-contact-manual-form]');

    if (!form) {
      return;
    }

    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const formData = new FormData(form);
    addDraftContact({
      id: 'manual-' + Date.now(),
      name: formData.get('fullName').trim(),
      position: formData.get('position').trim(),
      email: formData.get('email').trim(),
      phone: formData.get('phone').trim(),
      avatar: '../assets/img/user-avatar.png',
      source: 'manual'
    });
    form.reset();
  });
});
