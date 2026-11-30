import { ApiError } from './api-client';
import type { BreederProfile, Litter, LitterInput, Pet, PetInput, WeightMeasurement, WeightMeasurementInput } from './api-client';
import type { UiPreviewMode } from './ui-preview';

type PreviewState = {
  litters: Litter[];
  pets: Pet[];
  measurements: WeightMeasurement[];
  profile: BreederProfile;
};

type Request = <T>(path: string, body?: object, method?: 'POST' | 'PATCH') => Promise<T>;

const createdAt = '2026-04-01T12:00:00.000Z';

function createInitialState(mode: UiPreviewMode): PreviewState {
  if (mode === 'empty') return { litters: [], pets: [], measurements: [], profile: { kennel_name: null } };

  const litter: Litter = {
    id: 'preview-litter-1', owner_id: 'preview-owner', species: 'cat', name: 'Vårkullen',
    born_on: '2026-04-01', count: 3, mother_name: 'Maja', father_name: 'Milo',
    notes: 'En lugn och nyfiken kull.', created_at: createdAt, status: 'active',
  };
  const pets: Pet[] = [
    { id: 'preview-pet-1', litter_id: litter.id, name: 'Luna', sex: 'female', notes: null, created_at: createdAt, updated_at: createdAt },
    { id: 'preview-pet-2', litter_id: litter.id, name: 'Sixten', sex: 'male', notes: 'Nyfiken.', created_at: createdAt, updated_at: createdAt },
    { id: 'preview-pet-3', litter_id: litter.id, name: 'Nova', sex: 'female', notes: null, created_at: createdAt, updated_at: createdAt },
  ];
  const measurements: WeightMeasurement[] = [
    { id: 'preview-weight-1', pet_id: pets[0].id, measured_on: '2026-04-02', weight_grams: 120, created_at: createdAt },
    { id: 'preview-weight-2', pet_id: pets[0].id, measured_on: '2026-04-05', weight_grams: 185, created_at: '2026-04-05T12:00:00.000Z' },
    { id: 'preview-weight-3', pet_id: pets[1].id, measured_on: '2026-04-02', weight_grams: 135, created_at: createdAt },
    { id: 'preview-weight-4', pet_id: pets[1].id, measured_on: '2026-04-05', weight_grams: 205, created_at: '2026-04-05T12:00:00.000Z' },
    { id: 'preview-weight-5', pet_id: pets[2].id, measured_on: '2026-04-02', weight_grams: 128, created_at: createdAt },
    { id: 'preview-weight-6', pet_id: pets[2].id, measured_on: '2026-04-05', weight_grams: 195, created_at: '2026-04-05T12:00:00.000Z' },
  ];
  return { litters: [litter], pets, measurements, profile: { kennel_name: 'Solgläntans katteri' } };
}

export function createPreviewApi(mode: UiPreviewMode): Request {
  const state = createInitialState(mode);
  let nextId = 1;

  async function request<T>(path: string, body?: object, method?: 'POST' | 'PATCH'): Promise<T> {
    const url = new URL(path, 'http://localhost');
    const segments = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
    const verb = method ?? (body ? 'POST' : 'GET');
    let result: unknown;

    if (segments[0] === 'profile') {
      if (verb === 'PATCH') state.profile = { ...(body as { kennel_name: string | null }) };
      result = { profile: state.profile };
    } else if (segments[0] === 'dashboard') {
      const litters = state.litters.filter((litter) => litter.status === 'active');
      const pets = state.pets.filter((pet) => litters.some((litter) => litter.id === pet.litter_id));
      const dashboardLitters = litters.map((litter) => {
        const litterPets = pets.filter((pet) => pet.litter_id === litter.id).map((pet) => ({
          ...pet,
          measurements: state.measurements.filter((measurement) => measurement.pet_id === pet.id)
            .sort((a, b) => a.measured_on.localeCompare(b.measured_on) || a.created_at.localeCompare(b.created_at))
            .slice(-6),
        }));
        const latestDate = litterPets.flatMap((pet) => pet.measurements).map((measurement) => measurement.measured_on).sort().at(-1);
        const measuredCount = new Set(litterPets.flatMap((pet) => pet.measurements)
          .filter((measurement) => measurement.measured_on === latestDate).map((measurement) => measurement.pet_id)).size;
        return {
          ...litter,
          pets: litterPets,
          latestWeighIn: latestDate ? { measuredOn: latestDate, measuredCount, totalPets: litterPets.length } : null,
        };
      });
      result = { litters: dashboardLitters, nextOffset: null };
    } else if (segments[0] === 'litters' && segments.length === 1) {
      if (verb === 'POST') {
        const litter: Litter = { ...(body as LitterInput), id: `preview-litter-${nextId++}`, owner_id: 'preview-owner', created_at: createdAt, status: 'active' };
        state.litters.unshift(litter);
        result = { litter };
      } else {
        const status = url.searchParams.get('status') ?? 'active';
        const offset = Number(url.searchParams.get('offset') ?? 0);
        const limit = Number(url.searchParams.get('limit') ?? 50);
        const litters = state.litters.filter((litter) => litter.status === status)
          .sort((a, b) => b.born_on.localeCompare(a.born_on) || a.id.localeCompare(b.id));
        const page = litters.slice(offset, offset + limit + 1);
        result = { litters: page.slice(0, limit), nextOffset: page.length > limit ? offset + limit : null };
      }
    } else if (segments[0] === 'litters' && segments[1]) {
      const litterId = segments[1];
      const litter = state.litters.find((item) => item.id === litterId);
      if (!litter) throw new ApiError('NOT_FOUND', 404);

      if (segments.length === 2 && verb === 'PATCH') {
        Object.assign(litter, body);
        result = { litter };
      } else if (segments.length === 2) {
        result = { litter };
      } else if (segments[2] === 'weight-measurements' && segments.length === 3) {
        if (verb === 'POST') {
          const input = body as { measured_on: string; measurements: WeightMeasurementInput[] };
          if (input.measured_on < litter.born_on) throw new ApiError('VALIDATION_ERROR', 400);
          const measurements = input.measurements.map((item) => ({
            ...item, id: `preview-weight-${nextId++}`, measured_on: input.measured_on, created_at: createdAt,
          }));
          state.measurements.push(...measurements);
          result = { measurements };
        } else {
          const petIds = state.pets.filter((pet) => pet.litter_id === litterId).map((pet) => pet.id);
          result = { measurements: state.measurements.filter((measurement) => petIds.includes(measurement.pet_id)) };
        }
      } else if (segments[2] === 'pets' && segments.length === 3) {
        if (verb === 'POST') {
          const input = body as { pets: PetInput[] };
          const pets = input.pets.map((item) => ({
            ...item, id: `preview-pet-${nextId++}`, litter_id: litterId, created_at: createdAt, updated_at: createdAt,
          }));
          state.pets.push(...pets);
          result = { pets };
        } else {
          result = { pets: state.pets.filter((pet) => pet.litter_id === litterId) };
        }
      } else if (segments[2] === 'pets' && segments[3]) {
        const petId = segments[3];
        const pet = state.pets.find((item) => item.id === petId && item.litter_id === litterId);
        if (!pet) throw new ApiError('NOT_FOUND', 404);

        if (segments[4] === 'weight-measurements' && verb === 'GET') {
          result = { measurements: state.measurements.filter((item) => item.pet_id === petId) };
        } else if (segments.length === 4 && verb === 'PATCH') {
          Object.assign(pet, body, { updated_at: createdAt });
          result = { pet };
        } else if (segments.length === 4) {
          result = { pet };
        }
      }
    }

    if (result === undefined) throw new ApiError('NOT_FOUND', 404);
    return result as T;
  }

  return request;
}

export function createPreviewAwareApi(mode: UiPreviewMode | null, liveApi: Request): Request {
  const previewApi = mode ? createPreviewApi(mode) : null;
  return <T>(path: string, body?: object, method?: 'POST' | 'PATCH') =>
    previewApi ? previewApi<T>(path, body, method) : liveApi<T>(path, body, method);
}
