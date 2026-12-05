import { expect, test, type Locator } from '@playwright/test';

function luminance(color: string) {
  const channels = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(color);
  if (!channels) throw new Error(`Expected an opaque RGB color, received ${color}`);
  const [red, green, blue] = channels.slice(1).map(channel => {
    const value = Number(channel) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

async function verifyControlBorder(control: Locator) {
  const colors = await control.evaluate(element => {
    const style = getComputedStyle(element);
    let surrounding = element.parentElement;
    while (surrounding && getComputedStyle(surrounding).backgroundColor === 'rgba(0, 0, 0, 0)') {
      surrounding = surrounding.parentElement;
    }
    if (!surrounding) throw new Error('Control has no painted surrounding surface');
    const outside = getComputedStyle(surrounding).backgroundColor;
    const inside = style.backgroundColor === 'rgba(0, 0, 0, 0)' ? outside : style.backgroundColor;
    return { edge: style.borderTopColor, inside, outside, width: parseFloat(style.borderTopWidth) };
  });
  expect(colors.width).toBeGreaterThan(0);
  const edge = luminance(colors.edge);
  for (const surface of [colors.inside, colors.outside]) {
    const background = luminance(surface);
    const contrast = (Math.max(edge, background) + 0.05) / (Math.min(edge, background) + 0.05);
    expect(contrast, `control edge ${colors.edge} on ${surface}`).toBeGreaterThanOrEqual(3);
  }
}

test('synthetic learner retries sign-in, reads the unlocked lesson and retains access after reload', async ({ page }, info) => {
  await page.goto('/learn');
  await expect(page).toHaveURL(/\/auth\/login/);
  for (const field of await page.locator('form input').all()) await verifyControlBorder(field);
  await info.attach('login-control-outlines', { body: await page.screenshot(), contentType: 'image/png' });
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
  const question = page.locator('fieldset').first();
  const choices = question.getByRole('radio');
  const firstOption = question.locator('label').first();
  const firstRing = firstOption.locator('span[aria-hidden="true"]');
  await expect(choices.first()).not.toBeChecked();
  await verifyControlBorder(firstRing);
  await verifyControlBorder(firstOption);
  await choices.first().focus();
  await page.keyboard.press('Space');
  await expect(choices.first()).toBeChecked();
  await expect(firstOption).toHaveCSS('outline-style', 'solid');
  await expect(firstOption).toHaveCSS('outline-width', '2px');
  await expect(firstRing).toHaveCSS('background-color', 'rgb(191, 160, 255)');
  await expect(firstRing.locator('span')).toBeVisible();
  await info.attach('quiz-control-outlines', { body: await question.screenshot(), contentType: 'image/png' });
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
  await page.getByRole('link', {name: 'Create an account'}).click();
  await expect(page).toHaveURL(/\/auth\/register$/);
  for (const field of await page.locator('form input, form select').all()) await verifyControlBorder(field);
  await info.attach('registration-control-outlines', { body: await page.screenshot({fullPage: true}), contentType: 'image/png' });
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(27, 11, 51)');
});
