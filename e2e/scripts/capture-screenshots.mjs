import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL, URL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const WEB_ROOT = path.join(REPO_ROOT, 'web');
const DEFAULT_OUT_DIR = path.join(REPO_ROOT, 'docs/screenshots');
const VIEWPORT = { width: 1440, height: 900 };

// Shared IDs matching web/src/demo/demoMode.ts (single source of truth in web/src/demo/).
const DEMO_STUDIO_ID = '5d1c0000-0000-4000-8000-000000000001';
const BIG_SKUTT_ID = '5d1c0000-0000-4000-8000-000000000101';

const LOADING_LABELS = [
  'Opening Demo Clay Co.…',
  'Starting the studio server.',
  'Taking you to sign in…',
  'Loading studio…',
  'Loading today…',
  'Loading pieces…',
  'Loading kilns…',
  'Loading kiln…',
  'Loading firings…',
  'Loading the current firing…',
  'Loading the invoice…',
  'Loading the limits…',
  'Loading the readers…',
  'Loading the history…',
];

function printUsage() {
  console.log(`Capture deterministic 1440x900 light-mode README screenshots (Classic A & Workbench B) into docs/screenshots/.

Usage (offline Demo Clay Co. sandbox — no credentials or cloud spend needed):
  node e2e/scripts/capture-screenshots.mjs --demo

Usage (live deployed environment):
  node e2e/scripts/capture-screenshots.mjs \\
    --base-url <https://web-url> \\
    --studio-id <studio-uuid> \\
    --storage-state <path/to/storage-state.json>

Options:
  --demo                  Start local Vite server and drive the built-in ?demo=1 sandbox
  --variant <a|b|both>    Which UI variant(s) to capture (default: both)
  --base-url <url>        Web app origin (env: SCREENSHOT_BASE_URL or SMOKE_WEB_URL)
  --studio-id <uuid>      Demo studio UUID (env: SCREENSHOT_STUDIO_ID or SMOKE_STUDIO_ID;
                          if omitted, auto-discovers "Demo Clay Co." from /studios)
  --storage-state <file>  Playwright storageState JSON for an authenticated staff session
                          (env: SCREENSHOT_STORAGE_STATE)
  --kiln-id <uuid>        Optional kiln UUID for kiln-load-{a,b}.png (env: SCREENSHOT_KILN_ID)
  --out <dir>             Output directory (default: docs/screenshots)
  --only <names>          Comma-separated subset (e.g. today,pieces,ab-lab)
  --skip-compare          Do not click "Compare readers" on invoice-compare-readers-{a,b}.png
  --full-page             Capture full scrollable page instead of 1440x900 viewport
  -h, --help              Show this help and exit
`);
}

function parseArgs(argv) {
  const options = {
    demo: false,
    variant: 'both',
    baseUrl: process.env.SCREENSHOT_BASE_URL ?? process.env.SMOKE_WEB_URL ?? '',
    studioId: process.env.SCREENSHOT_STUDIO_ID ?? process.env.SMOKE_STUDIO_ID ?? '',
    storageState: process.env.SCREENSHOT_STORAGE_STATE ?? '',
    kilnId: process.env.SCREENSHOT_KILN_ID ?? '',
    outDir: process.env.SCREENSHOT_OUT_DIR ? path.resolve(process.env.SCREENSHOT_OUT_DIR) : DEFAULT_OUT_DIR,
    only: null,
    skipCompare: false,
    fullPage: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      options.help = true;
    } else if (arg === '--demo') {
      options.demo = true;
    } else if (arg === '--variant' && argv[i + 1]) {
      const val = argv[++i].trim().toLowerCase();
      if (val !== 'a' && val !== 'b' && val !== 'both') {
        throw new Error(`Invalid --variant "${val}" (expected a, b, or both)`);
      }
      options.variant = val;
    } else if (arg === '--base-url' && argv[i + 1]) {
      options.baseUrl = argv[++i];
    } else if (arg === '--studio-id' && argv[i + 1]) {
      options.studioId = argv[++i];
    } else if (arg === '--storage-state' && argv[i + 1]) {
      options.storageState = argv[++i];
    } else if (arg === '--kiln-id' && argv[i + 1]) {
      options.kilnId = argv[++i];
    } else if (arg === '--out' && argv[i + 1]) {
      options.outDir = path.resolve(argv[++i]);
    } else if (arg === '--only' && argv[i + 1]) {
      options.only = new Set(
        argv[++i]
          .split(',')
          .map((item) => item.trim().replace(/(-[ab])?\.png$/i, ''))
          .filter(Boolean),
      );
    } else if (arg === '--skip-compare') {
      options.skipCompare = true;
    } else if (arg === '--full-page') {
      options.fullPage = true;
    } else {
      throw new Error(`Unknown or incomplete option: ${arg}`);
    }
  }

  return options;
}

function normalizeBaseUrl(raw) {
  const parsed = new URL(raw);
  return parsed.origin + parsed.pathname.replace(/\/+$/, '');
}

async function startDemoViteServer() {
  const webRequire = createRequire(path.join(WEB_ROOT, 'package.json'));
  const viteEntry = pathToFileURL(webRequire.resolve('vite')).href;
  const { createServer } = await import(viteEntry);
  const server = await createServer({
    root: WEB_ROOT,
    configFile: path.join(WEB_ROOT, 'vite.config.ts'),
    logLevel: 'error',
    server: {
      host: '127.0.0.1',
      port: 0,
      strictPort: false,
    },
  });
  await server.listen();
  const address = server.httpServer?.address();
  if (!address || typeof address === 'string') {
    await server.close();
    throw new Error('Could not determine ephemeral Vite server port.');
  }
  return {
    server,
    baseUrl: `http://127.0.0.1:${String(address.port)}`,
  };
}

async function assertSignedIn(page, targetUrl) {
  const current = new URL(page.url());
  if (current.hostname.endsWith('.ciamlogin.com') || current.hostname.endsWith('.microsoftonline.com')) {
    throw new Error(
      `Redirected to sign-in (${current.hostname}) while visiting ${targetUrl}. Refresh your --storage-state session and retry.`,
    );
  }
  const signInButton = page.getByRole('button', { name: 'Sign in' });
  if (await signInButton.isVisible().catch(() => false)) {
    throw new Error(
      `Landing page "Sign in" button is visible at ${targetUrl}. Provide a valid authenticated --storage-state file.`,
    );
  }
}

async function waitForSettled(page) {
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined);

  for (const label of LOADING_LABELS) {
    const indicator = page.getByText(label, { exact: false });
    if ((await indicator.count()) > 0) {
      await indicator.first().waitFor({ state: 'hidden', timeout: 65_000 }).catch(() => undefined);
    }
  }

  await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => undefined);

  await page
    .evaluate(async () => {
      const doc = globalThis.document;
      if (doc?.fonts?.ready) {
        await doc.fonts.ready;
      }
      const images = Array.from(doc?.querySelectorAll('img') ?? []);
      await Promise.all(
        images.map((img) => {
          img.loading = 'eager';
          if (img.complete) {
            return Promise.resolve();
          }
          return new Promise((resolve) => {
            img.addEventListener('load', resolve, { once: true });
            img.addEventListener('error', resolve, { once: true });
          });
        }),
      );
      if (typeof globalThis.requestAnimationFrame === 'function') {
        await new Promise((resolve) => globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(resolve)));
      }
    })
    .catch(() => undefined);
}

function buildQuery(routePath, { variant, demo }) {
  const extra = [];
  if (demo) {
    extra.push('demo=1', 'demo_banner=0');
  }
  if (variant) {
    extra.push(`ui=${variant}`);
  }
  if (extra.length === 0) return routePath;
  const sep = routePath.includes('?') ? '&' : '?';
  return `${routePath}${sep}${extra.join('&')}`;
}

async function openRoute(page, baseUrl, routePath, { variant, demo = false } = {}) {
  const pathWithQuery = buildQuery(routePath, { variant, demo });
  const targetUrl = `${baseUrl}${pathWithQuery}`;
  await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 60_000 });
  await waitForSettled(page);
  await assertSignedIn(page, targetUrl);
}

async function resolveStudioId(page, baseUrl, explicitStudioId) {
  if (explicitStudioId) {
    return explicitStudioId;
  }
  await openRoute(page, baseUrl, '/studios');
  const demoLink = page.getByRole('link', { name: /Demo Clay Co\./i }).first();
  let href = null;
  if (await demoLink.isVisible().catch(() => false)) {
    href = await demoLink.getAttribute('href');
  } else {
    const anyStudio = page.locator('a[href^="/studios/"]').first();
    if (await anyStudio.isVisible().catch(() => false)) {
      href = await anyStudio.getAttribute('href');
    }
  }
  const match = /^\/studios\/([^/?#]+)/.exec(href ?? '');
  if (!match?.[1]) {
    throw new Error('Could not discover a studio ID from /studios. Pass --studio-id <uuid> explicitly.');
  }
  console.log(`Discovered studio ID: ${match[1]}`);
  return match[1];
}

async function resolveKilnId(page, baseUrl, studioId, explicitKilnId) {
  if (explicitKilnId) {
    return explicitKilnId;
  }
  await openRoute(page, baseUrl, `/studios/${studioId}/today`, { variant: 'a' });
  const activeItem = page
    .locator('section[aria-label="Kilns"] li')
    .filter({ hasText: /\b(loading|firing)\b/i })
    .first();
  if (await activeItem.isVisible().catch(() => false)) {
    const href = await activeItem.locator('a').first().getAttribute('href');
    const match = /\/kilns\/([^/?#]+)/.exec(href ?? '');
    if (match?.[1]) {
      console.log(`Selected active kiln from /today: ${match[1]}`);
      return match[1];
    }
  }

  await openRoute(page, baseUrl, `/studios/${studioId}/kilns`, { variant: 'a' });
  const firstKiln = page.locator('a[href*="/kilns/"]').first();
  const href = (await firstKiln.isVisible().catch(() => false)) ? await firstKiln.getAttribute('href') : null;
  const match = /\/kilns\/([^/?#]+)/.exec(href ?? '');
  if (!match?.[1]) {
    throw new Error('Could not discover a kiln ID for kiln-load. Pass --kiln-id <uuid> explicitly.');
  }
  console.log(`Selected kiln from /kilns: ${match[1]}`);
  return match[1];
}

async function preparePiecesWorkbench(page) {
  const checkboxes = page.locator('.wb-piece-row input[type="checkbox"]');
  const count = await checkboxes.count();
  if (count >= 2) {
    await checkboxes.nth(0).check();
    await checkboxes.nth(1).check();
  }
}

async function prepareKilnLoad(page, variant) {
  const fillButton = page.getByRole('button', { name: 'Fill from the queue' });
  if (await fillButton.isVisible().catch(() => false)) {
    if (await fillButton.isEnabled().catch(() => false)) {
      await fillButton.click();
    }
    if (variant === 'b') {
      const coneChip = page.getByRole('button', { name: 'Cone 04' });
      if (await coneChip.isVisible().catch(() => false)) {
        await coneChip.click();
      }
    } else {
      const coneInput = page.getByLabel('Cone');
      if (await coneInput.isVisible().catch(() => false)) {
        await coneInput.fill('04');
      }
    }
    await page.evaluate(() => globalThis.window.scrollTo(0, 0));
  }
}

async function prepareInvoiceCompare(page, variant, skipCompare) {
  if (variant === 'b') {
    const ordersTab = page.getByRole('tab', { name: /Orders & invoices/i });
    if (await ordersTab.isVisible().catch(() => false)) {
      await ordersTab.click();
      await waitForSettled(page);
    }
  }

  const invoicesSection = page.locator('section', { has: page.getByRole('heading', { level: 2, name: 'Invoices' }) });
  if (!(await invoicesSection.isVisible().catch(() => false))) {
    console.warn('  warning: Invoices section not visible on /supplies (requires invoices.manage permission).');
    return;
  }
  await invoicesSection.scrollIntoViewIfNeeded();
  const openButton = invoicesSection.getByRole('button', { name: 'Open' }).first();
  if (!(await openButton.isVisible().catch(() => false))) {
    console.warn('  warning: No invoices found in the supplies inbox; capturing empty inbox.');
    return;
  }

  await openButton.click();
  await waitForSettled(page);

  const compareSection = page
    .locator('section', {
      has: page.getByRole('heading', { level: 3, name: 'Compare readers' }),
    })
    .last();
  if (!(await compareSection.isVisible().catch(() => false))) {
    console.warn('  warning: "Compare readers" section not visible (requires owner studio.ai_key.manage permission).');
    return;
  }

  if (!skipCompare) {
    const compareButton = compareSection.getByRole('button', { name: 'Compare readers' });
    if (await compareButton.isEnabled().catch(() => false)) {
      await compareButton.click();
      const readingButton = compareSection.getByRole('button', { name: 'Reading…' });
      await readingButton.waitFor({ state: 'hidden', timeout: 75_000 }).catch(() => undefined);
      await waitForSettled(page);
    }
  }

  await compareSection.evaluate((el) => el.scrollIntoView({ block: 'start' }));
}

async function captureScreen(page, outDir, fileName, fullPage) {
  await page.evaluate(() => {
    if (globalThis.document?.activeElement instanceof globalThis.HTMLElement) {
      globalThis.document.activeElement.blur();
    }
  });
  const outPath = path.join(outDir, fileName);
  await page.screenshot({ path: outPath, fullPage, animations: 'disabled' });
  console.log(`Saved ${path.relative(REPO_ROOT, outPath)}`);
}

async function captureVariantSet(
  page,
  { baseUrl, studioId, kilnId, variant, demo, outDir, fullPage, skipCompare, shouldCapture },
) {
  const suffix = `-${variant}.png`;
  const navOpts = { variant, demo };

  if (shouldCapture('today')) {
    await openRoute(page, baseUrl, `/studios/${studioId}/today`, navOpts);
    await page.getByRole('heading', { level: 1, name: /^Today,/ }).waitFor({ state: 'visible', timeout: 30_000 });
    await captureScreen(page, outDir, `today${suffix}`, fullPage);
  }

  if (shouldCapture('pieces')) {
    await openRoute(page, baseUrl, `/studios/${studioId}/pieces`, navOpts);
    await page.getByRole('heading', { level: 1, name: /^(Pieces|My pieces)$/ }).waitFor({ state: 'visible', timeout: 30_000 });
    if (variant === 'b') {
      await preparePiecesWorkbench(page);
    }
    await captureScreen(page, outDir, `pieces${suffix}`, fullPage);
  }

  if (shouldCapture('kiln-load')) {
    await openRoute(page, baseUrl, `/studios/${studioId}/kilns/${kilnId}`, navOpts);
    await page.getByRole('heading', { level: 1 }).waitFor({ state: 'visible', timeout: 30_000 });
    await prepareKilnLoad(page, variant);
    await captureScreen(page, outDir, `kiln-load${suffix}`, fullPage);
  }

  if (shouldCapture('invoice-compare-readers')) {
    await openRoute(page, baseUrl, `/studios/${studioId}/supplies`, navOpts);
    await page.getByRole('heading', { level: 1, name: 'Clay and supplies' }).waitFor({ state: 'visible', timeout: 30_000 });
    await prepareInvoiceCompare(page, variant, skipCompare);
    await captureScreen(page, outDir, `invoice-compare-readers${suffix}`, fullPage);
  }

  if (shouldCapture('admin-limits')) {
    await openRoute(page, baseUrl, '/admin', navOpts);
    await page.getByRole('heading', { level: 1, name: 'Admin' }).waitFor({ state: 'visible', timeout: 30_000 });
    await captureScreen(page, outDir, `admin-limits${suffix}`, fullPage);
  }

  if (shouldCapture('assistant-suggestions')) {
    await openRoute(page, baseUrl, `/studios/${studioId}/suggestions`, navOpts);
    await page.getByRole('heading', { level: 1, name: 'Assistant suggestions' }).waitFor({ state: 'visible', timeout: 30_000 });
    await captureScreen(page, outDir, `assistant-suggestions${suffix}`, fullPage);
  }
}

async function captureAbLabHero(page, { baseUrl, studioId, demo, outDir, fullPage }) {
  await openRoute(page, baseUrl, `/studios/${studioId}/today`, { variant: 'b', demo });
  await page.evaluate(() => {
    globalThis.localStorage.setItem(
      'sm.ui.ab_stats',
      JSON.stringify({
        a: { views: 6, actions: 2, lastAction: 'Dropped off piece' },
        b: { views: 13, actions: 7, lastAction: 'Advanced piece stage' },
        switches: 3,
      }),
    );
  });
  await openRoute(page, baseUrl, `/studios/${studioId}/today`, { variant: 'b', demo });
  await page.getByRole('heading', { level: 1, name: /^Today,/ }).waitFor({ state: 'visible', timeout: 30_000 });
  const labButton = page.getByRole('button', { name: /A\/B Lab/i });
  await labButton.click();
  await page.getByRole('region', { name: 'A/B testing lab' }).waitFor({ state: 'visible', timeout: 10_000 });
  await captureScreen(page, outDir, 'ab-lab.png', fullPage);
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printUsage();
    return;
  }

  if (!options.demo) {
    if (!options.baseUrl) {
      printUsage();
      throw new Error('Missing --base-url (or pass --demo for offline Demo Clay Co. screenshot generation).');
    }
    if (!options.storageState) {
      printUsage();
      throw new Error('Missing --storage-state pointing to a signed-in Playwright session (or pass --demo).');
    }
  }

  await fs.mkdir(options.outDir, { recursive: true });

  let demoServer = null;
  let baseUrl = options.baseUrl ? normalizeBaseUrl(options.baseUrl) : '';
  let storageStatePath;

  if (options.demo) {
    demoServer = await startDemoViteServer();
    baseUrl = demoServer.baseUrl;
    console.log(`Started Demo Clay Co. Vite sandbox at ${baseUrl}`);
  } else {
    storageStatePath = path.resolve(options.storageState);
    await fs.access(storageStatePath);
  }

  const { chromium } = await import('@playwright/test');
  const browser = await chromium.launch({ headless: true });

  try {
    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: 1,
      colorScheme: 'light',
      reducedMotion: 'reduce',
      ...(storageStatePath ? { storageState: storageStatePath } : {}),
    });

    const page = await context.newPage();
    const studioId = options.demo
      ? options.studioId || DEMO_STUDIO_ID
      : await resolveStudioId(page, baseUrl, options.studioId);
    const kilnId = options.demo
      ? options.kilnId || BIG_SKUTT_ID
      : await resolveKilnId(page, baseUrl, studioId, options.kilnId);

    const shouldCapture = (key) => !options.only || options.only.has(key);
    const variants = options.variant === 'both' ? ['a', 'b'] : [options.variant];

    for (const variant of variants) {
      await captureVariantSet(page, {
        baseUrl,
        studioId,
        kilnId,
        variant,
        demo: options.demo,
        outDir: options.outDir,
        fullPage: options.fullPage,
        skipCompare: options.skipCompare,
        shouldCapture,
      });
    }

    if (shouldCapture('ab-lab') && (options.variant === 'both' || options.variant === 'b')) {
      await captureAbLabHero(page, {
        baseUrl,
        studioId,
        demo: options.demo,
        outDir: options.outDir,
        fullPage: options.fullPage,
      });
    }

    await context.close();
  } finally {
    await browser.close();
    if (demoServer) {
      await demoServer.server.close();
    }
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
