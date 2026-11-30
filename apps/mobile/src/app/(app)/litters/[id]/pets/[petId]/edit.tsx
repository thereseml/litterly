import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { Card } from '../../../../../../../components/ui/card';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, ChoiceGroup, Field, Loading, Notice, Page, SectionHeading, styles } from '../../../../../../components/ui';
import { api, errorKey, type Pet, type PetInput, type PetSex } from '../../../../../../lib/api';
import { validatePets } from '../../../../../../lib/pets';

export default function EditPet() {
  const { id, petId } = useLocalSearchParams<{ id: string; petId: string }>();
  return <Page><Editor key={`${id}:${petId}`} litterId={id} petId={petId} /></Page>;
}

function Editor({ litterId, petId }: { litterId: string; petId: string }) {
  const { t } = useTranslation();
  const [pet, setPet] = useState<Pet | null>(null);
  const [name, setName] = useState('');
  const [sex, setSex] = useState<PetSex | ''>('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submitting = useRef(false);

  useEffect(() => {
    let active = true;
    void api<{ pet: Pet }>(`/litters/${encodeURIComponent(litterId)}/pets/${encodeURIComponent(petId)}`)
      .then(({ pet: result }) => {
        if (active) { setPet(result); setName(result.name); setSex(result.sex); setNotes(result.notes ?? ''); }
      }).catch((cause) => { if (active) setError(errorKey(cause)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [litterId, petId]);

  async function save() {
    if (submitting.current || !pet) return;
    const input: PetInput = { name: name.trim(), sex: sex as PetSex, notes: notes.trim() || null };
    const invalid = validatePets([input]);
    if (invalid) { setError(invalid); return; }
    submitting.current = true; setBusy(true); setError('');
    try {
      await api<{ pet: Pet }>(`/litters/${encodeURIComponent(litterId)}/pets/${encodeURIComponent(petId)}`, input, 'PATCH');
      router.replace(`/litters/${litterId}/pets/${petId}`);
    } catch (cause) { setError(errorKey(cause)); }
    finally { submitting.current = false; setBusy(false); }
  }

  if (loading) return <Loading />;
  if (!pet) return <View style={styles.section}><Notice error message={t(error || 'errors.generic')} /><Button title={t('common.back')} secondary onPress={() => router.back()} /></View>;
  return <View style={styles.section}>
    <SectionHeading title={t('pets.editTitle')} />
    <Card className="gap-4 rounded-[10px] border border-border bg-card p-5 shadow-sm">
      <Field label={`${t('pets.name')} *`} value={name} onChangeText={setName} maxLength={100} editable={!busy} />
      <ChoiceGroup label={`${t('pets.sex')} *`} value={sex} disabled={busy} onChange={setSex} options={(['female', 'male'] as const).map((value) => ({ value, label: t(`pets.${value}`) }))} />
      <SectionHeading title={t('litters.optionalDetails')} />
      <Field label={`${t('pets.notes')} (${t('common.optional')})`} value={notes} onChangeText={setNotes} maxLength={2000} multiline editable={!busy} />
      {!!error && <Notice error message={t(error)} />}
      <Button title={t('pets.save')} busy={busy} onPress={save} />
    </Card>
  </View>;
}
