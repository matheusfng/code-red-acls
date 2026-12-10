import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = (await readFile(new URL('../public/sw.js', import.meta.url), 'utf8'))
  .replace('__CODE_RED_BUILD__', 'test')
  .replace('/* __CODE_RED_FILES__ */ []', '["/", "/assets/current.js"]');

async function setup(failInstall = false) {
  const events = new Map();
  const calls = [];
  const releases = new Map([['acls-timer-v2', new Map([['/assets/old.js', 'old']])]]);
  const content = new Map();
  vm.runInNewContext(source, {
    URL,
    Request: class { constructor(url) { this.url = url; } },
    fetch: async (request) => {
      calls.push(`network:${request.url}`);
      const htmlFallback = failInstall && request.url === '/assets/current.js';
      return { ok: true, headers: { get: () => htmlFallback ? 'text/html' : 'application/javascript' }, body: `cached:${request.url}` };
    },
    self: {
      location: { origin: 'https://app.test' },
      addEventListener: (type, fn) => events.set(type, fn),
      skipWaiting: async () => { calls.push('activate without navigation'); },
      clients: { claim: () => assert.fail('Do not claim or reload an open session') },
    },
    caches: {
      keys: async () => [...releases.keys()],
      delete: async (key) => releases.delete(key),
      open: async (key) => {
        if (!releases.has(key)) releases.set(key, new Map());
        const map = releases.get(key);
        return {
          match: async (path) => map.get(path),
          addAll: async (requests) => {
            for (const { url } of requests) {
              const response = { headers: { get: () => failInstall && url.endsWith('.js') ? 'text/html' : 'application/javascript' } };
              map.set(url, response);
              content.set(response, `cached:${url}`);
            }
          },
        };
      },
    },
  });
  const fetchEvent = (url, mode = 'cors', method = 'GET') => {
    let response;
    events.get('fetch')({ request: { url, method, mode }, respondWith: (r) => { response = r; } });
    return response?.then((value) => content.get(value) ?? value);
  };
  const install = () => {
    let lifecycle;
    events.get('install')({ waitUntil: (p) => { lifecycle = p; } });
    return lifecycle;
  };
  return { events, calls, install, fetchEvent };
}

const ok = await setup();
await ok.install();
assert.deepEqual(ok.calls, ['activate without navigation']);
assert.equal(ok.events.has('activate'), false);
assert.equal(await ok.fetchEvent('https://app.test/', 'navigate'), 'cached:/');
assert.equal(await ok.fetchEvent('https://app.test/assets/current.js'), 'cached:/assets/current.js');
assert.equal(await ok.fetchEvent('https://app.test/assets/old.js'), 'old');
assert.equal(ok.fetchEvent('https://app.test/other'), undefined);
assert.equal(ok.fetchEvent('https://external.test/assets/current.js'), undefined);
assert.equal(ok.fetchEvent('https://app.test/', 'cors', 'POST'), undefined);
const bad = await setup(true);
await assert.rejects(bad.install(), /Code Red build asset unavailable/);
assert.equal(bad.calls.includes('activate without navigation'), false);
console.log('ok - shell offline, ativa só após cache íntegro e não recarrega sessão');
