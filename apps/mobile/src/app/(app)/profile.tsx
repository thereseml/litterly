import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { Card } from '../../../components/ui/card';
import { Text } from '../../../components/ui/text';
import { router, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, Field, Loading, Notice, Page, SectionHeading, styles } from '../../components/ui';
import { api, errorKey } from '../../lib/api';
import type { BreederProfile } from '../../lib/api-client';
import { useAuth } from '../../lib/auth';
import { profileInput } from '../../lib/profile';
import { supabase } from '../../lib/supabase';

export default function Profile() {
  const { t } = useTranslation();
  const { session, previewEmail, previewMode } = useAuth();
  const [kennelName, setKennelName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  useFocusEffect(useCallback(() => {
    let active = true;
    setLoading(true);
    setError('');
    setSaved(false);
    setLoadFailed(false);
    void api<{ profile: BreederProfile }>('/profile').then(({ profile }) => {
      if (!active) return;
      setKennelName(profile.kennel_name ?? '');
    }).catch((requestError) => {
      if (active) {
        setError(errorKey(requestError));
        setLoadFailed(true);
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  // Retrying replaces the focused request and its cancellation guard.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revision]));

  async function save() {
    const input = profileInput(kennelName);
    if (!input) {
      setError('profile.lengthError');
      setSaved(false);
      return;
    }
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const { profile } = await api<{ profile: BreederProfile }>('/profile', input, 'PATCH');
      setKennelName(profile.kennel_name ?? '');
      setSaved(true);
    } catch (requestError) {
      setError(errorKey(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    if (previewMode) return;
    setSigningOut(true);
    setError('');
    try {
      const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' });
      if (signOutError) throw signOutError;
      router.replace('/sign-in');
    } catch (signOutError) {
      setError(errorKey(signOutError));
      setSigningOut(false);
    }
  }

  return <Page>
    <View style={[styles.section, { marginTop: 16 }]}>
      <Text style={styles.eyebrow}>{t('profile.eyebrow')}</Text>
      <SectionHeading title={t('profile.title')} description={t('profile.intro')} />
    </View>
    {loading ? <Loading /> : loadFailed ? <View style={styles.section}>
      <Notice error message={t(error)} />
      <Button title={t('common.retry')} onPress={() => setRevision(revision + 1)} secondary />
    </View> : <View style={styles.section}>
      <Card className="gap-4 rounded-[10px] border border-border bg-card p-5 shadow-sm">
      <Field label={t('profile.email')} value={session?.user.email ?? previewEmail ?? ''} editable={false} keyboardType="email-address" />
      {!kennelName && <Text style={styles.subtitle}>{t('profile.empty')}</Text>}
      <Field label={t('profile.kennelName')} value={kennelName} onChangeText={(value) => { setKennelName(value); setSaved(false); }} maxLength={101} editable={!saving && !signingOut} returnKeyType="done" />
      {!!error && <Notice error message={t(error)} />}
      {saved && <Notice message={t('profile.saved')} />}
      <Button title={t('profile.save')} onPress={save} busy={saving} disabled={signingOut} />
      </Card>
    </View>}
    {!previewMode && <View style={{ marginTop: 8 }}>
      <Button title={t('common.signOut')} onPress={signOut} busy={signingOut} secondary disabled={loading || saving} />
    </View>}
  </Page>;
}
