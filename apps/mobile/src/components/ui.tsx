import { type PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Button as GluestackButton, ButtonSpinner, ButtonText } from '../../components/ui/button';
import { Input, InputField } from '../../components/ui/input';
import { Text as GluestackText } from '../../components/ui/text';
import { Textarea, TextareaInput } from '../../components/ui/textarea';
import { Alert, AlertText } from '../../components/ui/alert';
import { Spinner } from '../../components/ui/spinner';
import { Pressable } from '../../components/ui/pressable';

export const colors = {
  paper: '#FAF8F5',
  white: '#FFFFFF',
  ink: '#3D3632',
  muted: '#6B6058',
  subtle: '#9A8F85',
  line: '#E8E2DC',
  primary: '#8B7355',
  primaryLight: '#A68B6A',
  primaryDark: '#6B5344',
  secondary: '#D4C4B5',
  secondaryLight: '#E8DDD3',
  success: '#7DA87B',
  warning: '#D4A574',
  error: '#C97B7B',
  info: '#7BA8C9',
};

export const styles = StyleSheet.create({
  title: { fontFamily: 'Inter', fontSize: 24, lineHeight: 31, fontWeight: '700', color: colors.ink },
  cardTitle: { fontFamily: 'Inter', fontSize: 18, lineHeight: 25, fontWeight: '600', color: colors.ink },
  subtitle: { fontFamily: 'Inter', fontSize: 15, lineHeight: 24, color: colors.muted },
  eyebrow: { fontFamily: 'Inter', fontSize: 12, lineHeight: 18, fontWeight: '500', color: colors.muted },
  section: { gap: 16, marginBottom: 24 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 20,
    gap: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  authCard: { width: '100%', maxWidth: 400, alignSelf: 'center', padding: 24 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  label: { fontFamily: 'Inter', fontSize: 14, lineHeight: 20, fontWeight: '500', color: colors.muted },
});

export function Page({ children }: PropsWithChildren) {
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['left', 'right', 'bottom']}>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: 40, width: '100%', maxWidth: 600, alignSelf: 'center', flexGrow: 1 }}>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

export function SectionHeading({ title, description }: { title: string; description?: string }) {
  return <View style={{ gap: 4 }}>
    <GluestackText style={styles.cardTitle}>{title}</GluestackText>
    {description ? <GluestackText style={styles.subtitle}>{description}</GluestackText> : null}
  </View>;
}

export function Metadata({ label, value }: { label: string; value: string }) {
  return <View style={{ gap: 2 }}>
    <GluestackText style={styles.label}>{label}</GluestackText>
    <GluestackText style={styles.subtitle}>{value}</GluestackText>
  </View>;
}

export function ChoiceGroup<T extends string>({ label, options, value, onChange, disabled = false }: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T | '';
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  return <View style={{ gap: 8 }}>
    <GluestackText style={styles.label}>{label}</GluestackText>
    <View style={{ flexDirection: 'row', gap: 12 }}>
      {options.map((option) => {
        const selected = value === option.value;
        return <Pressable key={option.value} accessibilityRole="radio" accessibilityLabel={option.label} accessibilityState={{ checked: selected, disabled }} disabled={disabled} onPress={() => onChange(option.value)} className={`min-h-12 flex-1 items-center justify-center rounded-md border p-3 ${selected ? 'border-primary bg-[#F3EEE8]' : 'border-border bg-card'}`}>
          <GluestackText style={[styles.label, { color: selected ? colors.primary : colors.muted }]}>{option.label}</GluestackText>
        </Pressable>;
      })}
    </View>
  </View>;
}

export function Button({ title, onPress, busy = false, secondary = false, disabled = false }: {
  title: string; onPress: () => void; busy?: boolean; secondary?: boolean; disabled?: boolean;
}) {
  const { t } = useTranslation();
  return <GluestackButton variant={secondary ? 'outline' : 'default'} isDisabled={disabled || busy} accessibilityLabel={title} accessibilityHint={busy ? t('common.loading') : undefined} onPress={onPress} className="w-full min-h-12">
    {busy && <ButtonSpinner color={secondary ? colors.primary : colors.white} />}
    <ButtonText style={{ fontFamily: 'Inter', fontWeight: '500', fontSize: 14 }}>{title}</ButtonText>
  </GluestackButton>;
}

export function Field({ label, hint, ...props }: TextInputProps & { label: string; hint?: string }) {
  const { editable = true, multiline = false, style, ...inputProps } = props;
  return <View style={{ gap: 6 }}>
    <GluestackText style={styles.label} className="font-sans">{label}</GluestackText>
    {multiline ? <Textarea className="min-h-[120px] rounded-md border border-input bg-white px-3 py-2">
      <TextareaInput {...inputProps} multiline editable={editable} accessibilityLabel={label} aria-label={label} style={style} className="font-sans text-[15px] text-foreground" />
    </Textarea> : <Input className="min-h-12 rounded-md border border-input bg-white px-3">
      <InputField {...inputProps} accessibilityLabel={label} aria-label={label} editable={editable} style={style} className="font-sans text-[15px] text-foreground placeholder:text-[#9A8F85]" />
    </Input>}
    {hint ? <GluestackText style={{ fontFamily: 'Inter', color: colors.muted, fontSize: 12, lineHeight: 18 }}>{hint}</GluestackText> : null}
  </View>;
}

export function Notice({ message, error = false }: { message: string; error?: boolean }) {
  return <Alert variant={error ? 'destructive' : 'default'} accessibilityRole={error ? 'alert' : 'text'} accessibilityLiveRegion="polite" className={error ? 'border-[#C97B7B]/30 bg-[#F9EEEE]' : 'border-[#7DA87B]/30 bg-[#EFF5EE]'}>
    <AlertText className={error ? 'font-sans text-[#A95D5D]' : 'font-sans text-[#5F8A5D]'}>{message}</AlertText>
  </Alert>;
}

export function Loading() {
  const { t } = useTranslation();
  return <View style={{ flex: 1, minHeight: 180, alignItems: 'center', justifyContent: 'center', gap: 14, backgroundColor: colors.paper }}><Spinner color={colors.primary} /><GluestackText style={styles.subtitle}>{t('common.loading')}</GluestackText></View>;
}
