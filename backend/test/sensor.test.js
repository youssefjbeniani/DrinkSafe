import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

test('the read key stays out of URLs and client-facing errors', async (t) => {
  process.env.TS_READ_KEY = randomUUID();
  process.env.PERSIST_READINGS = 'false';
  const { getLatestReading, getHistory } = await import('../src/services/thingspeak.service.js');
  const device = { id: 'test', thingspeak_channel_id: '42' };
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requests.push({ url, options });
    throw new Error('sensitive upstream detail');
  });
  await assert.rejects(getLatestReading(device), { message: 'ThingSpeak request failed.' });
  await assert.rejects(getHistory('6h', device), { message: 'ThingSpeak request failed.' });
  assert.equal(requests.length, 2);
  for (const { url, options } of requests) {
    assert.ok(!url.includes(process.env.TS_READ_KEY));
    assert.ok(options.headers.THINGSPEAKAPIKEY === process.env.TS_READ_KEY);
    assert.equal(options.redirect, 'error');
  }
  assert.equal(new URL(requests[1].url).searchParams.get('minutes'), '360');
});
