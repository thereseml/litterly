import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { PropsWithChildren } from 'react';
import { render } from '@testing-library/react-native';
import { Text } from 'react-native';
import { GluestackUIProvider } from '../components/ui/gluestack-ui-provider';

jest.mock('@gluestack-ui/core/overlay/creator', () => ({
  OverlayProvider: ({ children }: PropsWithChildren) => children,
}));

jest.mock('@gluestack-ui/core/toast/creator', () => ({
  ToastProvider: ({ children }: PropsWithChildren) => children,
}));

test('Gluestack theme preserves Litterly tokens and renders under its provider', async () => {
  const css = readFileSync(resolve(__dirname, '../global.css'), 'utf8');
  const view = await render(<GluestackUIProvider mode="light"><Text>Theme child</Text></GluestackUIProvider>);

  expect(css).toContain('--primary: 139 115 85');
  expect(css).toContain('--background: 250 248 245');
  expect(css).toContain('--foreground: 61 54 50');
  expect(css).toContain('--font-sans: \'Inter\'');
  expect(view.getByText('Theme child')).toBeOnTheScreen();
});
