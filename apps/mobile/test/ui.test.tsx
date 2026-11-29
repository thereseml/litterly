import { fireEvent, render } from '@testing-library/react-native';
import { GluestackUIProvider } from '../components/ui/gluestack-ui-provider';
import { Button, Field, Notice } from '../src/components/ui';
import SignIn from '../src/app/sign-in';
import { supabase } from '../src/lib/supabase';

jest.mock('../src/lib/supabase', () => ({
  supabase: { auth: { signInWithOtp: jest.fn(), verifyOtp: jest.fn() } },
}));

jest.mock('../src/lib/api', () => ({ errorKey: () => 'errors.generic' }));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const auth = supabase.auth as unknown as {
  signInWithOtp: jest.Mock;
  verifyOtp: jest.Mock;
};

beforeEach(() => {
  auth.signInWithOtp.mockReset().mockResolvedValue({ error: null });
  auth.verifyOtp.mockReset().mockResolvedValue({ error: null });
});

test('shared controls expose field labels and hints, alerts, and disabled busy actions', async () => {
  const onPress = jest.fn();
  const view = await render(<GluestackUIProvider mode="light">
    <Field label="Breeder name" hint="Optional" />
    <Notice error message="Could not save" />
    <Button title="Save" onPress={onPress} busy />
  </GluestackUIProvider>);

  expect(view.getByLabelText('Breeder name')).toBeOnTheScreen();
  expect(view.getByText('Optional')).toBeOnTheScreen();
  expect(view.getByText('Could not save')).toBeOnTheScreen();
  const save = view.getByRole('button', { name: 'Save' });
  await fireEvent.press(save);
  expect(onPress).not.toHaveBeenCalled();
});

test('sign-in preserves email-code send and verify behavior', async () => {
  const view = await render(<GluestackUIProvider mode="light"><SignIn /></GluestackUIProvider>);
  await fireEvent.changeText(view.getByLabelText('auth.email'), 'breeder@example.com');
  await fireEvent.press(view.getByRole('button', { name: 'auth.sendCode' }));

  expect(auth.signInWithOtp).toHaveBeenCalledWith({
    email: 'breeder@example.com', options: { shouldCreateUser: true },
  });
  await fireEvent.changeText(await view.findByLabelText('auth.code'), '12345678');
  await fireEvent.press(view.getByRole('button', { name: 'auth.verifyCode' }));
  expect(auth.verifyOtp).toHaveBeenCalledWith({ email: 'breeder@example.com', token: '12345678', type: 'email' });
});
