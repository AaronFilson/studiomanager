import { useDemoMode } from '../demo/demoMode';

interface Props {
  problems: string[];
}

/** Shown instead of the app when the build has no sign-in settings (e.g. a fresh clone). */
export function AuthNotConfigured({ problems }: Props) {
  const demo = useDemoMode();
  return (
    <main id="main" className="container stack">
      <h1>Sign-in is not configured</h1>
      <p>
        You can explore the interactive <strong>Demo Clay Co.</strong> sandbox right away without configuring an
        identity provider:
      </p>
      <div>
        <button type="button" className="primary" onClick={() => void demo.enterDemo()}>
          Explore Demo Clay Co.
        </button>
      </div>
      <p>
        To connect to a live backend and Microsoft Entra External ID tenant, copy <code>web/.env.example</code> to{' '}
        <code>web/.env.local</code>, fill in the values, and restart the dev server.
      </p>
      <ul>
        {problems.map((problem) => (
          <li key={problem}>{problem}</li>
        ))}
      </ul>
    </main>
  );
}
