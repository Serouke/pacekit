import { expect, test } from '@playwright/test';

test('В браузере работают расчёт, смена дистанции и шаг таблицы', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#pace')).toHaveText('5:00');
  await page.getByRole('button', { name: 'Полумарафон' }).click();
  await page.getByLabel('часы').fill('02');
  await page.getByLabel('минуты').fill('00');
  await page.getByLabel('Шаг').selectOption('5');
  await expect(page.locator('#pace')).toHaveText('5:41');
  await expect(page.locator('tbody tr')).toHaveCount(5);
  await expect(page.locator('tbody tr').last()).toContainText('2:00:00');
});

test('На телефоне можно исправить ошибку и ввести дробь с запятой', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const input = page.getByLabel('Дистанция, км');
  await input.fill('0');
  await expect(page.getByRole('alert')).toContainText('Укажите дистанцию');
  await expect(page.locator('tbody tr')).toHaveCount(0);
  await input.fill('12,5');
  await expect(page.getByRole('alert')).toBeEmpty();
  await expect(page.locator('#pace')).toHaveText('4:00');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
