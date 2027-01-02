import { configureApiClient } from '@studiomanager/api-client';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { type ReactNode, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '../auth/AuthProvider';
import { buildEnv, readConfig } from '../config';
import { createQueryClient, useClearCacheOnSignOut } from '../queryClient';
import { Body, Screen, Title, usePalette } from '../ui';

const config = readConfig(buildEnv);

export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);
  const palette = usePalette();

  if (!config.auth) {
    return (
      <SafeAreaProvider>
        <Screen edges={['top', 'bottom']}>
          <Title>Sign-in isn&apos;t set up</Title>
          {config.problems.map((problem) => (
            <Body key={problem}>{problem}</Body>
          ))}
          <Body muted>See mobile/README.md.</Body>
        </Screen>
      </SafeAreaProvider>
    );
  }
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider settings={config.auth}>
          <ApiClient baseUrl={config.apiBaseUrl}>
            <StatusBar style="auto" />
            <Stack screenOptions={{ headerShown: false }}>
              {/* The one root screen with a header: it is pushed over the studio, and needs a way back */}
              <Stack.Screen
                name="account"
                options={{
                  headerShown: true,
                  title: 'Your account',
                  headerBackTitle: 'Back',
                  headerStyle: { backgroundColor: palette.surface },
                  headerTintColor: palette.text,
                  contentStyle: { backgroundColor: palette.background },
                }}
              />
            </Stack>
          </ApiClient>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

/** Points the shared API client at the API, with the session's tokens, before any screen queries it. */
function ApiClient({ baseUrl, children }: { baseUrl: string; children: ReactNode }) {
  const { getAccessToken, status } = useAuth();
  useState(() => {
    configureApiClient({ baseUrl, getAccessToken });
  });
  useClearCacheOnSignOut(status);
  return children;
}
