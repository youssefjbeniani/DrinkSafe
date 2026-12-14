import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import app from '../src/app.js';
import { classifyTds, classifyTemperature, classifyWaterQuality } from '../src/services/classification.service.js';

test('the health endpoint is public and account data needs a session', async (t) => {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  const health = await fetch(base + '/health');
  assert.equal(health.status, 200);
  assert.equal((await health.json()).status, 'ok');
  for (const path of ['/api/devices', '/api/latest', '/api/history', '/api/alerts', '/api/readings/export.csv']) {
    const response = await fetch(base + path);
    assert.equal(response.status, 401, path);
    await response.text();
  }
});

test('thresholds include the boundary reading', () => {
  assert.deepEqual([299, 300, 500].map(classifyTds), ['safe', 'warning', 'unsafe']);
  assert.deepEqual([24, 25, 30].map(classifyTemperature), ['safe', 'warning', 'unsafe']);
  assert.deepEqual([76, 75, 50].map(classifyWaterQuality), ['safe', 'warning', 'unsafe']);
});
