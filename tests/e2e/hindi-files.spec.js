import { test, expect } from './fixtures.js'
import { openMainMenu, setSvgSource } from './helpers.js'

test.use({ locale: 'en-US' })

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    document.cookie = 'svgeditstore=prefsOnly'
    localStorage.setItem('svg-edit-lang', 'hi')
  })
  await page.goto('/index.html')
  await expect(page.locator('#svgroot')).toBeVisible()
  expect(await page.evaluate(() => window.svgEditor.i18next.language)).toBe('hi')
})

test('the file menu uses the editor language for New, Open, Save and Save As', async ({ page }) => {
  await openMainMenu(page)
  await expect(page.locator('#tool_clear span')).toHaveText('नई छवि (N)')
  await expect(page.locator('#tool_open span')).toHaveText('SVG खोलें')
  await expect(page.locator('#tool_save span')).toHaveText('SVG सहेजें (S)')
  await expect(page.locator('#tool_save_as span')).toHaveText('SVG के रूप में सहेजें')
})

test('only confirming New in Hindi clears the drawing', async ({ page }) => {
  await setSvgSource(page, `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480">
    <rect id="drawing" x="40" y="40" width="100" height="100"/>
  </svg>`)
  const drawing = page.locator('#drawing')
  const dialog = page.locator('se-elix-alert-dialog')
  await expect(drawing).toBeVisible()
  for (const action of ['रद्द करें', 'Escape', 'पुष्टि करें']) {
    await openMainMenu(page)
    await page.locator('#tool_clear').click()
    await expect(dialog).toContainText('क्या आप पूरी ड्रॉइंग मिटाना चाहते हैं?')
    if (action === 'Escape') {
      await page.keyboard.press('Escape')
    } else {
      await dialog.getByRole('button', { name: action, exact: true }).click()
    }
    await expect(dialog).toBeHidden()
    await expect(drawing).toHaveCount(action === 'पुष्टि करें' ? 0 : 1)
  }
})
