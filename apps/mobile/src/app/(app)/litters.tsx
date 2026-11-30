import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { Button as GluestackButton, ButtonText as GluestackButtonText } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Pressable } from '../../../components/ui/pressable';
import { Text } from '../../../components/ui/text';
import { router, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { api, errorKey, type Litter, type LitterStatus } from '../../lib/api';
import { formatDate } from '../../lib/litters';
import { Button, colors, Loading, Notice, Page, styles } from '../../components/ui';

type LitterPage = { litters: Litter[]; nextOffset: number | null };
const pageSize = 50;

export default function LitterRegistry() {
  const { t, i18n } = useTranslation();
  const [activeLitters, setActiveLitters] = useState<Litter[]>([]);
  const [archivedLitters, setArchivedLitters] = useState<Litter[]>([]);
  const [activeOffset, setActiveOffset] = useState<number | null>(null);
  const [archivedOffset, setArchivedOffset] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState<LitterStatus | null>(null);
  const [error, setError] = useState('');
  const [pageError, setPageError] = useState('');
  const [statusError, setStatusError] = useState('');
  const [busyLitterId, setBusyLitterId] = useState('');
  const [revision, setRevision] = useState(0);
  useFocusEffect(useCallback(() => {
    let active = true;
    setLoading(true); setError('');
    void Promise.all([
      api<LitterPage>(`/litters?status=active&offset=0&limit=${pageSize}`),
      api<LitterPage>(`/litters?status=archived&offset=0&limit=${pageSize}`),
    ]).then(([activePage, archivedPage]) => {
      if (!active) return;
      setActiveLitters(activePage.litters);
      setArchivedLitters(archivedPage.litters);
      setActiveOffset(activePage.nextOffset);
      setArchivedOffset(archivedPage.nextOffset);
    }).catch((cause) => { if (active) setError(errorKey(cause)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  // Retrying must replace the focused request, including its cancellation guard.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revision]));

  async function loadMore(status: LitterStatus) {
    const offset = status === 'active' ? activeOffset : archivedOffset;
    if (offset === null || loadingMore) return;
    setLoadingMore(status); setPageError('');
    try {
      const page = await api<LitterPage>(`/litters?status=${status}&offset=${offset}&limit=${pageSize}`);
      if (status === 'active') {
        setActiveLitters((current) => [...current, ...page.litters]);
        setActiveOffset(page.nextOffset);
      } else {
        setArchivedLitters((current) => [...current, ...page.litters]);
        setArchivedOffset(page.nextOffset);
      }
    } catch (cause) {
      setPageError(errorKey(cause));
    } finally {
      setLoadingMore(null);
    }
  }

  async function changeStatus(litter: Litter) {
    if (busyLitterId) return;
    setBusyLitterId(litter.id); setStatusError('');
    try {
      await api<{ litter: Litter }>(`/litters/${encodeURIComponent(litter.id)}`, {
        status: litter.status === 'active' ? 'archived' : 'active',
      }, 'PATCH');
      setRevision((current) => current + 1);
    } catch (cause) {
      setStatusError(errorKey(cause));
    } finally {
      setBusyLitterId('');
    }
  }

  function renderLitter(litter: Litter) {
    return <Card key={litter.id} className="gap-3 rounded-[10px] border border-border bg-card p-5 shadow-sm">
      <Pressable accessibilityRole="button" accessibilityLabel={`${litter.name}, ${t(`litters.${litter.species}`)}, ${t('litters.born', { date: formatDate(litter.born_on, i18n.language) })}, ${t(`litters.${litter.species}Count`, { count: litter.count })}`} onPress={() => router.push(`/litters/${litter.id}`)} className="gap-3 rounded-[10px] active:opacity-75">
        <Text style={styles.eyebrow}>{t(`litters.${litter.species}`).toLocaleUpperCase(i18n.language)}</Text>
        <Text style={styles.cardTitle}>{litter.name}</Text>
        <Text style={styles.subtitle}>{t('litters.born', { date: formatDate(litter.born_on, i18n.language) })}</Text>
        <View style={styles.row}><Text style={styles.label}>{t(`litters.${litter.species}Count`, { count: litter.count })}</Text><Text style={{ color: colors.primary }} aria-hidden>→</Text></View>
      </Pressable>
      <View style={styles.row}>
        <Text style={styles.eyebrow}>{t(`litters.${litter.status}Status`)}</Text>
        <GluestackButton size="sm" variant="outline" isDisabled={!!busyLitterId} accessibilityLabel={t(litter.status === 'active' ? 'litters.archive' : 'litters.reactivate')} onPress={() => { void changeStatus(litter); }}>
          <GluestackButtonText style={{ color: colors.primary }}>{t(litter.status === 'active' ? 'litters.archive' : 'litters.reactivate')}</GluestackButtonText>
        </GluestackButton>
      </View>
    </Card>;
  }

  return <Page>
    <View style={[styles.section, { marginTop: 16 }]}>
      <Text style={styles.eyebrow}>{t('litters.eyebrow')}</Text>
      <Text style={styles.title}>{t('litters.title')}</Text>
      <Text style={styles.subtitle}>{t('litters.intro')}</Text>
    </View>
    {loading ? <Loading /> : error ? <View style={styles.section}><Notice error message={t(error)} /><Button title={t('common.retry')} onPress={() => setRevision(revision + 1)} secondary /></View> : activeLitters.length === 0 && archivedLitters.length === 0 ? <Card className="mb-6 gap-3 rounded-[10px] border border-[#D4C4B5] bg-[#F3EEE8] px-5 py-8">
      <Text style={styles.eyebrow}>{t('litters.emptyLabel')}</Text>
      <Text style={styles.cardTitle}>{t('litters.emptyTitle')}</Text>
      <Text style={styles.subtitle}>{t('litters.emptyBody')}</Text>
      <Button title={t('litters.new')} onPress={() => router.push('/litters/new')} />
    </Card> : <>
      {!!statusError && <Notice error message={t(statusError)} />}
      <View style={styles.section}>
        <Text style={styles.cardTitle}>{t('litters.activeSection')}</Text>
        {activeLitters.length === 0 ? <Text style={styles.subtitle}>{t('litters.noActive')}</Text> : activeLitters.map(renderLitter)}
        {activeOffset !== null && <Button title={t('litters.loadMore')} secondary busy={loadingMore === 'active'} disabled={!!loadingMore} onPress={() => { void loadMore('active'); }} />}
      </View>
      <View style={styles.section}>
        <Text style={styles.cardTitle}>{t('litters.archivedSection')}</Text>
        {archivedLitters.length === 0 ? <Text style={styles.subtitle}>{t('litters.noArchived')}</Text> : archivedLitters.map(renderLitter)}
        {archivedOffset !== null && <Button title={t('litters.loadMore')} secondary busy={loadingMore === 'archived'} disabled={!!loadingMore} onPress={() => { void loadMore('archived'); }} />}
        {!!pageError && <Notice error message={t(pageError)} />}
      </View>
    </>}
    {!loading && !error && (activeLitters.length > 0 || archivedLitters.length > 0) && <View style={{ gap: 12, marginTop: 8 }}>
      <Button title={t('litters.new')} onPress={() => router.push('/litters/new')} />
    </View>}
  </Page>;
}
