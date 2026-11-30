import { supabase } from '../src/lib/supabase';
import { createClient } from '@supabase/supabase-js';

jest.mock('../src/lib/ui-preview', () => ({ uiPreviewMode: 'sample' }));
jest.mock('react-native-url-polyfill/auto', () => ({}));
jest.mock('expo-secure-store', () => ({ getItemAsync: jest.fn(), setItemAsync: jest.fn(), deleteItemAsync: jest.fn() }));
jest.mock('@supabase/supabase-js', () => ({ createClient: jest.fn(), processLock: {} }));

test('preview mode does not construct or expose a live Supabase client', () => {
  expect(createClient).not.toHaveBeenCalled();
  expect(() => (supabase as unknown as { auth: unknown }).auth).toThrow('Supabase is disabled while the local UI preview is active.');
});
