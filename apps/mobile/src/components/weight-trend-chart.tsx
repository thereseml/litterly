import { Platform, View } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import type { DashboardPet } from '../lib/api-client';
import { weightAgeUnit } from '../lib/weights';
import { colors } from './ui';
import { Text } from '../../components/ui/text';

const chartColors = ['#8B7355', '#7BA8C9', '#7DA87B', '#C97B7B', '#A68B6A', '#788D9F', '#A0A86B', '#A77D9A'];
const viewWidth = 320;

function ageDays(bornOn: string, measuredOn: string) {
  return Math.max(0, Math.floor((Date.parse(`${measuredOn}T00:00:00Z`) - Date.parse(`${bornOn}T00:00:00Z`)) / 86_400_000));
}

export function WeightTrendChart({ bornOn, pets, compact = false }: {
  bornOn: string;
  pets: DashboardPet[];
  compact?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const observations = pets.flatMap((pet) => pet.measurements.map((measurement) => ({
    petId: pet.id,
    age: ageDays(bornOn, measurement.measured_on),
    weight: measurement.weight_grams,
  })));
  if (observations.length === 0) return null;

  const maxAge = Math.max(1, ...observations.map(({ age }) => age));
  const maxWeight = Math.max(...observations.map(({ weight }) => weight));
  const minWeight = Math.min(...observations.map(({ weight }) => weight));
  const weightRange = Math.max(1, maxWeight - minWeight);
  const ageUnit = weightAgeUnit(bornOn);
  const formatAge = (age: number) => ageUnit === 'weeks'
    ? `${new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 }).format(age / 7)} ${t('weights.weeksShort')}`
    : `${age} ${t('weights.daysShort')}`;
  const y = (weight: number) => 72 - ((weight - minWeight) / weightRange) * 54;
  const series = pets.map((pet, index) => ({
    ...pet,
    color: chartColors[index % chartColors.length],
    points: pet.measurements.map((measurement) => ({
      x: 24 + (ageDays(bornOn, measurement.measured_on) / maxAge) * (viewWidth - 48),
      y: y(measurement.weight_grams),
    })),
  })).filter((pet) => pet.points.length > 0);
  const height = compact ? 82 : 132;

  return <View>
    <Svg {...(Platform.OS === 'web' ? {} : { accessible: true })} accessibilityRole="image" accessibilityLabel={t('weights.chartAccessibility', { count: series.length })} width="100%" height={height} viewBox={`0 0 ${viewWidth} 96`} preserveAspectRatio="none">
      {!compact && <>
        <SvgText x={3} y={16} fill={colors.muted} fontSize={9}>{maxWeight}</SvgText>
        <SvgText x={3} y={76} fill={colors.muted} fontSize={9}>{minWeight}</SvgText>
        <SvgText x={24} y={93} fill={colors.muted} fontSize={9}>{formatAge(0)}</SvgText>
        <SvgText x={viewWidth - 24} y={93} fill={colors.muted} fontSize={9} textAnchor="end">{formatAge(maxAge)}</SvgText>
      </>}
      {series.map((pet) => pet.points.length === 1
        ? <Circle key={pet.id} cx={pet.points[0].x} cy={pet.points[0].y} r={3} fill={pet.color} />
        : <Path key={pet.id} d={pet.points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')} fill="none" stroke={pet.color} strokeWidth={compact ? 1.6 : 2} strokeLinecap="round" strokeLinejoin="round" />)}
    </Svg>
    {!compact && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {series.map((pet) => <View key={pet.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: pet.color }} />
        <Text style={styles.legend}>{pet.name}</Text>
      </View>)}
    </View>}
  </View>;
}

const styles = {
  legend: { fontFamily: 'Inter', fontSize: 12, color: colors.muted },
};
