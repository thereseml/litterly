import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { Text } from '../../../components/ui/text';
import { Card } from '../../../components/ui/card';
import { Pressable } from '../../../components/ui/pressable';
import { router, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, Loading, Notice, Page, styles } from '../../components/ui';
import { api, errorKey, type DashboardLitter, type DashboardPage } from '../../lib/api';
import { formatDate } from '../../lib/litters';
import { WeightTrendChart } from '../../components/weight-trend-chart';

const pageSize = 50;

export default function Overview() {
  const { t, i18n } = useTranslation();
  const [litters, setLitters] = useState<DashboardLitter[]>([]);
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  useFocusEffect(useCallback(() => {
    let active = true;
    setLoading(true); setError('');
    void api<DashboardPage>(`/dashboard?offset=0&limit=${pageSize}`).then((page) => {
      if (!active) return;
      setLitters(page.litters);
      setNextOffset(page.nextOffset);
    }).catch((cause) => { if (active) setError(errorKey(cause)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  // Retrying changes this dependency to replace the focused request.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revision]));

  async function loadMore() {
    if (nextOffset === null || loadingMore) return;
    setLoadingMore(true); setError('');
    try {
      const page = await api<DashboardPage>(`/dashboard?offset=${nextOffset}&limit=${pageSize}`);
      setLitters((current) => [...current, ...page.litters]);
      setNextOffset(page.nextOffset);
    } catch (cause) {
      setError(errorKey(cause));
    } finally {
      setLoadingMore(false);
    }
  }

  function renderLitter(litter: DashboardLitter) {
    const hasMeasurements = litter.pets.some((pet) => pet.measurements.length > 0);
    const description = litter.latestWeighIn
      ? t('weights.latestSession', {
        date: formatDate(litter.latestWeighIn.measuredOn, i18n.language),
        measured: litter.latestWeighIn.measuredCount,
        total: litter.latestWeighIn.totalPets,
      })
      : t('weights.empty');
    return <Card key={litter.id} className="gap-3 rounded-[10px] border border-border bg-card p-5 shadow-sm">
      <Pressable accessibilityRole="button" accessibilityLabel={`${litter.name}, ${description}`} onPress={() => router.push(`/litters/${litter.id}`)} className="gap-3 rounded-[10px] active:opacity-75">
        <Text style={styles.eyebrow}>{t(`litters.${litter.species}`).toLocaleUpperCase(i18n.language)}</Text>
        <View style={styles.row}><Text style={styles.cardTitle}>{litter.name}</Text><Text style={styles.label}>{t(`litters.${litter.species}Count`, { count: litter.count })}</Text></View>
        <Text style={styles.subtitle}>{t('litters.born', { date: formatDate(litter.born_on, i18n.language) })}</Text>
      </Pressable>
      {hasMeasurements
        ? <WeightTrendChart bornOn={litter.born_on} pets={litter.pets} compact />
        : <Text style={styles.subtitle}>{t('weights.empty')}</Text>}
      <Text style={styles.label}>{description}</Text>
      <Button title={t('weights.addButton')} secondary onPress={() => router.push(`/litters/${litter.id}?openWeights=1`)} />
    </Card>;
  }

  return <Page>
    <View style={[styles.section, { marginTop: 16 }]}>
      <Text style={styles.eyebrow}>{t('litters.eyebrow')}</Text>
      <Text style={styles.title}>{t('navigation.overview')}</Text>
      <Text style={styles.subtitle}>{t('dashboard.intro')}</Text>
    </View>
    {loading ? <Loading /> : error ? <View style={styles.section}>
      <Notice error message={t(error)} />
      <Button title={t('common.retry')} secondary onPress={() => setRevision((value) => value + 1)} />
    </View> : litters.length === 0 ? <Card className="mb-6 gap-3 rounded-[10px] border border-[#D4C4B5] bg-[#F3EEE8] px-5 py-8">
      <Text style={styles.eyebrow}>{t('dashboard.emptyLabel')}</Text>
      <Text style={styles.cardTitle}>{t('dashboard.emptyTitle')}</Text>
      <Text style={styles.subtitle}>{t('dashboard.emptyBody')}</Text>
      <Button title={t('navigation.litters')} onPress={() => router.push('/litters')} />
    </Card> : <View style={styles.section}>
      {litters.map(renderLitter)}
      {nextOffset !== null && <Button title={t('litters.loadMore')} secondary busy={loadingMore} onPress={() => { void loadMore(); }} />}
    </View>}
  </Page>;
}
