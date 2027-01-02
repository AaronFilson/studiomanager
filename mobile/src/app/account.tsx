import { Redirect, router } from 'expo-router';

import { useAuth } from '../auth/AuthProvider';
import { AccountSettings } from '../features/Account';
import { Loading, Screen } from '../ui';

/** A person's own account. The root layout gives this screen its header and back button. */
export default function AccountScreen() {
  const auth = useAuth();

  if (auth.status === 'starting') {
    return (
      <Screen edges={['bottom']}>
        <Loading />
      </Screen>
    );
  }
  if (auth.status === 'signedOut') {
    return <Redirect href="/" />;
  }
  return (
    <Screen edges={['bottom']}>
      {/* Home shows the deactivated screen once the account is off */}
      <AccountSettings onDeactivated={() => router.replace('/?choose=1')} />
    </Screen>
  );
}
