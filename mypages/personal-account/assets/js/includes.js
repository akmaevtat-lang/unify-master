document.addEventListener('DOMContentLoaded', function () {
  const includeElements = document.querySelectorAll('[data-include]');

  includeElements.forEach(function (element) {
    loadInclude(element);
  });

  document.addEventListener('include:request', function (event) {
    if (event.target.matches('[data-include]')) loadInclude(event.target);
  });
  
  function loadInclude(element, inheritedActiveItem) {
    const filePath = element.getAttribute('data-include');

    const activeItem =
      element.getAttribute('data-active-item') || inheritedActiveItem;

    // Общие HTML-фрагменты активно меняются во время разработки.
    // Не используем сохранённую браузером версию, чтобы ссылки и разметка
    // partial-файлов обновлялись сразу после перезагрузки страницы.
    fetch(filePath, { cache: 'no-store' })
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Не удалось загрузить: ' + filePath);
        }

        return response.text();
      })
      .then(function (html) {
        element.innerHTML = html;

        if (element.hasAttribute('data-resolve-include-urls')) {
          const includeUrl = new URL(filePath, document.baseURI);
          element.querySelectorAll('[href^="./"], [href^="../"], [src^="./"], [src^="../"]').forEach(function (item) {
            const attribute = item.hasAttribute('href') ? 'href' : 'src';
            item.setAttribute(attribute, new URL(item.getAttribute(attribute), includeUrl).href);
          });
        }

        // Данные универсальной строки реестра компаний
        applyRegistryCompanyData(element);

        const infoNote = element.getAttribute('data-info-note');
        const infoNoteOutput = infoNote && element.querySelector('[data-info-note-output]');
        if (infoNoteOutput) infoNoteOutput.textContent = infoNote;
        if (infoNoteOutput && element.hasAttribute('data-info-note-dismissible')) {
          element.querySelector('[data-info-note-block]').classList.add('alert');
          element.querySelector('[data-info-note-close]').classList.remove('d-none');
        }

        // Название текущей страницы в хлебных крошках
        const pageTitle = element.getAttribute('data-page-title');
        const currentPageElement =
          element.querySelector('[data-current-page]');

        if (pageTitle && currentPageElement) {
          currentPageElement.textContent = pageTitle;
        }

        const rootTitle = element.getAttribute('data-breadcrumb-root-title');
        const rootLink = element.querySelector('[data-breadcrumb-root]');
        if (rootTitle && rootLink) {
          rootLink.textContent = rootTitle;
          rootLink.setAttribute('href', element.getAttribute('data-breadcrumb-root-url'));
        }

        // Необязательный промежуточный уровень хлебных крошек
        const parentTitle = element.getAttribute('data-parent-title');
        const parentUrl = element.getAttribute('data-parent-url');
        const parentPageElement = element.querySelector('[data-parent-page]');

        if (parentTitle && parentPageElement) {
          parentPageElement.textContent = parentTitle;

          if (parentUrl) {
            parentPageElement.setAttribute('href', parentUrl);
          }

          element.querySelectorAll('[data-parent-page-item]').forEach(function (item) {
            item.classList.remove('d-none');
          });
        }

        // Активный пункт сайдбара
        if (activeItem) {
          const activeLink = element.querySelector(
            '[data-menu-item="' + activeItem + '"]'
          );

          if (activeLink) {
            activeLink.classList.add('g-bg-gray-light-v5');
            activeLink.setAttribute('aria-current', 'page');
          }
        }

        // Активная вкладка
        const activeTab = element.getAttribute('data-active-tab');
        const tabStyle = element.getAttribute('data-tab-style');

        if (activeTab) {
          const activeTabLink = element.querySelector(
            '[data-tab-item="' + activeTab + '"]'
          );

          if (activeTabLink) {
            activeTabLink.classList.add('active');

            if (tabStyle === 'secondary') {
              activeTabLink.classList.remove('g-color-gray-dark-v3');
              activeTabLink.classList.add(
                'g-bg-primary-opacity-0_1',
                'g-color-primary'
              );
            } else {
              activeTabLink.classList.add(
                'g-bg-primary',
                'g-color-white'
              );
            }

            activeTabLink.setAttribute('aria-current', 'page');
          }
        }

        // Количество счетов может отличаться на разных экранах макета
        const invoiceCount = element.getAttribute('data-invoice-count');
        const invoiceCountOutput = element.querySelector(
          '[data-finance-invoice-count]'
        );

        if (invoiceCount && invoiceCountOutput) {
          invoiceCountOutput.textContent = invoiceCount;
        }

        // Подпись общего количества записей в пагинации
        const totalLabel = element.getAttribute('data-total-label');
        const totalLabelOutput = element.querySelector(
          '[data-pagination-total-label]'
        );

        if (totalLabel && totalLabelOutput) {
          totalLabelOutput.textContent = totalLabel;
        }

        // Режим отображения профиля компании
        const profileMode = element.getAttribute('data-profile-mode');

        element.querySelectorAll('template[data-profile-owner-action]').forEach(function (template) {
          if (profileMode === 'owner') {
            template.replaceWith(template.content.cloneNode(true));
          } else {
            template.remove();
          }
        });

        if (profileMode === 'public') {
          element.querySelectorAll('[data-owner-only]').forEach(function (item) {
            item.classList.add('d-none');
          });

          element.querySelectorAll('[data-public-only]').forEach(function (item) {
            item.classList.remove('d-none');
          });
        }

        // Загружаем компоненты, вложенные в текущий компонент
        const nestedIncludeElements =
          element.querySelectorAll('[data-include]');

        nestedIncludeElements.forEach(function (nestedElement) {
          loadInclude(nestedElement, activeItem);
        });
        updateMobileMenuLabel();
        document.dispatchEvent(new CustomEvent('include:loaded', { detail: element }));
      })
      .catch(function (error) {
        console.error(error);
      });
  }

  function applyRegistryCompanyData(element) {
    const companyName = element.getAttribute('data-company-name');

    if (!companyName) {
      return;
    }

    const companyInn = element.getAttribute('data-company-inn');
    const companyRegion = element.getAttribute('data-company-region');
    const companyLogo = element.getAttribute('data-company-logo');
    const companyUrl = element.getAttribute('data-company-url');
    const isFavorite =
      element.getAttribute('data-company-favorite') === 'true';
    const isUnreliable =
      element.getAttribute('data-company-unreliable') === 'true';

    // Каждая вкладка использует общую таблицу со своей выборкой.
    const registryFilter = document.body.getAttribute('data-registry-filter');
    element.classList.toggle(
      'd-none',
      (registryFilter === 'favorite' && !isFavorite) ||
      (registryFilter === 'unreliable' && !isUnreliable)
    );

    const nameOutput = element.querySelector('[data-company-name-output]');
    const innOutput = element.querySelector('[data-company-inn-output]');
    const regionOutput = element.querySelector('[data-company-region-output]');
    const logoOutput = element.querySelector('[data-company-logo-output]');
    const favoriteCheckbox = element.querySelector('[data-company-favorite]');
    const unreliableCheckbox = element.querySelector('[data-company-unreliable]');
    const favoriteIndicator = element.querySelector('[data-favorite-indicator]');
    const favoriteLabel = element.querySelector('[data-favorite-label]');
    const unreliableIndicator = element.querySelector('[data-unreliable-indicator]');
    const unreliableLabel = element.querySelector('[data-unreliable-label]');

    if (nameOutput) {
      nameOutput.textContent = companyName;

      if (companyUrl) {
        nameOutput.setAttribute('href', companyUrl);
      }
    }

    if (innOutput && companyInn) {
      innOutput.textContent = 'ИНН ' + companyInn;
    }

    if (regionOutput && companyRegion) {
      regionOutput.textContent = companyRegion;
    }

    ['own', 'etp'].forEach(function (scope) {
      const attribute = 'data-company-' + scope + '-results';
      const output = element.querySelector('[' + attribute + '-output]');
      if (output) output.textContent = element.getAttribute(attribute) || '—';
    });

    if (logoOutput && companyLogo) {
      logoOutput.setAttribute('src', companyLogo);
      logoOutput.setAttribute('alt', 'Логотип компании «' + companyName + '»');
    }

    if (favoriteCheckbox) {
      favoriteCheckbox.checked = isFavorite;
    }

    if (unreliableCheckbox) {
      unreliableCheckbox.checked = isUnreliable;
    }

    if (favoriteIndicator) {
      favoriteIndicator.classList.toggle('d-none', !isFavorite);
    }

    if (favoriteLabel) {
      favoriteLabel.classList.toggle('d-none', !isFavorite);
    }

    if (unreliableIndicator) {
      unreliableIndicator.classList.toggle('d-none', !isUnreliable);
    }

    if (unreliableLabel) {
      unreliableLabel.classList.toggle('d-none', !isUnreliable);
    }
  }

  function updateMobileMenuLabel() {
    const mobileMenuLabel = document.querySelector(
      '[data-mobile-menu-label]'
    );

    const activeMenuLink = document.querySelector(
      '[data-menu-item][aria-current="page"]'
    );

    if (mobileMenuLabel && activeMenuLink) {
      mobileMenuLabel.textContent =
        activeMenuLink.textContent.trim();
    }
  }
  // Открытие окна выбора профиля
  document.addEventListener('click', function (event) {
    const profileSwitcherTrigger = event.target.closest(
      '[data-profile-switcher-trigger]'
    );

    if (!profileSwitcherTrigger) {
      return;
    }

    const mobileSidebarModal = $('#mobileSidebarModal');
    const profileSwitcherModal = $('#profileSwitcherModal');

    if (!profileSwitcherModal.length) {
      return;
    }

    // На мобильном сначала закрываем сайдбар
    if (mobileSidebarModal.hasClass('show')) {
      mobileSidebarModal.one('hidden.bs.modal', function () {
        profileSwitcherModal.modal('show');
      });

      mobileSidebarModal.modal('hide');
      return;
    }

    // На компьютере сразу открываем выбор профиля
    profileSwitcherModal.modal('show');
  });

});
