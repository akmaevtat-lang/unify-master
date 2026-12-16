// В модальном окне приглашения пользователей. При выбори роли специалиста
// Обработчик изменения состояния чекбокса роли специалиста

function updateRoleCard(roleCheckbox) {
    const roleCard = roleCheckbox.closest('[data-role-card]');

    if (!roleCard) {
        return;
    }

    roleCard.classList.toggle(
        'g-bg-primary-opacity-0_1',
        roleCheckbox.checked
    );

    roleCard.classList.toggle(
        'g-brd-primary',
        roleCheckbox.checked
    );

    roleCard.classList.toggle(
        'g-bg-white',
        !roleCheckbox.checked
    );

    roleCard.classList.toggle(
        'g-brd-gray-light-v4',
        !roleCheckbox.checked
    );
}

function updateSpecialistAccess(inviteForm) {
    const specialistRole = inviteForm.querySelector(
        '[data-specialist-role]'
    );

    const specialistAccess = inviteForm.querySelector(
        '[data-specialist-access]'
    );

    if (!specialistRole || !specialistAccess) {
        return;
    }

    specialistAccess.classList.toggle(
        'd-none',
        !specialistRole.checked
    );
}

// Копирование ссылки приглашения в буфер обмена

function updateInviteSubmit(inviteForm) {
    const submitButton = inviteForm.querySelector(
        '[data-invite-submit]'
    );

    if (!submitButton) {
        return;
    }

    const requiredFields = inviteForm.querySelectorAll(
        '[required]'
    );

    const requiredFieldsValid = Array.from(requiredFields).every(
        function (field) {
            return field.checkValidity();
        }
    );

    const roleSelected = Boolean(
        inviteForm.querySelector(
            '[data-role-card] input[type="checkbox"]:checked'
        )
    );

    submitButton.disabled = !(
        requiredFieldsValid &&
        roleSelected
    );
}

document.addEventListener('change', function (event) {
    const roleCheckbox = event.target.closest(
        '[data-role-card] input[type="checkbox"]'
    );

    if (!roleCheckbox) {
        return;
    }

    const inviteForm = roleCheckbox.closest('form');

    if (!inviteForm) {
        return;
    }

    const roleCheckboxes = inviteForm.querySelectorAll(
        '[data-role-card] input[type="checkbox"]'
    );

    const observerRole = inviteForm.querySelector(
        '[data-observer-role]'
    );

    if (roleCheckbox === observerRole && observerRole.checked) {
        roleCheckboxes.forEach(function (checkbox) {
            if (checkbox !== observerRole) {
                checkbox.checked = false;
            }
        });
    } else if (
        roleCheckbox.checked &&
        observerRole &&
        observerRole.checked
    ) {
        observerRole.checked = false;
    }

    roleCheckboxes.forEach(function (checkbox) {
        updateRoleCard(checkbox);
    });


    updateSpecialistAccess(inviteForm);
    updateInviteSubmit(inviteForm);
});

document.addEventListener('input', function (event) {
    const inviteForm = event.target.closest(
        '#employeesInviteEmailForm'
    );

    if (!inviteForm) {
        return;
    }

    updateInviteSubmit(inviteForm);
});

function copyInviteLink(inviteLink) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(inviteLink.value);
  }

  inviteLink.select();
  inviteLink.setSelectionRange(0, inviteLink.value.length);

  const copied = document.execCommand('copy');

  inviteLink.setSelectionRange(0, 0);

  if (copied) {
    return Promise.resolve();
  }

  return Promise.reject(
    new Error('Не удалось скопировать ссылку')
  );
}

document.addEventListener('click', function (event) {
  const copyButton = event.target.closest(
    '[data-copy-invite-link]'
  );

  if (!copyButton) {
    return;
  }

  const linkPane = copyButton.closest('#inviteLinkPane');

  if (!linkPane) {
    return;
  }

  const inviteLink = linkPane.querySelector(
    '[data-invite-link]'
  );

  if (!inviteLink) {
    return;
  }

  copyInviteLink(inviteLink)
    .then(function () {
      const icon = copyButton.querySelector('.fa');

      if (!icon) {
        return;
      }

      icon.classList.remove('fa-copy');
      icon.classList.add('fa-check');

      window.setTimeout(function () {
        icon.classList.remove('fa-check');
        icon.classList.add('fa-copy');
      }, 1500);
    })
    .catch(function (error) {
      console.error(error);
    });
});