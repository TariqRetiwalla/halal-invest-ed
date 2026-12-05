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

test('native landing uses the learning palette and text-first feature cards', async ({ page }, info) => {
  await page.goto('/');
  const cards = page.getByRole('region', { name: 'Everything you need to get started' }).getByRole('listitem');
  await expect(cards).toHaveCount(3);
  await expect(cards.first()).toHaveCSS('background-color', 'rgb(42, 17, 82)');
  for (const card of await cards.all()) {
    await expect(card.getByRole('heading')).toBeVisible();
    await expect(card).not.toContainText(/\p{Extended_Pictographic}/u);
  }
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(27, 11, 51)');
  await info.attach('native-landing', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });

  if (info.project.name === 'mobile') {
    const toggle = page.getByRole('button', { name: /^(Open|Close) menu$/ });
    const panel = page.locator('#mobile-menu');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(panel.getByRole('link', { name: 'Learn' })).toBeVisible();
    await expect(panel).toHaveCSS('transition-property', /grid-template-rows/);
    await expect(panel).toHaveCSS('opacity', '1');
    await info.attach('native-open-menu', { body: await page.screenshot(), contentType: 'image/png' });
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await expect(panel).toHaveAttribute('inert', '');
    await expect(panel).toHaveCSS('opacity', '0');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await toggle.click();
    await expect(panel).toHaveCSS('transition-duration', '0s');
    await panel.getByRole('link', { name: 'Login' }).click();
  } else {
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Login' }).click();
  }
  await expect(page).toHaveURL(/\/auth\/login$/);
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(27, 11, 51)');
});
