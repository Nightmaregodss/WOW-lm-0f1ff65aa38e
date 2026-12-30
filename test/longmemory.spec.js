import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLongMemoryProvider } from '../src/longmemory.js';

test('isolates the integration behind the optional provider', () => {
  assert.throws(
    () => createLongMemoryProvider({ unsupported: true }),
    /Unknown LongMemory option: unsupported/,
  );
});

test('keeps persistent options lazy and closes without loading the native store', async () => {
  const provider = createLongMemoryProvider({
    store: 'sqlite',
    db_path: './unused.db',
    tenant_id: 'acme',
    user_id: 'alice',
  });
  await provider.close();
  await provider.close();
});

test('ingests, recalls and closes with the in-memory LongMemory runtime', async () => {
  const provider = createLongMemoryProvider();
  await provider.ingest({ user_id: 'alice', text: 'I prefer TypeScript' });
  const result = await provider.recall({ text: 'What language?', mode: 'strict' });
  assert.notEqual(result, undefined);
  await provider.close();
  await assert.rejects(
    provider.ingest({ user_id: 'alice', text: 'after close' }),
    /closed/,
  );
});
