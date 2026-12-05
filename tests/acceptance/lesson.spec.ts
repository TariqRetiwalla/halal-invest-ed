import { expect, test } from '@playwright/test';

test('synthetic learner retries sign-in, reads the unlocked lesson and retains access after reload', async ({ page }, info) => {
  await page.goto('/learn');
  await expect(page).toHaveURL(/\/auth\/login/);
  await page.getByLabel('Username or email').fill('fixture_student');
  const password = page.getByLabel('Password', { exact: true });
  await password.fill('incorrect-fixture');
  await password.press('Enter');
  await expect(page.locator('form').getByRole('button', {name: 'Log in'})).toBeEnabled();
  await expect(page.getByRole('alert').filter({hasText: 'Invalid credentials'})).toBeVisible();
  await password.fill('FixtureOnly123!');
  await password.press('Enter');
  await expect(page).toHaveURL(url => url.pathname === '/learn');
  const start = page.getByRole('link', {name: 'Start', exact: true});
  await expect(start).toHaveAttribute('href', '/learn/1');
  await expect(page.getByText('0 of 7 lessons complete')).toBeVisible();
  await start.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/learn\/1$/);
  await expect(page.locator('main .lesson-prose').getByRole('heading').first()).toBeVisible();
  await page.reload();
  await expect(page.getByRole('link', {name: 'All lessons', exact: true})).toBeVisible();
  await page.goto('/learn/2');
  await expect(page.getByRole('heading', {name: /locked/i})).toBeVisible();
  await info.attach('synthetic-locked-state', {body: await page.screenshot(), contentType: 'image/png'});
  await page.getByRole('link', {name: 'Back to all lessons'}).click();
  await expect(start).toBeVisible();
});
