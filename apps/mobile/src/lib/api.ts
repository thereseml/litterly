import { createApiClient } from './api-client';
import { apiUrl, supabase } from './supabase';
import { createPreviewAwareApi } from './preview-api';
import { uiPreviewMode } from './ui-preview';

export { ApiError, errorKey } from './api-client';
export type { DashboardLitter, DashboardPage, DashboardPet, Litter, LitterInput, LitterStatus, Pet, PetInput, PetSex, WeightMeasurement, WeightMeasurementInput } from './api-client';

const liveApi = createApiClient({
  baseUrl: apiUrl,
  getAccessToken: async () => {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session?.access_token ?? null;
  },
});

export const api = createPreviewAwareApi(uiPreviewMode, liveApi);
