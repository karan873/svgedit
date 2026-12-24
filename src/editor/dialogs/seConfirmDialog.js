import i18next from 'i18next'
import SePlainAlertDialog from './SePlainAlertDialog.js'

const seConfirm = async (text, choices) => {
  const dialog = new SePlainAlertDialog()
  dialog.textContent = text
  // Several locales use common.ok for "Save", which can be misleading when discarding work.
  const confirm = i18next.t('common.confirm', 'Ok')
  dialog.choices = choices ?? [confirm, i18next.t('common.cancel', 'Cancel')]
  dialog.open()
  const response = await dialog.whenClosed()
  const choice = dialog.keyChoice ?? response?.choice
  // Preserve custom choices (e.g. paste conflicts) and the default callers' action names.
  if (choices) return choice
  return choice === confirm ? 'Ok' : 'Cancel'
}

window.seConfirm = seConfirm
