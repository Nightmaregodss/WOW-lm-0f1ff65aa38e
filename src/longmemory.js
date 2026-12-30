/**
 * Optional LongMemory memory provider.
 *
 * Runtime and setup: Node.js >= 20 and the optional npm package `longmemory`
 * (`npm install longmemory`, version 2.x). Nothing is loaded until the first
 * `ingest` or `recall` call, so the default WOW.js path does not require it.
 *
 * @example
 * const provider = createLongMemoryProvider({ store: 'sqlite', db_path: './longmemory.db', tenant_id: 'acme', user_id: 'alice' });
 * await provider.ingest({ user_id: 'alice', text: 'I prefer TypeScript' });
 * const result = await provider.recall({ text: 'What language?', mode: 'strict' });
 * await provider.close();
 */

const OPTION_KEYS = new Set(['store', 'db_path', 'tenant_id', 'user_id']);

function optionsForLongMemory(options) {
  if (options == null) {
    return {};
  }
  if (typeof options !== 'object' || Array.isArray(options)) {
    throw new TypeError('LongMemory options must be an object');
  }
  const config = {};
  for (const [key, value] of Object.entries(options)) {
    if (!OPTION_KEYS.has(key)) {
      throw new TypeError(`Unknown LongMemory option: ${key}`);
    }
    if (value !== undefined) {
      config[key] = value;
    }
  }
  return config;
}

/**
 * Create an opt-in provider backed by the official `longmemory` npm package.
 * @param {{ store?: string, db_path?: string, tenant_id?: string, user_id?: string }} [options]
 */
export function createLongMemoryProvider(options = {}) {
  const config = optionsForLongMemory(options);
  let opening;
  let closed = false;

  function memory() {
    if (closed) {
      return Promise.reject(new Error('LongMemory provider is closed'));
    }
    if (!opening) {
      opening = import('longmemory').then(({ createMemory }) => (
        Object.keys(config).length ? createMemory(config) : createMemory()
      ));
      opening.catch(() => {
        opening = undefined;
      });
    }
    return opening;
  }

  return {
    async ingest(input) {
      return (await memory()).ingest(input);
    },
    async recall(input) {
      return (await memory()).recall(input);
    },
    async close() {
      if (closed) {
        return;
      }
      closed = true;
      if (!opening) {
        return;
      }
      const instance = await opening;
      await instance.close();
    },
  };
}
