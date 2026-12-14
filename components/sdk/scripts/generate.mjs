import { createClient } from '@hey-api/openapi-ts';
import { fileURLToPath } from 'node:url';
import { access } from 'node:fs/promises';

const result = await createClient({
  input: fileURLToPath(new URL('../../../contracts/platform/openapi.json', import.meta.url)),
  output: { path: fileURLToPath(new URL('../src/generated', import.meta.url)), importFileExtension: '.js' },
  plugins: ['@hey-api/typescript', { name: '@hey-api/client-fetch', throwOnError: true }, {
    name: '@hey-api/sdk', paramsStructure: 'flat',
    operations: { strategy: 'single', containerName: 'Platform' },
  }],
});
if (!result.length) throw new Error('Hey API did not generate the platform client');
await Promise.all(['sdk.gen.ts', 'client.gen.ts', 'types.gen.ts'].map(file => access(new URL(`../src/generated/${file}`, import.meta.url))));
