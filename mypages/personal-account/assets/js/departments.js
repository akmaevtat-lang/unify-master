document.addEventListener('click', function (event) {
  const deleteTrigger = event.target.closest(
    '[data-department-delete-trigger]'
  );

  if (!deleteTrigger) {
    return;
  }

  event.preventDefault();

  const settingsModal = $('#departmentSettingsModal');
  const deleteModal = $('#departmentDeleteModal');

  if (!deleteModal.length) {
    return;
  }

  // Bootstrap 4 не должен показывать два модальных окна одновременно.
  if (settingsModal.hasClass('show')) {
    settingsModal.one('hidden.bs.modal', function () {
      deleteModal.modal('show');
    });

    settingsModal.modal('hide');
    return;
  }

  deleteModal.modal('show');
});
