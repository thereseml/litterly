import type { CSSProperties } from 'react';

export function normalizeNativeTextStyle(style: unknown): CSSProperties | undefined {
  if (!style) return undefined;

  const flattened: Record<string, unknown> = {};
  const pending = [style];
  while (pending.length) {
    const value = pending.pop();
    if (Array.isArray(value)) {
      for (let index = value.length - 1; index >= 0; index--) pending.push(value[index]);
    }
    else if (value && typeof value === 'object') Object.assign(flattened, value);
  }

  if (typeof flattened.lineHeight === 'number') flattened.lineHeight = `${flattened.lineHeight}px`;
  return flattened as CSSProperties;
}
