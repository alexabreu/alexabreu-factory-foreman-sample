import { expect, type Page, test } from '@playwright/test'

async function addTitles(page: Page, titles: string[]) {
  for (const title of titles) {
    await page.getByTestId('new-title').fill(title)
    await page.getByTestId('add').click()
  }
}

function toggleFor(page: Page, title: string) {
  return page.getByTestId('item').filter({ has: page.getByTestId('item-title').getByText(title, { exact: true }) }).getByTestId('item-toggle')
}

for (const shown of [ 'all', 'unread', 'read' ]) {
  test(`AC-1: Clear read removes every read title and keeps unread ones in order, with Show set to ${shown}`, async ({ page }) => {
    await page.goto('/')
    await addTitles(page, [ 'A', 'B', 'C', 'D' ])
    await toggleFor(page, 'B').check()
    await toggleFor(page, 'D').check()
    await expect(page.getByTestId('summary')).toHaveText('2 of 4 unread')

    await page.getByTestId('filter').selectOption(shown)
    await page.getByTestId('clear-read-titles').click()

    await page.getByTestId('filter').selectOption('all')
    await expect(page.getByTestId('item-title')).toHaveText([ 'A', 'C' ])
    await expect(page.getByTestId('item-toggle')).toHaveCount(2)
    for (const box of await page.getByTestId('item-toggle').all())
      await expect(box).not.toBeChecked()
    await expect(page.getByTestId('summary')).toHaveText('2 of 2 unread')
  })
}

test('AC-1: the Shape example, A, B, C with B read, becomes A, C and "2 of 2 unread"', async ({ page }) => {
  await page.goto('/')
  await addTitles(page, [ 'A', 'B', 'C' ])
  await toggleFor(page, 'B').check()

  await page.getByTestId('clear-read-titles').click()

  await expect(page.getByTestId('item-title')).toHaveText([ 'A', 'C' ])
  await expect(page.getByTestId('summary')).toHaveText('2 of 2 unread')
})

test('AC-2: Clear read is disabled while nothing is read, under every Show filter, including an empty list', async ({ page }) => {
  await page.goto('/')
  const clear = page.getByTestId('clear-read-titles')
  await expect(clear).toBeVisible()
  await expect(clear).toBeDisabled()

  await addTitles(page, [ 'A', 'B' ])
  for (const shown of [ 'all', 'unread', 'read' ]) {
    await page.getByTestId('filter').selectOption(shown)
    await expect(clear).toBeDisabled()
  }
})

test('AC-2: Clear read is enabled as soon as a title is read, under every Show filter', async ({ page }) => {
  await page.goto('/')
  const clear = page.getByTestId('clear-read-titles')
  await addTitles(page, [ 'A', 'B' ])
  await expect(clear).toBeDisabled()

  await toggleFor(page, 'A').check()
  await expect(clear).toBeEnabled()
  for (const shown of [ 'unread', 'read', 'all' ]) {
    await page.getByTestId('filter').selectOption(shown)
    await expect(clear).toBeEnabled()
  }
})

test('AC-2: Clear read is disabled again after a clear', async ({ page }) => {
  await page.goto('/')
  const clear = page.getByTestId('clear-read-titles')
  await addTitles(page, [ 'A', 'B' ])
  await toggleFor(page, 'A').check()
  await expect(clear).toBeEnabled()

  await clear.click()
  await expect(clear).toBeDisabled()
  await expect(page.getByTestId('item-title')).toHaveText([ 'B' ])
})

test('AC-2: Clear read is disabled again once the last read title is unmarked', async ({ page }) => {
  await page.goto('/')
  const clear = page.getByTestId('clear-read-titles')
  await addTitles(page, [ 'A', 'B' ])
  await toggleFor(page, 'A').check()
  await toggleFor(page, 'B').check()
  await expect(clear).toBeEnabled()

  await toggleFor(page, 'A').uncheck()
  await expect(clear).toBeEnabled()
  await toggleFor(page, 'B').uncheck()
  await expect(clear).toBeDisabled()
})

test('AC-3: clearing when every title is read leaves an empty list with "0 of 0 unread"', async ({ page }) => {
  await page.goto('/')
  await addTitles(page, [ 'A', 'B' ])
  await toggleFor(page, 'A').check()
  await toggleFor(page, 'B').check()
  await expect(page.getByTestId('summary')).toHaveText('0 of 2 unread')

  await page.getByTestId('clear-read-titles').click()

  await expect(page.getByTestId('item')).toHaveCount(0)
  await expect(page.getByTestId('summary')).toHaveText('0 of 0 unread')
})

test('AC-4: a cleared title can be added again as a new unread title', async ({ page }) => {
  await page.goto('/')
  await addTitles(page, [ 'Dune' ])
  await toggleFor(page, 'Dune').check()
  await page.getByTestId('clear-read-titles').click()
  await expect(page.getByTestId('item')).toHaveCount(0)

  await addTitles(page, [ 'Dune' ])
  await expect(page.getByTestId('item-title')).toHaveText([ 'Dune' ])
  await expect(page.getByTestId('item-toggle')).not.toBeChecked()
  await expect(page.getByTestId('summary')).toHaveText('1 of 1 unread')

  // The re-added title is its own item: it can be marked read on its own.
  await page.getByTestId('item-toggle').check()
  await expect(page.getByTestId('summary')).toHaveText('0 of 1 unread')
})

test('AC-5: after a clear from the keyboard, focus is on the title input', async ({ page }) => {
  await page.goto('/')
  await addTitles(page, [ 'A', 'B' ])
  await toggleFor(page, 'A').check()

  const clear = page.getByTestId('clear-read-titles')
  await clear.focus()
  await expect(clear).toBeFocused()
  await page.keyboard.press('Enter')

  await expect(page.getByTestId('item-title')).toHaveText([ 'B' ])
  await expect(page.getByTestId('new-title')).toBeFocused()
})

test('AC-5: after a clear with the mouse, focus is on the title input', async ({ page }) => {
  await page.goto('/')
  await addTitles(page, [ 'A' ])
  await toggleFor(page, 'A').check()

  await page.getByTestId('clear-read-titles').click()

  await expect(page.getByTestId('item')).toHaveCount(0)
  await expect(page.getByTestId('new-title')).toBeFocused()
})
