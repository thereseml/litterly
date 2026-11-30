import { fireEvent, renderRouter, screen, testRouter, waitFor } from 'expo-router/testing-library';
import { userEvent } from '@testing-library/react-native';
import type { ComponentType } from 'react';
import { Text } from 'react-native';
import AppLayout from '../src/app/(app)/_layout';
import Overview from '../src/app/(app)/index';
import ProfileScreen from '../src/app/(app)/profile';
import LitterList from '../src/app/(app)/litters';
import NewLitter from '../src/app/(app)/litters/new';
import LitterDetails from '../src/app/(app)/litters/[id]';
import PetDetails from '../src/app/(app)/litters/[id]/pets/[petId]/index';
import AddPets from '../src/app/(app)/litters/[id]/pets/new';
import EditPet from '../src/app/(app)/litters/[id]/pets/[petId]/edit';

const mockSignOut = jest.fn();
const mockApi = jest.fn();

jest.mock('../src/lib/api', () => ({
  api: (...args: unknown[]) => mockApi(...args),
  errorKey: () => 'errors.generic',
}));

jest.mock('../src/lib/auth', () => ({
  useAuth: () => ({ session: { user: { email: 'breeder@example.com' } } }),
}));

jest.mock('../src/lib/supabase', () => ({
  supabase: { auth: { signOut: (...args: unknown[]) => mockSignOut(...args) } },
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, options?: { count?: number; date?: string }) => options?.date ? `${key} ${options.date}` : options?.count !== undefined ? `${key} ${options.count}` : key, i18n: { language: 'sv' } }),
}));

const EmptyRoute = () => null;

const routes: Record<string, ComponentType> = {
  '(app)/_layout': AppLayout,
  '(app)/index': Overview,
  '(app)/litters': LitterList,
  '(app)/litters/new': NewLitter,
  '(app)/litters/[id]': () => <Text>Litter details</Text>,
  '(app)/litters/[id]/pets/new': AddPets,
  '(app)/litters/[id]/pets/[petId]/index': EmptyRoute,
  '(app)/litters/[id]/pets/[petId]/edit': EditPet,
  '(app)/profile': ProfileScreen,
  'sign-in': () => <Text>Sign in</Text>,
};

const weightRoutes = {
  ...routes,
  '(app)/litters/[id]': LitterDetails,
  '(app)/litters/[id]/pets/[petId]/index': PetDetails,
};

const petRoutes = {
  ...routes,
  '(app)/litters/[id]/pets/[petId]/index': PetDetails,
};

beforeEach(() => {
  mockSignOut.mockReset().mockResolvedValue({ error: null });
  mockApi.mockReset().mockResolvedValue({ profile: { kennel_name: null } });
});

test('opens the profile from a nested screen and returns with back navigation', async () => {
  await renderRouter(routes, { initialUrl: '/litters/litter-id' });
  await screen.findByText('Litter details');
  await fireEvent.press(screen.getByRole('button', { name: 'profile.open' }));

  expect(screen).toHavePathname('/profile');
  await testRouter.back('/litters/litter-id');
  expect(screen.getByText('Litter details')).toBeOnTheScreen();
});

test('bottom navigation switches between overview and the litter registry', async () => {
  mockApi.mockResolvedValue({ litters: [], nextOffset: null });
  await renderRouter(routes, { initialUrl: '/' });
  const overviewTab = screen.getByRole('tab', { name: 'navigation.overview' });
  expect(overviewTab.props.accessibilityState).toMatchObject({ selected: true });
  await fireEvent.press(screen.getByRole('tab', { name: 'navigation.litters' }));
  expect(await screen.findByText('litters.emptyTitle')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('tab', { name: 'navigation.overview' }));
  expect(overviewTab.props.accessibilityState).toMatchObject({ selected: true });
});

test('overview shows individual trends and opens weight entry for the selected litter', async () => {
  const litter = { id: 'litter-id', species: 'cat', name: 'Vårkullen', born_on: '2024-03-01', count: 2, owner_id: 'owner-id', created_at: '2024-03-01T00:00:00Z', mother_name: null, father_name: null, notes: null, status: 'active' };
  const pet = { id: 'pet-1', litter_id: litter.id, name: 'Luna', sex: 'female', notes: null, created_at: litter.created_at, updated_at: litter.created_at };
  const measurements = [{ id: 'weight-1', pet_id: pet.id, weight_grams: 120, measured_on: '2024-03-02', created_at: '2024-03-02T10:00:00Z' }];
  mockApi.mockImplementation((path: string) => {
    if (path.startsWith('/dashboard')) return Promise.resolve({
      litters: [{ ...litter, pets: [{ id: pet.id, litter_id: pet.litter_id, name: pet.name, measurements }], latestWeighIn: { measuredOn: '2024-03-02', measuredCount: 1, totalPets: 1 } }],
      nextOffset: null,
    });
    if (path === `/litters/${litter.id}`) return Promise.resolve({ litter });
    if (path === `/litters/${litter.id}/pets`) return Promise.resolve({ pets: [pet] });
    return Promise.resolve({ measurements: [] });
  });
  await renderRouter(weightRoutes, { initialUrl: '/' });
  expect(await screen.findByText('Vårkullen')).toBeOnTheScreen();
  expect(screen.getByLabelText('weights.chartAccessibility 1')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'weights.addButton' }));
  expect(await screen.findByLabelText('weights.date *')).toBeOnTheScreen();
  expect(mockApi).toHaveBeenCalledWith(`/litters/${litter.id}`);
  expect(mockApi).toHaveBeenCalledWith(`/litters/${litter.id}/pets`);
});

test('overview explains unmeasured litters and loads further active litter cards', async () => {
  const litter = { id: 'litter-id', species: 'dog', name: 'Valpkullen', born_on: '2024-03-01', count: 2, owner_id: 'owner-id', created_at: '2024-03-01T00:00:00Z', mother_name: null, father_name: null, notes: null, status: 'active', pets: [], latestWeighIn: null };
  const nextLitter = { ...litter, id: 'next-litter-id', name: 'Nästa valpkull' };
  mockApi.mockImplementation((path: string) => path.includes('offset=50')
    ? Promise.resolve({ litters: [nextLitter], nextOffset: null })
    : Promise.resolve({ litters: [litter], nextOffset: 50 }));
  await renderRouter(routes, { initialUrl: '/' });
  expect(await screen.findByText('Valpkullen')).toBeOnTheScreen();
  expect(screen.getAllByText('weights.empty').length).toBeGreaterThan(0);
  expect(screen.queryByLabelText(/weights.chartAccessibility/)).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'litters.loadMore' }));
  expect(await screen.findByText('Nästa valpkull')).toBeOnTheScreen();
});

test('litter detail identifies each offspring trend accessibly', async () => {
  const litter = { id: 'litter-id', species: 'cat', name: 'Vårkullen', born_on: '2024-03-01', count: 2, owner_id: 'owner-id', created_at: '2024-03-01T00:00:00Z', mother_name: null, father_name: null, notes: null, status: 'active' };
  const pets = [
    { id: 'pet-1', litter_id: litter.id, name: 'Luna', sex: 'female', notes: null, created_at: litter.created_at, updated_at: litter.created_at },
    { id: 'pet-2', litter_id: litter.id, name: 'Sixten', sex: 'male', notes: null, created_at: litter.created_at, updated_at: litter.created_at },
  ];
  const measurements = [
    { id: 'weight-1', pet_id: 'pet-1', weight_grams: 120, measured_on: '2024-03-02', created_at: '2024-03-02T10:00:00Z' },
    { id: 'weight-2', pet_id: 'pet-2', weight_grams: 128, measured_on: '2024-03-02', created_at: '2024-03-02T10:01:00Z' },
  ];
  mockApi.mockImplementation((path: string) => path === `/litters/${litter.id}`
    ? Promise.resolve({ litter })
    : path === `/litters/${litter.id}/pets`
      ? Promise.resolve({ pets })
      : Promise.resolve({ measurements }));
  await renderRouter(weightRoutes, { initialUrl: `/litters/${litter.id}` });
  expect(await screen.findByLabelText('weights.chartAccessibility 2')).toBeOnTheScreen();
  expect(screen.getAllByText('Luna').length).toBeGreaterThan(0);
  expect(screen.getAllByText('Sixten').length).toBeGreaterThan(0);
  expect(mockApi).toHaveBeenCalledWith(`/litters/${litter.id}/weight-measurements`);
});

test('signs out locally from the profile and replaces the route with sign-in', async () => {
  await renderRouter(routes, { initialUrl: '/profile' });
  await screen.findByText('profile.title');
  await fireEvent.press(screen.getByRole('button', { name: 'common.signOut' }));

  expect(mockSignOut).toHaveBeenCalledWith({ scope: 'local' });
  expect(screen).toHavePathname('/sign-in');
});

test('saves the optional kennel name using a mocked signed-in session', async () => {
  await renderRouter(routes, { initialUrl: '/profile' });
  await screen.findByText('profile.empty');
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('profile.kennelName'), 'Solsken');
  await user.press(screen.getByRole('button', { name: 'profile.save' }));

  expect(mockApi).toHaveBeenCalledWith('/profile', { kennel_name: 'Solsken' }, 'PATCH');
  expect(await screen.findByText('profile.saved')).toBeOnTheScreen();
});

test('registers a pet with Gluestack fields and sex selection', async () => {
  const litter = { id: 'litter-id', species: 'cat', name: 'Vårkullen', born_on: '2024-03-01', count: 1, owner_id: 'owner-id', created_at: '2024-03-01T00:00:00Z', mother_name: null, father_name: null, notes: null };
  mockApi.mockImplementation((path: string) => path.endsWith('/pets')
    ? Promise.resolve({ pets: [] }) : Promise.resolve({ litter }));
  await renderRouter(routes, { initialUrl: '/litters/litter-id/pets/new' });
  await screen.findByLabelText('pets.name *');
  await fireEvent.changeText(screen.getByLabelText('pets.name *'), 'Kattunge Sol');
  await fireEvent.press(screen.getByRole('radio', { name: 'pets.male' }));
  await fireEvent.press(screen.getByRole('button', { name: 'pets.saveCount 1' }));

  await waitFor(() => expect(mockApi).toHaveBeenCalledWith('/litters/litter-id/pets', {
    pets: [{ name: 'Kattunge Sol', sex: 'male', notes: null }],
  }));
});

test('edits a pet with Gluestack controls and preserves the patch payload', async () => {
  const pet = { id: 'pet-id', litter_id: 'litter-id', name: 'Kattunge Sol', sex: 'female', notes: null, created_at: '2024-03-01T00:00:00Z', updated_at: '2024-03-01T00:00:00Z' };
  mockApi.mockImplementation((path: string) => path.endsWith('/weight-measurements')
    ? Promise.resolve({ measurements: [] }) : Promise.resolve({ pet }));
  await renderRouter(petRoutes, { initialUrl: '/litters/litter-id/pets/pet-id/edit' });
  await screen.findByLabelText('pets.name *');
  await fireEvent.changeText(screen.getByLabelText('pets.name *'), 'Sol');
  await fireEvent.press(screen.getByRole('radio', { name: 'pets.male' }));
  await fireEvent.changeText(screen.getByLabelText('pets.notes (common.optional)'), 'Växer fint');
  await fireEvent.press(screen.getByRole('button', { name: 'pets.save' }));

  await waitFor(() => expect(mockApi).toHaveBeenCalledWith('/litters/litter-id/pets/pet-id', {
    name: 'Sol', sex: 'male', notes: 'Växer fint',
  }, 'PATCH'));
});

test('litter card exposes species, name, date, and count before navigation', async () => {
  const litter = { id: 'litter-id', species: 'cat', name: 'Vårkullen', born_on: '2024-03-01', count: 2, owner_id: 'owner-id', created_at: '2024-03-01T00:00:00Z', mother_name: null, father_name: null, notes: null, status: 'active' };
  mockApi.mockImplementation((path: string) => path.includes('status=active')
    ? Promise.resolve({ litters: [litter], nextOffset: null })
    : Promise.resolve({ litters: [], nextOffset: null }));
  await renderRouter(routes, { initialUrl: '/litters' });
  await screen.findByText('Vårkullen');
  expect(screen.getByText('LITTERS.CAT')).toBeOnTheScreen();
  expect(screen.getByText(/litters\.born/)).toBeOnTheScreen();
  expect(screen.getByText('litters.catCount 2')).toBeOnTheScreen();
  const card = screen.getByRole('button', { name: /Vårkullen.*litters\.cat.*litters\.born.*litters\.catCount 2/ });
  await fireEvent.press(card);

  expect(screen).toHavePathname('/litters/litter-id');
});

test('empty litter state explains the next step and opens litter registration', async () => {
  mockApi.mockResolvedValue({ litters: [], nextOffset: null });
  await renderRouter(routes, { initialUrl: '/litters' });
  expect(await screen.findByText('litters.emptyTitle')).toBeOnTheScreen();
  expect(screen.getByText('litters.emptyBody')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'litters.new' }));

  expect(screen).toHavePathname('/litters/new');
});

test('Kullar keeps active litters first, paginates each status, and supports archive and reactivate', async () => {
  const active = { id: 'active-id', species: 'cat', name: 'Aktiva kullen', born_on: '2024-03-01', count: 2, owner_id: 'owner-id', created_at: '2024-03-01T00:00:00Z', mother_name: null, father_name: null, notes: null, status: 'active' };
  const nextActive = { ...active, id: 'next-id', name: 'Nästa aktiva kull' };
  const archived = { ...active, id: 'archived-id', name: 'Arkiverade kullen', status: 'archived' };
  let currentStatus: 'active' | 'archived' = 'active';
  mockApi.mockImplementation((path: string, body?: { status: 'active' | 'archived' }, method?: string) => {
    if (method === 'PATCH') {
      currentStatus = body!.status;
      return Promise.resolve({ litter: { ...active, status: currentStatus } });
    }
    if (path.includes('status=active')) {
      const offset = Number(new URLSearchParams(path.split('?')[1]).get('offset') ?? 0);
      return Promise.resolve({ litters: currentStatus === 'active' ? offset === 0 ? [active] : [nextActive] : [], nextOffset: currentStatus === 'active' && offset === 0 ? 50 : null });
    }
    return Promise.resolve({ litters: currentStatus === 'archived' ? [{ ...active, status: 'archived' }, archived] : [archived], nextOffset: null });
  });
  await renderRouter(routes, { initialUrl: '/litters' });
  await screen.findByText('Aktiva kullen');
  await screen.findByText('Arkiverade kullen');
  expect(screen.getAllByText(/litters\.(activeSection|archivedSection)/).map((item) => item.props.children)).toEqual([
    'litters.activeSection', 'litters.archivedSection',
  ]);
  await fireEvent.press(screen.getByRole('button', { name: 'litters.loadMore' }));
  expect(await screen.findByText('Nästa aktiva kull')).toBeOnTheScreen();
  await fireEvent.press(screen.getAllByRole('button', { name: 'litters.archive' })[0]);
  await waitFor(() => expect(mockApi).toHaveBeenCalledWith('/litters/active-id', { status: 'archived' }, 'PATCH'));
  await fireEvent.press(screen.getAllByRole('button', { name: 'litters.reactivate' })[0]);
  await waitFor(() => expect(mockApi).toHaveBeenCalledWith('/litters/active-id', { status: 'active' }, 'PATCH'));
});

test('creates a litter using the Gluestack fields and species choice', async () => {
  mockApi.mockResolvedValue({ litter: { id: 'litter-id' } });
  await renderRouter(routes, { initialUrl: '/litters/new' });
  expect(await screen.findByText('litters.requiredDetails')).toBeOnTheScreen();
  expect(screen.getByText('litters.optionalDetails')).toBeOnTheScreen();
  expect(screen.getByLabelText('litters.mother (common.optional)')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('radio', { name: 'litters.dog' }));
  await fireEvent.changeText(screen.getByLabelText('litters.name *'), 'Sommarkullen');
  await fireEvent.changeText(screen.getByLabelText('litters.bornOn *'), '2024-06-01');
  await fireEvent.changeText(screen.getByLabelText('litters.count *'), '2');
  await fireEvent.press(screen.getByRole('button', { name: 'common.save' }));

  await waitFor(() => expect(mockApi).toHaveBeenCalledWith('/litters', {
    species: 'dog', name: 'Sommarkullen', born_on: '2024-06-01', count: 2,
    mother_name: null, father_name: null, notes: null,
  }));
});

test('litter form keeps required validation and does not submit invalid data', async () => {
  await renderRouter(routes, { initialUrl: '/litters/new' });
  await screen.findByText('litters.requiredDetails');
  await fireEvent.press(screen.getByRole('button', { name: 'common.save' }));

  expect(await screen.findByText('litters.nameError')).toBeOnTheScreen();
  expect(mockApi).not.toHaveBeenCalledWith('/litters', expect.anything());
});

test('records only entered weights from the shared-date litter modal', async () => {
  const litter = { id: 'litter-id', species: 'cat', name: 'Vårkullen', born_on: '2024-03-01', count: 2, owner_id: 'owner-id', created_at: '2024-03-01T00:00:00Z', mother_name: null, father_name: null, notes: null };
  const pets = [
    { id: 'pet-1', litter_id: 'litter-id', name: 'Kattunge 1', sex: 'female', notes: null, created_at: '2024-03-01T00:00:00Z', updated_at: '2024-03-01T00:00:00Z' },
    { id: 'pet-2', litter_id: 'litter-id', name: 'Kattunge 2', sex: 'male', notes: null, created_at: '2024-03-01T00:00:00Z', updated_at: '2024-03-01T00:00:00Z' },
  ];
  mockApi.mockImplementation((path: string, body?: object) => path === '/litters/litter-id'
    ? Promise.resolve({ litter })
    : path === '/litters/litter-id/pets'
      ? Promise.resolve({ pets })
      : body ? Promise.resolve({ measurements: [{ id: 'saved-weight', pet_id: 'pet-1', weight_grams: 125, measured_on: '2024-03-02', created_at: '2026-11-30T10:00:00Z' }] })
        : Promise.resolve({ measurements: [] }));
  await renderRouter(weightRoutes, { initialUrl: '/litters/litter-id' });
  await fireEvent.press(await screen.findByRole('button', { name: 'weights.addButton' }));
  await screen.findByLabelText('weights.date *');
  expect(screen.getByRole('button', { name: 'weights.swipeToClose' })).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText('weights.date *'), '2024-03-02');
  await fireEvent.changeText(screen.getByLabelText('Kattunge 1 · weights.value (weights.grams)'), '125');
  await fireEvent.press(screen.getByRole('button', { name: 'weights.save' }));

  await waitFor(() => expect(mockApi).toHaveBeenCalledWith('/litters/litter-id/weight-measurements', {
    measured_on: '2024-03-02', measurements: [{ pet_id: 'pet-1', weight_grams: 125 }],
  }));
  expect(await screen.findByLabelText('weights.chartAccessibility 1')).toBeOnTheScreen();
});

test('weight modal rejects measurements before the litter birth date', async () => {
  const litter = { id: 'litter-id', species: 'cat', name: 'Vårkullen', born_on: '2024-03-01', count: 1, owner_id: 'owner-id', created_at: '2024-03-01T00:00:00Z', mother_name: null, father_name: null, notes: null, status: 'active' };
  const pet = { id: 'pet-1', litter_id: litter.id, name: 'Luna', sex: 'female', notes: null, created_at: litter.created_at, updated_at: litter.created_at };
  mockApi.mockImplementation((path: string) => path === `/litters/${litter.id}`
    ? Promise.resolve({ litter })
    : path === `/litters/${litter.id}/pets`
      ? Promise.resolve({ pets: [pet] })
      : Promise.resolve({ measurements: [] }));
  await renderRouter(weightRoutes, { initialUrl: `/litters/${litter.id}` });
  await fireEvent.press(await screen.findByRole('button', { name: 'weights.addButton' }));
  await fireEvent.changeText(await screen.findByLabelText('weights.date *'), '2024-02-29');
  await fireEvent.changeText(screen.getByLabelText('Luna · weights.value (weights.grams)'), '120');
  await fireEvent.press(screen.getByRole('button', { name: 'weights.save' }));
  expect(await screen.findByText('weights.dateError')).toBeOnTheScreen();
  expect(mockApi).not.toHaveBeenCalledWith(`/litters/${litter.id}/weight-measurements`, expect.objectContaining({ measured_on: '2024-02-29' }));
});

test('cancels the unsaved weight sheet without creating measurements', async () => {
  const litter = { id: 'litter-id', species: 'cat', name: 'Vårkullen', born_on: '2024-03-01', count: 1, owner_id: 'owner-id', created_at: '2024-03-01T00:00:00Z', mother_name: null, father_name: null, notes: null };
  const pets = [{ id: 'pet-1', litter_id: 'litter-id', name: 'Kattunge 1', sex: 'female', notes: null, created_at: '2024-03-01T00:00:00Z', updated_at: '2024-03-01T00:00:00Z' }];
  mockApi.mockImplementation((path: string) => path === '/litters/litter-id'
    ? Promise.resolve({ litter })
    : path === '/litters/litter-id/pets'
      ? Promise.resolve({ pets })
      : Promise.resolve({ measurements: [] }));
  await renderRouter(weightRoutes, { initialUrl: '/litters/litter-id' });
  await fireEvent.press(await screen.findByRole('button', { name: 'weights.addButton' }));
  await screen.findByLabelText('weights.date *');
  await fireEvent.press(screen.getByRole('button', { name: 'common.cancel' }));
  expect(screen.queryByLabelText('weights.date *')).toBeNull();
  expect(mockApi).not.toHaveBeenCalledWith('/litters/litter-id/weight-measurements', expect.anything());
});

test('shows a translated error when saving weights fails', async () => {
  const litter = { id: 'litter-id', species: 'cat', name: 'Vårkullen', born_on: '2024-03-01', count: 1, owner_id: 'owner-id', created_at: '2024-03-01T00:00:00Z', mother_name: null, father_name: null, notes: null };
  const pets = [{ id: 'pet-1', litter_id: 'litter-id', name: 'Kattunge 1', sex: 'female', notes: null, created_at: '2024-03-01T00:00:00Z', updated_at: '2024-03-01T00:00:00Z' }];
  mockApi.mockImplementation((path: string, _body?: object, method?: string) => path === '/litters/litter-id'
    ? Promise.resolve({ litter })
    : path === '/litters/litter-id/pets'
      ? Promise.resolve({ pets })
      : path.endsWith('/weight-measurements') && _body !== undefined
        ? Promise.reject(new Error('network'))
        : Promise.resolve({ measurements: [] }));
  await renderRouter(weightRoutes, { initialUrl: '/litters/litter-id' });
  await fireEvent.press(await screen.findByRole('button', { name: 'weights.addButton' }));
  await fireEvent.changeText(await screen.findByLabelText('Kattunge 1 · weights.value (weights.grams)'), '125');
  await fireEvent.press(screen.getByRole('button', { name: 'weights.save' }));
  expect(await screen.findByText('errors.generic')).toBeOnTheScreen();
});

test('shows chronological weight history including multiple entries on one date', async () => {
  const pet = { id: 'pet-1', litter_id: 'litter-id', name: 'Kattunge 1', sex: 'female', notes: null, created_at: '2024-03-01T00:00:00Z', updated_at: '2024-03-01T00:00:00Z' };
  const measurements = [
    { id: 'weight-1', pet_id: 'pet-1', weight_grams: 120, measured_on: '2024-03-01', created_at: '2024-03-01T10:00:00Z' },
    { id: 'weight-2', pet_id: 'pet-1', weight_grams: 125, measured_on: '2024-03-01', created_at: '2024-03-01T11:00:00Z' },
  ];
  mockApi.mockImplementation((path: string) => path.endsWith('/weight-measurements')
    ? Promise.resolve({ measurements }) : Promise.resolve({ pet }));
  await renderRouter(weightRoutes, { initialUrl: '/litters/litter-id/pets/pet-1' });
  expect(await screen.findByText('120 weights.grams')).toBeOnTheScreen();
  expect(screen.getByText('125 weights.grams')).toBeOnTheScreen();
});

test('shows an empty state when an offspring has no weight history', async () => {
  const pet = { id: 'pet-1', litter_id: 'litter-id', name: 'Kattunge 1', sex: 'female', notes: null, created_at: '2024-03-01T00:00:00Z', updated_at: '2024-03-01T00:00:00Z' };
  mockApi.mockImplementation((path: string) => path.endsWith('/weight-measurements')
    ? Promise.resolve({ measurements: [] }) : Promise.resolve({ pet }));
  await renderRouter(weightRoutes, { initialUrl: '/litters/litter-id/pets/pet-1' });
  expect(await screen.findByText('weights.empty')).toBeOnTheScreen();
});
