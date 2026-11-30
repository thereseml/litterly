import { render } from '@testing-library/react-native';
import { Text } from 'react-native';
import { AuthProvider, useAuth } from '../src/lib/auth';
import { supabase } from '../src/lib/supabase';

jest.mock('../src/lib/ui-preview', () => ({ uiPreviewMode: 'sample' }));
jest.mock('../src/lib/supabase', () => ({
  configured: true,
  supabase: {
    auth: {
      onAuthStateChange: jest.fn(),
      getSession: jest.fn(),
      startAutoRefresh: jest.fn(),
      stopAutoRefresh: jest.fn(),
    },
  },
}));

function PreviewProbe() {
  const { loading, previewMode, previewEmail, session } = useAuth();
  return <Text>{`${loading}:${previewMode}:${previewEmail}:${session}`}</Text>;
}

test('preview auth provides a local identity without reading or refreshing Supabase auth', async () => {
  const view = await render(<AuthProvider><PreviewProbe /></AuthProvider>);
  const auth = supabase.auth as unknown as Record<string, jest.Mock>;

  expect(view.getByText('false:sample:preview@litterly.test:null')).toBeOnTheScreen();
  expect(auth.onAuthStateChange).not.toHaveBeenCalled();
  expect(auth.getSession).not.toHaveBeenCalled();
  expect(auth.startAutoRefresh).not.toHaveBeenCalled();
  expect(auth.stopAutoRefresh).not.toHaveBeenCalled();
});
