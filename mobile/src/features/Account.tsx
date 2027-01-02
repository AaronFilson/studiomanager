import {
  deactivateMyAccountMutation,
  getMeOptions,
  getMeQueryKey,
  reactivateMyAccountMutation,
} from '@studiomanager/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { formatDate } from '../labels';
import { Body, Button, Card, ErrorText, Loading, SectionTitle, Title } from '../ui';

/**
 * A person's own account: who they're signed in as, and switching the account off (ADR 28).
 * Deactivating takes a second, explicit yes, and the choice stays on screen if the API refuses.
 */
export function AccountSettings({ onDeactivated }: { onDeactivated: () => void }) {
  const queryClient = useQueryClient();
  const me = useQuery(getMeOptions());
  const [confirming, setConfirming] = useState(false);
  const deactivate = useMutation({
    ...deactivateMyAccountMutation(),
    onSuccess: (account) => {
      // The home screen reads this, and shows the deactivated screen instead of the studios
      queryClient.setQueryData(getMeQueryKey(), account);
      onDeactivated();
    },
  });

  if (me.isPending) return <Loading />;
  if (me.isError) {
    return (
      <View style={styles.list}>
        <ErrorText error={me.error} />
        <Button label="Try again" onPress={() => void me.refetch()} />
      </View>
    );
  }
  const { account } = me.data;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Card>
        <SectionTitle>{account.displayName ?? 'Your account'}</SectionTitle>
        {account.email ? <Body selectable>{account.email}</Body> : null}
        <Body muted>Your name and email come from the service you sign in with.</Body>
      </Card>

      <Card>
        <SectionTitle>Deactivate your account</SectionTitle>
        <Body>This switches your account off until you sign in and switch it back on. While it&apos;s off:</Body>
        <Body>• You can&apos;t use Studio Manager, in any studio.</Body>
        <Body>• Your API tokens and any assistant you connected stop working.</Body>
        <Body>• Studio notices wait in your inbox and aren&apos;t emailed to you.</Body>
        <Body muted>
          Your studios keep you as a member, shown as deactivated, with your role, your pieces and your balance as they
          are. Deactivating doesn&apos;t delete your account or anything in it.
        </Body>
        {deactivate.isError && <ErrorText error={deactivate.error} />}
        {confirming ? (
          <View style={styles.list}>
            <Body>Deactivate your account now?</Body>
            <Button
              primary
              label={deactivate.isPending ? 'Deactivating…' : 'Yes, deactivate my account'}
              disabled={deactivate.isPending}
              onPress={() => deactivate.mutate({})}
            />
            <Button label="Keep my account on" disabled={deactivate.isPending} onPress={() => setConfirming(false)} />
          </View>
        ) : (
          <Button label="Deactivate my account…" onPress={() => setConfirming(true)} />
        )}
      </Card>
    </ScrollView>
  );
}

/**
 * What a signed-in person sees while their account is deactivated (ADR 28). The API refuses them
 * everything else, so this offers the two things that still work: switching it back on, and
 * signing out.
 */
export function DeactivatedAccount({ deactivatedAt, onSignOut }: { deactivatedAt: string; onSignOut: () => void }) {
  const queryClient = useQueryClient();
  const reactivate = useMutation({
    ...reactivateMyAccountMutation(),
    onSuccess: async (account) => {
      queryClient.setQueryData(getMeQueryKey(), account);
      // Whatever was asked for while the account was off was refused; ask again
      await queryClient.invalidateQueries();
    },
  });

  return (
    <View style={styles.content}>
      <Title>Your account is deactivated</Title>
      <Body>
        You switched it off on {formatDate(deactivatedAt)}. Your studios still have you as a member, with the role you
        had, and nothing of yours was removed.
      </Body>
      <Body muted>While it&apos;s off you can&apos;t use Studio Manager, and studio notices aren&apos;t emailed to you.</Body>
      {reactivate.isError && <ErrorText error={reactivate.error} />}
      <Button
        primary
        label={reactivate.isPending ? 'Reactivating…' : 'Reactivate my account'}
        disabled={reactivate.isPending}
        onPress={() => reactivate.mutate({})}
      />
      <Button label="Sign out" onPress={onSignOut} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12, paddingBottom: 32 },
  list: { gap: 8 },
});
