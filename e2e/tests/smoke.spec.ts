import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

// Runs after every deploy to dev (deploy-dev.yml). It checks what a deploy can break without a
// person signing in: the web app loads and points at the right sign-in, the interactive Demo Clay
// Co. sandbox works end-to-end and passes WCAG 2.2 AA accessibility checks without waking or
// calling the API, the API answers the web app's origin, and, when a read token is configured,
// the API serves a studio through it.

const apiUrl = process.env.SMOKE_API_URL;
const token = process.env.SMOKE_TOKEN;
const studioId = process.env.SMOKE_STUDIO_ID;

const WCAG_22_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function expectNoA11yViolations(page: Page, label: string): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(WCAG_22_AA_TAGS).analyze();
  const summary = results.violations.map(
    (v) => `${v.id} (${v.impact ?? 'unknown'}): ${v.help} -> ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );
  expect(summary, `WCAG 2.2 AA violations on ${label}`).toEqual([]);
}

test('the landing page loads without errors and keeps demo fixtures code-split', async ({ page }) => {
  const errors: string[] = [];
  const requestedAssets: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });
  page.on('request', (req) => {
    requestedAssets.push(new URL(req.url()).pathname);
  });

  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Explore Demo Clay Co.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  expect(requestedAssets.some((p) => /demoRuntime/i.test(p))).toBe(false);
  await expectNoA11yViolations(page, 'landing page');
  expect(errors).toEqual([]);
});

test('Sign in goes to the External ID authority', async ({ page }) => {
  await page.goto('/');
  // Stop at the identity provider: the request leaving the site is what's checked
  const leaving = page.waitForRequest((request) => new URL(request.url()).hostname.endsWith('.ciamlogin.com'));
  await page.getByRole('button', { name: 'Sign in' }).click();
  const request = await leaving;

  const url = new URL(request.url());
  expect(url.protocol).toBe('https:');
  expect(url.hostname.endsWith('.ciamlogin.com')).toBe(true);
});

test('the interactive Demo Clay Co. sandbox navigates, mutates, resets, and passes WCAG 2.2 AA', async ({ page }) => {
  const errors: string[] = [];
  const outboundApiRequests: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });
  page.on('request', (req) => {
    const reqUrl = new URL(req.url());
    if (reqUrl.pathname.startsWith('/api/v1/')) {
      outboundApiRequests.push(req.url());
    }
  });

  // 1. Enter Workbench B directly via /?demo=1&ui=b -> Today
  await page.goto('/?demo=1&ui=b');
  await expect(page.getByRole('heading', { level: 1, name: /^Today,/ })).toBeVisible();
  const banner = page.getByRole('region', { name: 'Interactive demo sandbox' });
  await expect(banner).toBeVisible();
  await expectNoA11yViolations(page, 'Today (Workbench B)');

  const sidebar = page.getByRole('navigation', { name: 'Demo Clay Co.' });

  // 2. Navigate to Pieces
  await sidebar.getByRole('link', { name: /^Pieces/i }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Pieces' })).toBeVisible();
  await expect(page.getByText('#103')).toBeVisible();
  await expectNoA11yViolations(page, 'Pieces (Workbench B)');

  // 3. Navigate to Supplies -> Orders & invoices -> Open invoice -> Compare readers
  await sidebar.getByRole('link', { name: /^Supplies/i }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Clay and supplies' })).toBeVisible();
  await page.getByRole('tab', { name: /Orders & invoices/i }).click();
  await page.getByRole('button', { name: 'Open' }).first().click();
  const compareSection = page
    .locator('section', { has: page.getByRole('heading', { level: 3, name: 'Compare readers' }) })
    .last();
  await compareSection.getByRole('button', { name: 'Compare readers' }).click();
  await expect(page.getByText('What each reader read')).toBeVisible();
  await expect(page.getByText(/check pallet freight/i)).toBeVisible();
  await expectNoA11yViolations(page, 'Supplies Compare readers (Workbench B)');

  // 4. Navigate to Assistant suggestions -> Approve one -> Reset demo
  await sidebar.getByRole('link', { name: 'Assistant suggestions' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Assistant suggestions' })).toBeVisible();
  await expect(page.getByText('3 waiting')).toBeVisible();
  await expect(page.getByText(/Request 25 × Gerstley borate/)).toBeVisible();
  await expectNoA11yViolations(page, 'Assistant suggestions (Workbench B)');

  await page.getByRole('button', { name: 'Approve' }).first().click();
  await expect(page.getByText('2 waiting')).toBeVisible();
  await expect(page.getByText(/Request 25 × Gerstley borate/)).toHaveCount(0);

  await banner.getByRole('button', { name: 'Reset demo' }).click();
  await expect(page.getByText('3 waiting')).toBeVisible();
  await expect(page.getByText(/Request 25 × Gerstley borate/)).toBeVisible();

  expect(outboundApiRequests).toEqual([]);
  expect(errors).toEqual([]);
});

test('a deep link serves the app, not a 404', async ({ page }) => {
  const response = await page.goto('/studios');
  expect(response?.status()).toBe(200);
  await expect(page.locator('#root')).not.toBeEmpty();
});

test('the API is ready and allows the web origin', async ({ request, baseURL }) => {
  test.skip(!apiUrl, 'SMOKE_API_URL not set');
  const origin = new URL(baseURL ?? '').origin;

  await expect
    .poll(async () => (await request.get(`${apiUrl ?? ''}/actuator/health/readiness`)).status(), {
      timeout: 90_000,
    })
    .toBe(200);

  const preflight = await request.fetch(`${apiUrl ?? ''}/api/v1/me`, {
    method: 'OPTIONS',
    headers: {
      Origin: origin,
      'Access-Control-Request-Method': 'GET',
      'Access-Control-Request-Headers': 'authorization',
    },
  });
  expect(preflight.headers()['access-control-allow-origin']).toBe(origin);
});

test('a read token reaches the studio', async ({ request }) => {
  test.skip(!apiUrl || !token || !studioId, 'SMOKE_TOKEN and SMOKE_STUDIO_ID not set');
  const headers = { Authorization: `Bearer ${token ?? ''}` };
  const base = `${apiUrl ?? ''}/api/v1/studios/${studioId ?? ''}`;

  const permissions = await request.get(`${base}/me/permissions`, { headers });
  expect(permissions.status()).toBe(200);
  const body = (await permissions.json()) as { permissions: string[] };
  expect(body.permissions).toContain('studio.read');

  const kilns = await request.get(`${base}/kilns`, { headers });
  expect(kilns.status()).toBe(200);
});
