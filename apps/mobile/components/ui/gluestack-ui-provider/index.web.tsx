'use client';
import React, { useEffect, useLayoutEffect } from 'react';
import { OverlayProvider } from '@gluestack-ui/core/overlay/creator';
import { ToastProvider } from '@gluestack-ui/core/toast/creator';

export type ModeType = 'light' | 'dark' | 'system';

export const useSafeLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function setColorMode(mode: 'light' | 'dark') {
  const documentElement = document.documentElement;
  documentElement.classList.remove(mode === 'light' ? 'dark' : 'light');
  documentElement.classList.add(mode);
  documentElement.style.colorScheme = mode;
}

export function GluestackUIProvider({
  mode = 'light',
  ...props
}: {
  mode?: ModeType;
  children?: React.ReactNode;
}) {
  useSafeLayoutEffect(() => {
    if (mode !== 'system') {
      setColorMode(mode);
      return;
    }

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaQuery = (event: MediaQueryListEvent) => setColorMode(event.matches ? 'dark' : 'light');
    setColorMode(media.matches ? 'dark' : 'light');

    media.addListener(handleMediaQuery);

    return () => media.removeListener(handleMediaQuery);
  }, [mode]);

  return (
    <>
      <OverlayProvider>
        <ToastProvider>{props.children}</ToastProvider>
      </OverlayProvider>
    </>
  );
}
