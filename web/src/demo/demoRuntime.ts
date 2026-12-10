import type { Auth } from '../auth/auth';
import { createDemoTransport, type DemoTransport } from './demoTransport';

export interface DemoRuntime {
  transport: DemoTransport;
  createAuth: (onExit: () => Promise<void>) => Auth;
}

export function createDemoRuntime(): DemoRuntime {
  const transport = createDemoTransport();
  return {
    transport,
    createAuth: (onExit) => ({
      isAuthenticated: true,
      user: { name: 'Mara Lindqvist', username: 'mara@democlay.example' },
      signIn: () => Promise.resolve(),
      signOut: () => onExit(),
      getAccessToken: () => Promise.resolve('demo-sandbox-token'),
    }),
  };
}
