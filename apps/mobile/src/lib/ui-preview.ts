export type UiPreviewMode = 'sample' | 'empty';

export function resolveUiPreviewMode(isDevelopment: boolean, value: string | undefined): UiPreviewMode | null {
  if (!isDevelopment) return null;
  return value === 'sample' || value === 'empty' ? value : null;
}

export const uiPreviewMode = resolveUiPreviewMode(
  typeof __DEV__ !== 'undefined' && __DEV__,
  process.env.EXPO_PUBLIC_UI_PREVIEW,
);
