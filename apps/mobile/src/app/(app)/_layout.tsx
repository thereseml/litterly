import { router, Stack, usePathname } from 'expo-router';
import { Image, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable as GluestackPressable } from '../../../components/ui/pressable';
import { Text } from '../../../components/ui/text';
import { useTranslation } from 'react-i18next';
import { colors, styles } from '../../components/ui';

export default function AppLayout() {
  const { t } = useTranslation();
  const pathname = usePathname();
  const showBottomNavigation = pathname === '/' || pathname === '/litters';
  return <View style={{ flex: 1 }}><Stack screenOptions={{ headerStyle: { backgroundColor: colors.paper }, headerTintColor: colors.primary, headerTitleStyle: { fontFamily: 'Inter', fontSize: 16, fontWeight: '600', color: colors.ink }, headerShadowVisible: false, contentStyle: { backgroundColor: colors.paper }, headerBackTitle: t('common.back'), headerRight: () => <GluestackPressable accessibilityRole="button" accessibilityLabel={t('profile.open')} onPress={() => router.push('/profile')} hitSlop={8} className="h-10 w-10 items-center justify-center"><View style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center', gap: 2 }}><View style={{ width: 7, height: 7, borderRadius: 4, borderWidth: 1.2, borderColor: colors.primary }} /><View style={{ width: 14, height: 7, borderTopLeftRadius: 8, borderTopRightRadius: 8, borderWidth: 1.2, borderBottomWidth: 0, borderColor: colors.primary }} /></View></GluestackPressable> }}>
    <Stack.Screen name="index" options={{ title: t('common.brand'), headerTitle: () => <Image source={require('../../../assets/litterly-logo.png')} accessibilityLabel={t('common.brand')} resizeMode="contain" style={{ width: 116, height: 38 }} /> }} />
    <Stack.Screen name="litters" options={{ title: t('litters.title') }} />
    <Stack.Screen name="profile" options={{ title: t('profile.title'), headerRight: () => null }} />
    <Stack.Screen name="litters/new" options={{ title: t('litters.new') }} />
    <Stack.Screen name="litters/[id]" options={{ title: t('litters.details') }} />
    <Stack.Screen name="litters/[id]/pets/new" options={{ title: t('pets.addTitleShort') }} />
    <Stack.Screen name="litters/[id]/pets/[petId]/index" options={{ title: t('pets.details') }} />
    <Stack.Screen name="litters/[id]/pets/[petId]/edit" options={{ title: t('pets.edit') }} />
  </Stack>{showBottomNavigation ? <SafeAreaView edges={['bottom']} style={{ borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.white }}>
    <View style={{ height: 54, flexDirection: 'row', alignItems: 'stretch' }}>
      {([
        { path: '/', label: 'navigation.overview' },
        { path: '/litters', label: 'navigation.litters' },
      ] as const).map(({ path, label }) => {
        const selected = pathname === path;
        return <GluestackPressable key={path} accessibilityRole="tab" accessibilityLabel={t(label)} accessibilityState={{ selected }} onPress={() => router.replace(path)} className="min-h-12 flex-1 items-center justify-center px-3">
          <Text style={[styles.label, { color: selected ? colors.primary : colors.muted }]}>{t(label)}</Text>
        </GluestackPressable>;
      })}
    </View>
  </SafeAreaView> : null}</View>;
}
