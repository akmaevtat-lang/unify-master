document.addEventListener('DOMContentLoaded', function () {
  // Мулльтиселектор и переключатели видимости блоков в Уведомлениях
    // Запускаем компонент выбора Unify
  

  // Находим все переключатели, управляющие блоками
  const notificationToggles = document.querySelectorAll(
    '[data-notification-toggle]'
  );

  notificationToggles.forEach(function (toggle) {
    // Приводим блок в соответствие с начальным состоянием checkbox
    updateNotificationField(toggle);

    // Следим за последующими переключениями
    toggle.addEventListener('change', function () {
      updateNotificationField(toggle);
    });
  });

  function updateNotificationField(toggle) {
    // aria-controls содержит id управляемого блока
    const fieldId = toggle.getAttribute('aria-controls');
    const field = document.getElementById(fieldId);

    if (!field) {
      return;
    }

    const isVisible = toggle.checked;

    // Если checkbox выключен, добавляем d-none
    field.classList.toggle('d-none', !isVisible);

    // Обновляем состояние для вспомогательных технологий
    toggle.setAttribute('aria-expanded', String(isVisible));
  }
});