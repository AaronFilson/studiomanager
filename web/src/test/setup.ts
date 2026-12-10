import '@testing-library/jest-dom/vitest';

import { cleanup, configure } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, vi } from 'vitest';

import { resetWakeState } from '../wakeApi';
import { cleanupQueryClients } from './renderApp';
import { ensureServerListening, server } from './server';

type PreparePhotoFn = () => Promise<{ photo: Blob; thumbnail: Blob }>;

const sharedPreparePhoto = vi.hoisted(() => {
  const g = globalThis as typeof globalThis & { __smPreparePhoto?: ReturnType<typeof vi.fn<PreparePhotoFn>> };
  g.__smPreparePhoto ??= vi.fn<PreparePhotoFn>();
  return g.__smPreparePhoto;
});

// jsdom has no canvas to shrink images with, so stand in for it with one worker-wide spy.
vi.mock('../photos', () => ({
  preparePhoto: sharedPreparePhoto,
}));

// A test file's first render (React, the router, the query client) can take several seconds on a
// cold CI runner, longer than findBy's default second, while the page still says "Loading".
configure({ asyncUtilTimeout: 10000 });

// jsdom has no layout engine; the router's scroll restoration calls this on navigation.
window.scrollTo = () => undefined;

beforeAll(() => {
  ensureServerListening();
});

beforeEach(() => {
  sharedPreparePhoto.mockImplementation(() =>
    Promise.resolve({
      photo: new Blob(['full'], { type: 'image/jpeg' }),
      thumbnail: new Blob(['thumb'], { type: 'image/jpeg' }),
    }),
  );
});

afterEach(async () => {
  cleanup();
  await cleanupQueryClients();
  resetWakeState();
  localStorage.clear();
  sessionStorage.clear();
  delete document.documentElement.dataset.ui;
  window.history.replaceState(null, '', '/');
  server.resetHandlers();
  server.events.removeAllListeners();
});
