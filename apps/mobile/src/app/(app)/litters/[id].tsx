import { useCallback, useMemo, useRef, useState } from 'react';
import { Animated, KeyboardAvoidingView, Modal, PanResponder, Platform, ScrollView, View } from 'react-native';
import { Card } from '../../../../components/ui/card';
import { Pressable as GluestackPressable } from '../../../../components/ui/pressable';
import { Text } from '../../../../components/ui/text';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { api, errorKey, type DashboardPet, type Litter, type Pet, type WeightMeasurement } from '../../../lib/api';
import { formatDate } from '../../../lib/litters';
import { Button, colors, Field, Loading, Metadata, Notice, Page, SectionHeading, styles } from '../../../components/ui';
import { validateWeightMeasurements, weightMeasurementEntries, type WeightDraft } from '../../../lib/weights';
import { WeightTrendChart } from '../../../components/weight-trend-chart';

export default function LitterDetails() {
  const { id, openWeights } = useLocalSearchParams<{ id: string; openWeights?: string }>();
  return <Page><Details key={id} id={id} openWeights={openWeights === '1'} /></Page>;
}

function Details({ id, openWeights }: { id: string; openWeights: boolean }) {
  const { t, i18n } = useTranslation();
  const [litter, setLitter] = useState<Litter | null>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [weightMeasurements, setWeightMeasurements] = useState<WeightMeasurement[]>([]);
  const [weightModalVisible, setWeightModalVisible] = useState(false);
  const [weightDate, setWeightDate] = useState('');
  const [weightDrafts, setWeightDrafts] = useState<WeightDraft[]>([]);
  const [weightError, setWeightError] = useState('');
  const [weightBusy, setWeightBusy] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const submittingWeight = useRef(false);
  const openWeightsOnLoad = useRef(openWeights);
  const [sheetDragY] = useState(() => new Animated.Value(0));
  const weightPanResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, gesture) => gesture.dy > 8 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
    onPanResponderTerminationRequest: () => false,
    onPanResponderMove: (_, gesture) => sheetDragY.setValue(Math.max(0, gesture.dy)),
    onPanResponderRelease: (_, gesture) => {
      if (!weightBusy && (gesture.dy > 110 || gesture.vy > 0.9)) {
        setWeightModalVisible(false);
      } else {
        Animated.spring(sheetDragY, { toValue: 0, useNativeDriver: false }).start();
      }
    },
    onPanResponderTerminate: () => Animated.spring(sheetDragY, { toValue: 0, useNativeDriver: false }).start(),
  }), [sheetDragY, weightBusy]);
  useFocusEffect(useCallback(() => {
    let active = true;
    setError('');
    void Promise.all([
      api<{ litter: Litter }>(`/litters/${encodeURIComponent(id)}`),
      api<{ pets: Pet[] }>(`/litters/${encodeURIComponent(id)}/pets`),
      api<{ measurements: WeightMeasurement[] }>(`/litters/${encodeURIComponent(id)}/weight-measurements`),
    ]).then(([{ litter }, { pets: nextPets }, { measurements }]) => {
      if (active) {
        setLitter(litter); setPets(nextPets); setWeightMeasurements(measurements);
        if (openWeightsOnLoad.current) {
          openWeightsOnLoad.current = false;
          configureWeightModal(nextPets);
        }
      }
    }).catch((cause) => { if (active) setError(errorKey(cause)); });
    return () => { active = false; };
  // Retry replaces the focused request and its cancellation guard.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, revision]));

  function configureWeightModal(availablePets: Pet[]) {
    sheetDragY.setValue(0);
    setWeightDate(new Date().toISOString().slice(0, 10));
    setWeightDrafts(availablePets.map(({ id: petId }) => ({ pet_id: petId, value: '' })));
    setWeightError('');
    setWeightModalVisible(true);
  }

  function openWeightModal() {
    configureWeightModal(pets);
  }

  function closeWeightModal() {
    if (submittingWeight.current) return;
    sheetDragY.setValue(0);
    setWeightModalVisible(false);
  }

  async function saveWeights() {
    if (submittingWeight.current) return;
    if (!litter) return;
    const invalid = validateWeightMeasurements(weightDate.trim(), weightDrafts, litter.born_on);
    if (invalid) { setWeightError(invalid); return; }
    submittingWeight.current = true;
    setWeightBusy(true); setWeightError('');
    try {
      const { measurements: createdMeasurements } = await api<{ measurements: WeightMeasurement[] }>(`/litters/${encodeURIComponent(id)}/weight-measurements`, {
        measured_on: weightDate.trim(), measurements: weightMeasurementEntries(weightDrafts),
      });
      setWeightMeasurements((current) => [...current, ...createdMeasurements]
        .sort((a, b) => a.measured_on.localeCompare(b.measured_on) || a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id)));
      sheetDragY.setValue(0);
      setWeightModalVisible(false);
    } catch (cause) { setWeightError(errorKey(cause)); }
    finally { submittingWeight.current = false; setWeightBusy(false); }
  }

  return <>{error ? <View style={styles.section}><Notice error message={t(error)} /><Button title={t('common.retry')} secondary onPress={() => { setError(''); setLitter(null); setRevision(revision + 1); }} /></View> : !litter ? <Loading /> : <>
    <View style={styles.section}>
      <Text style={styles.eyebrow}>{t(`litters.${litter.species}`).toLocaleUpperCase(i18n.language)}</Text>
      <Text style={styles.title}>{litter.name}</Text>
      <Text style={styles.subtitle}>{t('litters.born', { date: formatDate(litter.born_on, i18n.language) })}</Text>
      <Text style={styles.cardTitle}>{t(`litters.${litter.species}Count`, { count: litter.count })}</Text>
    </View>
    <Card className="mb-6 gap-3 rounded-[10px] border border-border bg-card p-5 shadow-sm">
      <SectionHeading title={t('litters.parents')} />
      <Metadata label={t('litters.mother')} value={litter.mother_name || t('litters.noParent')} />
      <Metadata label={t('litters.father')} value={litter.father_name || t('litters.noParent')} />
    </Card>
    {!!litter.notes && <Card className="gap-3 rounded-[10px] border border-border bg-card p-5 shadow-sm"><Text style={styles.eyebrow}>{t('litters.notes')}</Text><Text style={styles.subtitle}>{litter.notes}</Text></Card>}
    <Card className="mb-6 gap-3 rounded-[10px] border border-border bg-card p-5 shadow-sm">
      <SectionHeading title={t('weights.history')} />
      {weightMeasurements.length === 0
        ? <Text style={styles.subtitle}>{t('weights.empty')}</Text>
        : <WeightTrendChart bornOn={litter.born_on} pets={pets.map((pet): DashboardPet => ({
          id: pet.id,
          litter_id: pet.litter_id,
          name: pet.name,
          measurements: weightMeasurements.filter((measurement) => measurement.pet_id === pet.id),
        }))} />}
    </Card>
    <View style={[styles.section, { marginTop: 24 }]}>
      <View style={styles.row}>
        <View style={{ flex: 1 }}><SectionHeading title={t('pets.section')} description={t('pets.registeredCount', { registered: pets.length, total: litter.count, kind: t(litter.species === 'cat' ? 'pets.kittens' : 'pets.puppies').toLocaleLowerCase() })} /></View>
      </View>
      {pets.length === 0 ? <Text style={styles.subtitle}>{t('pets.empty')}</Text> : pets.map((pet) => <GluestackPressable key={pet.id} accessibilityRole="button" accessibilityLabel={pet.name} onPress={() => router.push(`/litters/${litter.id}/pets/${pet.id}`)} className="rounded-[10px] active:opacity-75">
        <Card className="rounded-[10px] border border-border bg-card p-5 shadow-sm"><View style={styles.row}><Text style={styles.cardTitle}>{pet.name}</Text><Text style={styles.label}>{t(`pets.${pet.sex}`)}</Text></View></Card>
      </GluestackPressable>)}
      <Button title={t('pets.addButton', { kind: t(litter.species === 'cat' ? 'pets.kittens' : 'pets.puppies').toLocaleLowerCase() })} onPress={() => router.push(`/litters/${litter.id}/pets/new`)} />
      {pets.length > 0 && <Button title={t('weights.addButton')} secondary onPress={openWeightModal} />}
    </View>
    <Modal visible={weightModalVisible} transparent animationType="slide" onRequestClose={closeWeightModal}>
      <KeyboardAvoidingView style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000066', padding: 16 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Animated.View style={{ width: '100%', maxWidth: 560, maxHeight: '92%', alignSelf: 'center', borderRadius: 12, padding: 20, backgroundColor: colors.paper, transform: [{ translateY: sheetDragY }] }}>
          <View {...weightPanResponder.panHandlers} accessible accessibilityRole="button" accessibilityLabel={t('weights.swipeToClose')} accessibilityActions={[{ name: 'activate', label: t('common.close') }]} onAccessibilityAction={closeWeightModal} onAccessibilityTap={closeWeightModal} style={{ height: 44, alignItems: 'center', justifyContent: 'center', marginTop: -8 }}>
            <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: colors.secondary }} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 14 }}>
            <View style={[styles.row, { flexWrap: 'wrap' }]}>
              <Text style={styles.title}>{t('weights.modalTitle')}</Text>
              <GluestackPressable accessibilityRole="button" accessibilityLabel={t('common.close')} disabled={weightBusy} onPress={closeWeightModal} hitSlop={10}>
                <Text style={[styles.label, { color: colors.primary }]}>{t('common.close')}</Text>
              </GluestackPressable>
            </View>
            <Text style={styles.subtitle}>{t('weights.modalIntro')}</Text>
            <Field label={`${t('weights.date')} *`} value={weightDate} onChangeText={(value) => { setWeightDate(value); setWeightError(''); }} placeholder="ÅÅÅÅ-MM-DD" editable={!weightBusy} />
            {pets.map((pet, index) => <Card key={pet.id} className="gap-3 rounded-[10px] border border-border bg-card p-3">
              <Text style={styles.cardTitle}>{pet.name}</Text>
              <Field label={`${pet.name} · ${t('weights.value')} (${t('weights.grams')})`} value={weightDrafts[index]?.value ?? ''} onChangeText={(value) => {
                setWeightDrafts((current) => current.map((draft) => draft.pet_id === pet.id ? { ...draft, value } : draft));
                setWeightError('');
              }} keyboardType="number-pad" inputMode="numeric" editable={!weightBusy} />
            </Card>)}
            {!!weightError && <Notice error message={t(weightError)} />}
            <Button title={t('weights.save')} busy={weightBusy} onPress={saveWeights} />
            <Button title={t('common.cancel')} secondary disabled={weightBusy} onPress={closeWeightModal} />
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  </>}</>;
}
