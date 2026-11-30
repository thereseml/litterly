import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { AppState, Platform } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { supabase, configured } from './supabase';
import { uiPreviewMode, type UiPreviewMode } from './ui-preview';

const AuthContext = createContext<{
  session: Session | null; loading: boolean; previewMode: UiPreviewMode | null; previewEmail: string | null;
}>({ session: null, loading: true, previewMode: null, previewEmail: null });

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(configured && !uiPreviewMode);

  useEffect(() => {
    if (!configured || uiPreviewMode) return;
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, next) => {
      if (!active) return;
      setSession(next);
      setLoading(false);
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (active) { setSession(error ? null : data.session); setLoading(false); }
    }).catch(() => { if (active) setLoading(false); });

    if (Platform.OS !== 'web' && AppState.currentState === 'active') supabase.auth.startAutoRefresh();
    const listener = AppState.addEventListener('change', (state) => {
      if (Platform.OS === 'web') return;
      if (state === 'active') supabase.auth.startAutoRefresh();
      else supabase.auth.stopAutoRefresh();
    });
    return () => { active = false; subscription.unsubscribe(); listener.remove(); supabase.auth.stopAutoRefresh(); };
  }, []);

  return <AuthContext.Provider value={{
    session,
    loading,
    previewMode: uiPreviewMode,
    previewEmail: uiPreviewMode ? 'preview@litterly.test' : null,
  }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
