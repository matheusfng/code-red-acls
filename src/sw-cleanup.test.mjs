import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8');

async function checkWorker() {
  const listeners = new Map();
  const calls = [];
  const windows = ['https://example.com/', 'https://example.com/app'].map((url) => ({
    url,
    navigate: async (destination) => {
      calls.push(`navigate:${destination}`);
    },
  }));
  const self = {
    addEventListener: (type, listener) => listeners.set(type, listener),
    skipWaiting: async () => { calls.push('skipWaiting'); },
    clients: {
      claim: async () => { calls.push('claim'); },
      matchAll: async () => {
        calls.push('matchAll');
        return windows;
      },
    },
    registration: { unregister: async () => { calls.push('unregister'); } },
  };
  const caches = {
    keys: async () => { calls.push('keys'); return ['old-app', 'other-cache']; },
    delete: async (key) => { calls.push(`delete:${key}`); },
  };
  vm.runInNewContext(source, { self, caches });
  assert.equal(listeners.has('fetch'), false);

  async function dispatch(type) {
    let lifetime;
    assert.equal(typeof listeners.get(type), 'function');
    listeners.get(type)({ waitUntil: (promise) => { lifetime = promise; } });
    assert.ok(lifetime, `${type} must extend its lifetime`);
    await lifetime;
  }

  await dispatch('install');
  await dispatch('activate');
  assert.equal(calls.some((call) => call.startsWith('navigate:')), false);
  assert.deepEqual(calls, [
    'skipWaiting', 'keys', 'delete:old-app', 'delete:other-cache', 'claim', 'unregister',
  ]);
}

await checkWorker();
console.log('ok - service worker limpa caches sem recarregar janelas');
