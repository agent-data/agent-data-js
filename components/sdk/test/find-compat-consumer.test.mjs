import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { test, after } from 'node:test';
import { createClient as generate } from '@hey-api/openapi-ts';

const packageRoot = new URL('..', import.meta.url);
const consumer = await mkdtemp(path.join(tmpdir(), 'agent-data-find-compat-'));
const packed = JSON.parse(execFileSync('npm', ['pack', '--json', '--pack-destination', consumer], { cwd: packageRoot, encoding: 'utf8' }));
await writeFile(path.join(consumer, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
execFileSync('npm', ['install', '--ignore-scripts', '--prefer-offline', '--no-audit', '--no-fund', path.join(consumer, packed[0].filename)], { cwd: consumer, stdio: 'pipe' });
await writeFile(path.join(consumer, 'entry.mjs'), "export * from '@agent-data/sdk';\n");
const { AgentData } = await import(pathToFileURL(path.join(consumer, 'entry.mjs')));
after(() => rm(consumer, { recursive: true, force: true }));

const evidenceRoot = process.env.AGENT_DATA_PLATFORM_EVIDENCE;
const privateOnly = { skip: evidenceRoot ? false : 'Set AGENT_DATA_PLATFORM_EVIDENCE to the private HTTP capture directory' };
async function capture(relative) {
  const manifestBytes = await readFile(path.join(evidenceRoot, 'evidence-manifest.json'));
  assert.equal(createHash('sha256').update(manifestBytes).digest('hex'), '82c3f8d5b6f17bed4a390a3a0a173a9b6bf26fcf0c78be0a08090f3e96b4385c');
  const member = JSON.parse(manifestBytes).files.find(file => file.path === relative);
  assert.ok(member);
  const bytes = await readFile(path.join(evidenceRoot, relative));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), member.sha256);
  const wire = JSON.parse(bytes);
  assert.equal(createHash('sha256').update(wire.bodyText).digest('hex'), wire.sha256);
  return wire;
}

test('installed Find pages preserve the requested view on advance and explicit resume without eager requests', privateOnly, async () => {
  const first = await capture('source-http/1796194246660-d190eb08-d250-4164-9081-8c5780850c1b.json');
  const next = await capture('source-http/1796194703512-2cfc001d-de7a-4979-857c-fb993d03bfb5.json');
  // Exact historical response evidence is replayed unchanged. Only legitimate caller
  // presentation inputs use the new contract; this test does not claim new live views.
  const { include_raw, include_shipping_country_details, ...search } = JSON.parse(first.request.bodyText);
  const cursor = JSON.parse(first.bodyText).pagination.next_cursor;
  for (const view of [undefined, 'basic', 'full']) {
    const presentation = view === undefined ? {} : { view };
    const bodies = [];
    const sdk = new AgentData({ apiKey: 'caller-key', fetch: async request => {
      const wire = [first, next, next][bodies.length];
      assert.ok(wire, 'No unrequested page, source detail or retry');
      assert.equal(request.url, wire.request.url);
      assert.equal(request.headers.get('authorization'), 'Bearer caller-key');
      bodies.push(await request.json());
      return new Response(wire.bodyText, { status: wire.status, headers: wire.headers });
    } });
    const pages = sdk.findPages({ ...search, ...presentation });
    assert.equal(bodies.length, 0);
    const page = (await pages.next()).value;
    assert.deepEqual(page.data, JSON.parse(first.bodyText));
    assert.deepEqual(bodies, [{ ...search, ...presentation }]);
    assert.deepEqual((await pages.next()).value.data, JSON.parse(next.bodyText));
    assert.deepEqual(bodies[1], { cursor, ...presentation });
    assert.equal((await pages.next()).done, true);
    assert.equal(bodies.length, 2);
    for await (const resumed of sdk.findPages({ cursor, ...presentation })) {
      assert.deepEqual(resumed.data, JSON.parse(next.bodyText));
      break;
    }
    assert.deepEqual(bodies[2], { cursor, ...presentation });
    assert.equal(bodies.length, 3);
  }
});

test('installed SDK uses the real saved-page HTTP owner with retained jobs and native source bindings', {skip: process.env.AGENT_DATA_FIND_SAVED_EVIDENCE ? false : 'Set AGENT_DATA_FIND_SAVED_EVIDENCE=1 with the retained Find corpus and application dependencies'}, async context => {
  await generate({
    input: new URL('./fixtures/linkedin-openapi-20261201.json', import.meta.url).pathname,
    output: {path: path.join(consumer, 'linkedin-source'), importFileExtension: '.js'},
    plugins: ['@hey-api/typescript', {name: '@hey-api/client-fetch', throwOnError: true}, {name: '@hey-api/sdk', paramsStructure: 'flat', operations: {strategy: 'single', containerName: 'LinkedIn'}}],
  });
  execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--target', 'ES2022', '--module', 'NodeNext', '--strict', '--outDir', path.join(consumer, 'linkedin-dist'), path.join(consumer, 'linkedin-source/index.ts')], {cwd: packageRoot, stdio: 'inherit'});
  const {NODE_TEST_CONTEXT, ...environment} = process.env;
  assert.ok(process.env.AGENT_DATA_PRIVATE_APP, 'AGENT_DATA_FIND_SAVED_EVIDENCE requires AGENT_DATA_PRIVATE_APP pointing to the private application checkout');
  const app = pathToFileURL(path.resolve(process.env.AGENT_DATA_PRIVATE_APP) + path.sep);
  await mkdir(new URL('dist/', app), {recursive: true});
  const compiled = await mkdtemp(new URL('dist/apt427-sdk-', app).pathname);
  const testFile = path.join(compiled, 'saved-pages.cjs');
  execFileSync(new URL('node_modules/.bin/esbuild', app).pathname, ['server/find/sdk-pages.retained.test.ts', '--bundle', '--platform=node', '--packages=external', '--format=cjs', '--outfile=' + testFile], {cwd: app, stdio: 'pipe'});
  let output;
  try {
    output = execFileSync(process.execPath, ['--test', testFile], {cwd: app, encoding: 'utf8', env: {...environment, AGENT_DATA_SDK_CONSUMER: consumer}});
  } catch (cause) {
    throw new Error(`Saved-page consumer failed:\n${cause.stdout}\n${cause.stderr}`, {cause});
  } finally {
    await rm(compiled, {recursive: true});
  }
  assert.match(output, /# tests 1\n/);
  assert.match(output, /"sourceJobRef":"4479305222"/);
  context.diagnostic(output);
});

test('installed declarations expose shared basic/full requests and nullable native job references', async () => {
  await writeFile(path.join(consumer, 'find.mts'), `
import { AgentData, type FindInput, type FindPage } from '@agent-data/sdk';
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
const noDetail: Extract<FindPage['results'][number], {detail_request?: unknown}>['detail_request'] = null;
const sdk = new AgentData({apiKey: 'caller-key'});
const full: FindInput = {category: 'shopping', query: 'running shoes', view: 'full'};
const basic: FindInput = {cursor: 'returned-cursor', view: 'basic'};
const dining: FindInput = {category:'dining',filters:{restaurants:[{source:'resy-com',id:64549}],date:'2026-12-05',party_size:2,time_start:'13:00',time_end:'14:00'}};
const city: FindInput = {category:'dining',filters:{location:'New York'}};
// @ts-expect-error dining requires a city or supplied identities
const noDiningContext: FindInput = {category:'dining',filters:{date:'2026-12-05'}};
// @ts-expect-error shopping still requires query
const missingQuery: FindInput = {category:'shopping'};
// @ts-expect-error party_size is an integer number at the public contract
const stringParty: FindInput = {category:'dining',filters:{restaurants:[{source:'resy-com',id:64549}],party_size:'2'}};
// @ts-expect-error provider identity is required per supplied restaurant
const missingSource: FindInput = {category:'dining',filters:{restaurants:[{id:64549}]}};
// @ts-expect-error view is the shared basic/full selector
const invalid: FindInput = {cursor: 'returned-cursor', view: 'raw'};
async function consume() {
  const docs = await sdk.apis.docs('linkedin-com');
  const canonicalHandle: string | undefined = docs.data.listing.handle;
  const page = await sdk.find(full);
  await sdk.find(basic);
  for await (const page of sdk.findPages(full)) {
    for (const record of page.data.results) {
      if ('detail_request' in record && record.detail_request != null) {
        const handle: string = record.detail_request.api_handle;
        const operation: string = record.detail_request.operation;
        const method: string = record.detail_request.method;
        const pathInputs: Record<string, Json> | undefined = record.detail_request.inputs.path;
        const source = await sdk.apis.open(handle);
        await source.request(operation, record.detail_request.inputs);
      }
    }
  }
}
`);
  execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--noEmit', '--strict', '--target', 'ES2022', '--module', 'NodeNext', '--moduleResolution', 'NodeNext', path.join(consumer, 'find.mts')], { cwd: packageRoot, stdio: 'inherit' });
  const contract = JSON.parse(await readFile(new URL('../../../contracts/platform/openapi.json', import.meta.url), 'utf8'));
  for (const schema of [...contract.components.schemas.FindSearch.anyOf, contract.components.schemas.FindCursor]) {
    const properties = schema.properties;
    assert.deepEqual(properties.view.enum, ['basic', 'full']);
    assert.equal(properties.include_raw, undefined);
    assert.equal(properties.include_shipping_country_details, undefined);
  }
});
