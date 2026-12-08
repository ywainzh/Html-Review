import { devices, expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

async function openPractice(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: '拖动验证练习' }).click();
  await expect(
    page.getByRole('heading', { name: '请完成安全验证' }),
  ).toBeVisible();
}

async function getDragCoordinates(page: Page, correct: boolean) {
  const slider = page.getByRole('slider', { name: '拼图滑块' });
  const scene = page.getByRole('img', { name: /山湖风景拼图/ });
  const [handleBox, sceneBox, targetBox, pieceBox, trackWidth] =
    await Promise.all([
      slider.boundingBox(),
      scene.boundingBox(),
      scene.locator(':scope > path').boundingBox(),
      scene.locator(':scope > g > path').boundingBox(),
      slider.evaluate((element) => element.parentElement!.clientWidth),
    ]);
  if (!handleBox || !sceneBox || !targetBox || !pieceBox) {
    throw new Error('Puzzle controls are not visible');
  }
  const fraction = correct
    ? (targetBox.x - pieceBox.x) / ((sceneBox.width / 320) * 248)
    : 0.1;
  return {
    from: {
      x: handleBox.x + handleBox.width / 2,
      y: handleBox.y + handleBox.height / 2,
    },
    distance: fraction * (trackWidth - handleBox.width),
  };
}

async function drag(page: Page, correct: boolean) {
  const { from, distance } = await getDragCoordinates(page, correct);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + distance, from.y, { steps: 12 });
  await page.mouse.up();
}

test('opens without HTML, supports browser navigation and preserves the draft', async ({
  page,
}) => {
  await page.goto('/');
  await expect(
    page.getByRole('button', { name: '预览', exact: true }),
  ).toBeDisabled();
  await page.getByRole('textbox').fill('<h1>保留草稿</h1>');
  await page.getByRole('button', { name: '拖动验证练习' }).click();
  await expect(page.getByRole('slider')).toBeFocused();
  await page.getByRole('button', { name: '返回编辑' }).click();
  await expect(page.getByRole('textbox')).toHaveValue('<h1>保留草稿</h1>');
  await page.goForward();
  await expect(page.getByRole('slider')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('textbox')).toBeVisible();
});

test('shows red FAIL for a miss, resets, then shows green PASS when aligned', async ({
  page,
}, testInfo) => {
  await openPractice(page);
  await drag(page, false);
  const status = page.getByRole('status');
  await expect(status).toContainText('FAIL');
  await expect(status).toHaveCSS('color', 'rgb(185, 28, 28)');
  await expect(page.getByRole('slider')).toHaveAttribute('aria-valuenow', '0');
  await page.screenshot({
    path: testInfo.outputPath('practice-fail.png'),
    animations: 'disabled',
  });
  await page.getByRole('button', { name: '重试', exact: true }).click();
  await expect(status).toHaveText('等待验证');
  await expect(page.getByRole('slider')).toHaveAttribute('aria-valuenow', '0');
  await drag(page, true);
  await expect(status).toContainText('PASS');
  await expect(status).toHaveCSS('color', 'rgb(21, 128, 61)');
  await expect(page.getByRole('slider')).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await page.screenshot({
    path: testInfo.outputPath('practice-pass.png'),
    animations: 'disabled',
  });
  await page
    .getByRole('button', { name: '换一题', exact: true })
    .last()
    .click();
  await expect(status).toHaveText('等待验证');
  await expect(page.getByRole('slider')).toHaveAttribute('aria-valuenow', '0');
  await drag(page, true);
  await expect(status).toContainText('PASS');
});

test('matches the compact Huawei style, refreshes and switches to the basic style', async ({
  page,
}, testInfo) => {
  await openPractice(page);
  await expect(
    page.getByRole('button', { name: '华为云样式', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  const scene = page.getByRole('img', { name: /山湖风景拼图/ });
  const bounds = await scene.boundingBox();
  expect(bounds?.width).toBe(260);
  expect(bounds?.height).toBe(130);
  await expect(page.getByRole('slider')).toHaveCSS(
    'background-color',
    'rgb(24, 144, 255)',
  );
  await page.screenshot({
    path: testInfo.outputPath('huawei-idle.png'),
    fullPage: true,
    animations: 'disabled',
  });
  const target = scene.locator(':scope > path');
  const before = await target.getAttribute('transform');
  await page.getByRole('button', { name: '刷新验证码' }).click();
  await expect(target).not.toHaveAttribute('transform', before!);
  await drag(page, true);
  await expect(page.getByRole('status')).toContainText('PASS');
  await page.getByRole('button', { name: '基础样式', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: '请完成拼图验证' }),
  ).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('等待验证');
  await drag(page, true);
  await expect(page.getByRole('status')).toContainText('PASS');
  await page.getByRole('button', { name: '华为云样式', exact: true }).click();
  await expect(page.getByRole('slider')).toHaveAttribute('aria-valuenow', '0');
  await page.getByRole('button', { name: '关闭验证' }).click();
  await expect(page.getByRole('textbox')).toBeVisible();
});

test('validates position rather than accepting a drag to the end', async ({
  page,
}) => {
  await openPractice(page);
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toContainText('FAIL');
  await page.keyboard.press('Home');
  await expect(page.getByRole('slider')).toHaveAttribute('aria-valuenow', '0');
  await drag(page, true);
  await expect(page.getByRole('status')).toContainText('PASS');
});

test('supports keyboard and tap adjustments, and cancels interrupted dragging', async ({
  page,
}) => {
  await openPractice(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const slider = page.getByRole('slider');
  const { from, distance } = await getDragCoordinates(page, true);
  const trackWidth = await slider.evaluate(
    (element) => element.parentElement!.clientWidth - element.clientWidth,
  );
  const steps = Math.round((distance / trackWidth) * 100);
  for (let i = 0; i < steps; i++) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toContainText('PASS');
  await page.getByRole('button', { name: '重试', exact: true }).click();
  await page.getByRole('button', { name: '向右微调' }).click();
  await expect(slider).toHaveAttribute('aria-valuenow', '1');
  await page.getByRole('button', { name: '向左微调' }).click();
  await expect(slider).toHaveAttribute('aria-valuenow', '0');
  await page.getByRole('button', { name: '验证', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('FAIL');
  await page.getByRole('button', { name: '重试', exact: true }).click();
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + distance, from.y);
  await slider.dispatchEvent('pointercancel', { pointerId: 1 });
  await page.mouse.up();
  await expect(slider).toHaveAttribute('aria-valuenow', '0');
  await expect(page.getByRole('status')).toHaveText('等待验证');
});

test('switches back to the running preview without restarting its script', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('textbox')
    .fill('<button onclick="this.textContent=\'点击 1\'">点击 0</button>');
  await page.getByRole('button', { name: '预览', exact: true }).click();
  const frame = page.frameLocator('iframe');
  await frame.getByRole('button', { name: '点击 0' }).click();
  await page.getByRole('button', { name: '拖动验证练习' }).click();
  await expect(page.getByRole('region', { name: '网页预览' })).toBeHidden();
  await drag(page, true);
  await page.getByRole('button', { name: '返回预览' }).click();
  await expect(frame.getByRole('button', { name: '点击 1' })).toBeVisible();
  await expect(page.getByRole('region', { name: '网页预览' })).toBeFocused();
  await page.getByRole('button', { name: '返回编辑' }).click();
  await expect(page.getByRole('textbox')).toBeVisible();
});

for (const viewport of [
  { width: 280, height: 667 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
]) {
  test(`keeps practice controls usable at ${viewport.width}×${viewport.height}`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize(viewport);
    await openPractice(page);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const sliderBox = await page.getByRole('slider').boundingBox();
    expect(sliderBox?.height).toBeGreaterThanOrEqual(44);
    await drag(page, true);
    await expect(page.getByRole('status')).toContainText('PASS');
    await page.screenshot({
      path: testInfo.outputPath('practice-responsive.png'),
      fullPage: true,
      animations: 'disabled',
    });
    await page.getByRole('button', { name: '返回编辑' }).click();
    await expect(page.getByRole('textbox')).toBeVisible();
  });
}

test('accepts native touch dragging on a phone viewport', async ({
  browser,
  browserName,
  baseURL,
}) => {
  test.skip(
    browserName !== 'chromium',
    'CDP touch injection is Chromium-only.',
  );
  const context = await browser.newContext({
    ...devices['iPhone 14'],
    baseURL,
  });
  try {
    const page = await context.newPage();
    await openPractice(page);
    const { from, distance } = await getDragCoordinates(page, true);
    const session = await context.newCDPSession(page);
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [from],
    });
    for (let i = 1; i <= 12; i++) {
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: from.x + (distance * i) / 12, y: from.y }],
      });
    }
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
    await expect(page.getByRole('status')).toContainText('PASS');
  } finally {
    await context.close();
  }
});
