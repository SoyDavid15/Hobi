import assert from 'node:assert/strict';
import test from 'node:test';

import { challengeMessage, requestChallenge } from '../src/hobi/challenges.ts';
import { currentAssignment } from '../src/hobi/daily.ts';

const day = '2026-12-27';
const input = { day, interests: ['Fotografía', 'Cocina', 'Lectura'], recent: [] };
const challenge = {
  id: '123abc', hobby: 'Lectura', title: 'Una línea', minutes: 10, place: 'En casa',
  description: 'Lee una página.', steps: ['Abre un libro.', 'Elige una frase.', 'Fotografía la página.'],
};
const origin = 'http://localhost:8083';
const signal = new AbortController().signal;

test('refuses to send sessions over HTTP and keeps the bearer out of the JSON', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    calls.push(url);
    assert.equal(opts.headers.Authorization, 'Bearer example-only');
    assert.equal(opts.redirect, 'error');
    assert.equal(opts.body.includes('example-only'), false);
    return Response.json(challenge);
  });
  await assert.rejects(requestChallenge(origin, input, signal, 'example-only'));
  await requestChallenge('https://example.invalid', input, signal, 'example-only');
  assert.deepEqual(calls, ['https://example.invalid/v1/challenges/daily']);
});

test('daily only sends date, hobbies and up to 100 unique recent IDs', async t => {
  const ids = Array.from({ length: 125 }, (_, i) => 'id' + i);
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, origin + '/v1/challenges/daily');
    assert.equal(options.method, 'POST');
    assert.equal(options.signal, signal);
    assert.deepEqual(JSON.parse(options.body), { ...input, recent: ids.slice(0, 100) });
    return Response.json(challenge);
  });
  const result = await requestChallenge(origin, { ...input, photo: 'private', name: 'private', recent: [ids[0], ...ids] }, signal);
  assert.deepEqual(result, challenge);
});

test('swap sends the displayed ID, preserving the server result on replay', async t => {
  const body = { ...input, previousId: 'previous' };
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, origin + '/v1/challenges/swap');
    assert.deepEqual(JSON.parse(options.body), { ...body, recent: ['previous'] });
    return Response.json(challenge);
  });
  assert.deepEqual(await requestChallenge(origin, body, signal), challenge);
});

test('remove model numbering from steps already numbered by the detail screen', async t => {
  const steps = ['1. Abre un libro.', '2) Elige una frase.', '3. Fotografía la página.'];
  t.mock.method(globalThis, 'fetch', async () => Response.json({ ...challenge, steps }));
  assert.deepEqual(await requestChallenge(origin, input, signal), challenge);
});

test('conflicts recover daily once without requesting another swap', async t => {
  const replies = ['already_swapped', 'challenge_mismatch'];
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requests.push(url.split('/').pop());
    const { previousId, recent } = JSON.parse(options.body);
    assert.deepEqual(recent, requests.length === 2 ? [] : ['old']);
    return previousId ? Response.json({ error: replies.shift() }, { status: 409 }) : Response.json(challenge);
  });
  for (let i = 0; i < 2; i++) {
    assert.deepEqual(await requestChallenge(origin, { ...input, previousId: 'old' }, signal), challenge);
  }
  assert.deepEqual(requests, ['swap', 'daily', 'swap', 'daily']);
});

test('when the saved daily is already the replacement, recover it and let the store mark the change used', async t => {
  t.mock.method(globalThis, 'fetch', async url => url.endsWith('/swap') ?
    Response.json({ error: 'already_swapped' }, { status: 409 }) : Response.json(challenge));
  const current = await requestChallenge(origin, { ...input, previousId: challenge.id, recent: [challenge.id] }, signal);
  assert.deepEqual(current, challenge);
});

test('invalid or repeated challenges never become an assignment', async t => {
  const bad = [{ minutes: 4 }, { minutes: 16 }, { minutes: 8.5 }, { hobby: 'Música' }, { id: 'old' },
    { steps: ['Uno', 'Dos'] }, { title: ' ' }, { place: null }, { steps: ['a', 'b', ''] }];
  t.mock.method(globalThis, 'fetch', async () => Response.json({ ...challenge, ...bad.shift() }));
  while (bad.length) await assert.rejects(requestChallenge(origin, { ...input, recent: ['old'] }, signal), /no encaja/);
});

test('server and connection failures allow retry without a static fallback or leaked error', async t => {
  const mock = t.mock.method(globalThis, 'fetch', async () => Response.json({ error: 'generation_failed' }, { status: 502 }));
  await assert.rejects(requestChallenge(origin, input, signal), /Hobi/);
  mock.mock.mockImplementation(async () => { throw new Error('private'); });
  await assert.rejects(requestChallenge(origin, input, signal), error => challengeMessage(error).includes('conexión'));
  assert.equal(mock.mock.callCount(), 2);
});

test('API error details and malformed HTML stay out of the app', async t => {
  const mock = t.mock.method(globalThis, 'fetch');
  for (const result of [Response.json({ error: 'private', details: 'private' }, { status: 401 }),
    new Response('<html>private</html>', { status: 502 })]) {
    mock.mock.mockImplementation(async () => result);
    await assert.rejects(requestChallenge(origin, input, signal), err =>
      err.message.includes('Hobi') && !err.message.includes('private'));
  }
});

test('keep AI results and completed photos, discard unfinished samples and expired assignments', () => {
  const sample = { day, challenge, swapped: false };
  const saved = { ...sample, source: 'ai', swapped: true };
  const entry = { day, challenge, photo: 'local' };
  assert.equal(currentAssignment(day, sample), undefined);
  assert.equal(currentAssignment(day, sample, entry).challenge, entry.challenge);
  assert.equal(currentAssignment(day, saved), saved);
  assert.equal(currentAssignment('2026-12-28', saved), undefined);
});
