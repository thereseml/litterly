import assert from 'node:assert/strict';
import test from 'node:test';
import { createApiClient } from '../src/lib/api-client';
import { createPreviewApi, createPreviewAwareApi } from '../src/lib/preview-api';
import { resolveUiPreviewMode } from '../src/lib/ui-preview';
import { normalizeNativeTextStyle } from '../components/ui/text/web-style';

test('preview mode requires development and an explicit supported value', () => {
  assert.equal(resolveUiPreviewMode(false, 'sample'), null);
  assert.equal(resolveUiPreviewMode(true, undefined), null);
  assert.equal(resolveUiPreviewMode(true, 'true'), null);
  assert.equal(resolveUiPreviewMode(true, 'sample'), 'sample');
  assert.equal(resolveUiPreviewMode(true, 'empty'), 'empty');
});

test('empty and sample fixtures are deterministic and isolated per preview instance', async () => {
  const empty = createPreviewApi('empty');
  const sample = createPreviewApi('sample');
  const emptyResult = await empty<{ litters: unknown[] }>('/litters');
  const sampleResult = await sample<{ litters: { id: string; name: string }[] }>('/litters');
  const newEmpty = createPreviewApi('empty');

  assert.deepEqual(emptyResult.litters, []);
  assert.deepEqual(sampleResult.litters.map(({ id, name }) => ({ id, name })), [{ id: 'preview-litter-1', name: 'Vårkullen' }]);
  assert.deepEqual((await newEmpty<{ litters: unknown[] }>('/litters')).litters, []);
});

test('sample dashboard groups recent measurements as separate offspring trends', async () => {
  const preview = createPreviewApi('sample');
  const page = await preview<{
    litters: { pets: { id: string; measurements: { pet_id: string }[] }[]; latestWeighIn: { measuredCount: number } | null }[];
  }>('/dashboard');
  assert.equal(page.litters[0].pets.length, 3);
  assert.ok(page.litters[0].pets.every((pet) => pet.measurements.length === 2));
  assert.equal(page.litters[0].latestWeighIn?.measuredCount, 3);
});

test('preview fixtures support litter, pet, weight, and profile updates in memory', async () => {
  const preview = createPreviewApi('empty');
  const { litter } = await preview<{ litter: { id: string } }>('/litters', {
    species: 'dog', name: 'Testkullen', born_on: '2026-04-01', count: 2,
    mother_name: null, father_name: null, notes: null,
  });
  const { pets } = await preview<{ pets: { id: string; name: string }[] }>(`/litters/${litter.id}/pets`, {
    pets: [{ name: 'Valp 1', sex: 'female', notes: null }],
  });
  await preview(`/litters/${litter.id}/weight-measurements`, {
    measured_on: '2026-04-02', measurements: [{ pet_id: pets[0].id, weight_grams: 120 }],
  });
  const { measurements } = await preview<{ measurements: { weight_grams: number }[] }>(
    `/litters/${litter.id}/pets/${pets[0].id}/weight-measurements`,
  );
  const { profile } = await preview<{ profile: { kennel_name: string | null } }>('/profile', { kennel_name: 'Lokalt' }, 'PATCH');

  assert.equal(measurements[0].weight_grams, 120);
  assert.equal(profile.kennel_name, 'Lokalt');
  assert.deepEqual((await createPreviewApi('empty')<{ litters: unknown[] }>('/litters')).litters, []);
  await assert.rejects(preview<{ litter: unknown }>('/litters/missing'), { code: 'NOT_FOUND' });
});

test('preview-aware API never invokes the live token or HTTP client', async () => {
  let tokenCalls = 0;
  let fetchCalls = 0;
  const liveApi = createApiClient({
    baseUrl: 'https://api.invalid',
    getAccessToken: async () => { tokenCalls += 1; return 'unused'; },
    fetcher: async () => { fetchCalls += 1; throw new Error('preview must not fetch'); },
  });
  const preview = createPreviewAwareApi('sample', liveApi);

  const result = await preview<{ litters: unknown[] }>('/litters');
  assert.equal(result.litters.length, 1);
  assert.equal(tokenCalls, 0);
  assert.equal(fetchCalls, 0);
});

test('disabled preview delegates to the regular API client', async () => {
  let liveCalls = 0;
  const liveApi = async <T>() => {
    liveCalls += 1;
    return { ok: true } as T;
  };
  const api = createPreviewAwareApi(null, liveApi);

  assert.deepEqual(await api('/profile'), { ok: true });
  assert.equal(liveCalls, 1);
});

test('web text styles convert native numeric line heights to CSS pixel lengths', () => {
  assert.deepEqual(normalizeNativeTextStyle([{ fontSize: 24, lineHeight: 31 }, { color: 'brown' }]), {
    fontSize: 24, lineHeight: '31px', color: 'brown',
  });
  assert.equal(normalizeNativeTextStyle({ lineHeight: '1.4' })?.lineHeight, '1.4');
});
