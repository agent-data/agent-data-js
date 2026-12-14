import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { test, after } from 'node:test';

const packageRoot = new URL('..', import.meta.url);
const consumer = await mkdtemp(path.join(tmpdir(), 'agent-data-dynamic-'));
const packed = JSON.parse(execFileSync('npm', ['pack', '--json', '--pack-destination', consumer], { cwd: packageRoot, encoding: 'utf8' }));
await writeFile(path.join(consumer, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
execFileSync('npm', ['install', '--ignore-scripts', '--prefer-offline', '--no-audit', '--no-fund', path.join(consumer, packed[0].filename)], { cwd: consumer, stdio: 'pipe' });
await writeFile(path.join(consumer, 'entry.mjs'), "export * from '@agent-data/sdk';\n");
const { AgentData, AgentDataError } = await import(pathToFileURL(path.join(consumer, 'entry.mjs')));
// This historical capture retains parsed body and HTTP status, not raw wire headers/text.
const captured = JSON.parse(await readFile(new URL('../../../test/fixtures/source-docs/linkedin-com-http-docs.json', import.meta.url), 'utf8'));
const documentation = captured.body;
const docsUrl = new URL(captured.path, 'https://agent-data.motie.dev').href;
after(() => rm(consumer, {recursive: true, force: true}));

test('installed SDK prepares retained source documentation locally with published operations intact', async () => {
  let requests = 0;
  const account = new AgentData({ fetch: async () => { requests++; throw new Error('Unexpected network'); } });
  const source = await account.apis.open(documentation);
  assert.deepEqual(source.documentation, documentation);
  assert.deepEqual(source.operations, documentation.api.routes);
  assert.equal(source.operations.find(operation => operation.slug === 'get-job-details').path, '/v1/jobs/{job_ref}');
  assert.equal(requests, 0);
});

test('prepared LinkedIn source validates real machine inputs and uses account transport without refreshing docs', async () => {
  const requests = [];
  const stopped = new Error('Caller stopped before live source execution');
  const account = new AgentData({ apiKey: 'caller-key', baseUrl: 'https://platform.example', fetch: async request => { requests.push(request); throw stopped; } });
  const source = await account.apis.open(documentation);
  await assert.rejects(() => source.call('get-job-details', {}), error => error instanceof AgentDataError && error.kind === 'preparation' && /job_ref/.test(error.message));
  await assert.rejects(() => source.call('get-job-details', { job_ref: 4481258965 }), error => error instanceof AgentDataError && error.kind === 'preparation');
  assert.equal(requests.length, 0);
  await assert.rejects(() => source.call('get-job-details', { job_ref: '4481258965' }), error => error instanceof AgentDataError && error.kind === 'response-unavailable' && error.cause === stopped);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].url, 'https://api.agent-data.dev/linkedin-com/v1/jobs/4481258965');
  assert.equal(requests[0].headers.get('Authorization'), 'Bearer caller-key');
});

test('reference preparation and one-shot calls load actual docs once per explicit preparation', async () => {
  const requests = [];
  const stopped = new Error('Stopped source dispatch');
  const account = new AgentData({ apiKey: 'caller-key', fetch: async request => {
    requests.push(request);
    if (request.url === docsUrl) return new Response(new TextEncoder().encode(JSON.stringify(documentation)), { status: captured.status });
    throw stopped;
  } });
  const source = await account.apis.open('linkedin-com', { parseAs: 'json' });
  assert.deepEqual(source.documentation, documentation);
  await assert.rejects(() => source.call('get-job-details', { job_ref: '4481258965' }), error => error.cause === stopped);
  await assert.rejects(() => account.apis.call('linkedin-com', 'get-job-details', { job_ref: '4481258965' }, { parseAs: 'json' }), error => error.cause === stopped);
  assert.deepEqual(requests.map(request => request.url), [docsUrl, 'https://api.agent-data.dev/linkedin-com/v1/jobs/4481258965', docsUrl, 'https://api.agent-data.dev/linkedin-com/v1/jobs/4481258965']);
});

test('StockX repeated filters use the published encoding and retain caller serializer overrides', async () => {
  const stockx = JSON.parse(await readFile(new URL('../../../test/fixtures/source-docs/stockx-http-contract.json', import.meta.url), 'utf8')).response;
  const requests = [];
  const stopped = new Error('Stopped source dispatch');
  const source = await new AgentData({ apiKey: 'caller-key', fetch: async request => { requests.push(request); throw stopped; } }).apis.open(stockx);
  const input = { query: 'sneakers', filter: ['brand=nike', 'mens-shoe-size=US M 10'] };
  await assert.rejects(() => source.call('products', input), error => error.cause === stopped);
  assert.deepEqual(new URL(requests[0].url).searchParams.getAll('filter'), ['brand=nike', 'mens-shoe-size=US M 10']);
  assert.deepEqual(input.filter, ['brand=nike', 'mens-shoe-size=US M 10']);
  assert.equal(new URL(requests[0].url).searchParams.has('page'), false);
  await assert.rejects(() => source.request({ method: 'GET', path: '/v1/products' }, { query: input }, { querySerializer: query => new URLSearchParams({ query: query.query, filter: query.filter.join('|') }).toString() }), error => error.cause === stopped);
  assert.equal(new URL(requests[1].url).searchParams.get('filter'), 'brand=nike|mens-shoe-size=US M 10');
});

test('Flight whole JSON bodies validate shared definitions and preserve nulls without defaults or coercion', async () => {
  const flight = JSON.parse(await readFile(new URL('../../../test/fixtures/source-docs/flight-contract.json', import.meta.url), 'utf8'));
  const requests = [];
  const stopped = new Error('Stopped source dispatch');
  const source = await new AgentData({ apiKey: 'caller-key', fetch: async request => { requests.push({ url: request.url, body: await request.text(), contentType: request.headers.get('content-type') }); throw stopped; } }).apis.open(flight);
  // Legitimate caller inputs drawn from the source's documented format. No source response is simulated.
  const body = { origin_iata: 'JFK', destination_iata: 'LAX', date: '2026-12-10', return_date: null, max_stops: null };
  await assert.rejects(() => source.request('search-flights', { body: { contentType: 'application/json', value: body } }), error => error.cause === stopped);
  assert.equal(requests[0].url, 'https://d1vrh75868.execute-api.us-east-2.amazonaws.com/api/v1/flight-searches');
  assert.equal(requests[0].contentType, 'application/json');
  assert.deepEqual(JSON.parse(requests[0].body), body);
  await assert.rejects(() => source.request('search-flights', { body: { contentType: 'application/json', value: { ...body, passengers: '1' } } }), error => error.kind === 'preparation' && /integer/.test(error.message));
  assert.equal(requests.length, 1);
});

test('flat Flight inputs map to the authoritative object body without exposing display-schema fields', async () => {
  const flight = JSON.parse(await readFile(new URL('../../../test/fixtures/source-docs/flight-contract.json', import.meta.url), 'utf8'));
  let submitted;
  const stopped = new Error('Stopped source dispatch');
  const source = await new AgentData({ apiKey: 'caller-key', fetch: async request => { submitted = await request.json(); throw stopped; } }).apis.open(flight);
  const input = { origin_iata: 'JFK', destination_iata: 'LAX', date: '2026-12-10', return_date: null };
  await assert.rejects(() => source.call('search-flights', input), error => error.cause === stopped);
  assert.deepEqual(submitted, input);
});

test('explicit query and header locations preserve caller fields outside the retained display contract', async () => {
  let request;
  const stopped = new Error('Stopped source dispatch');
  const source = await new AgentData({ apiKey: 'caller-key', fetch: async value => { request = value; throw stopped; } }).apis.open(documentation);
  await assert.rejects(() => source.request('get-job-details', { path: { job_ref: '4481258965' }, query: { caller_annotation: 'qualification input' }, header: { 'X-Caller-Note': 'qualification input' } }), error => error.cause === stopped);
  assert.equal(new URL(request.url).searchParams.get('caller_annotation'), 'qualification input');
  assert.equal(request.headers.get('x-caller-note'), 'qualification input');
});

test('explicit nonthrowing dynamic calls preserve preparation failures and native transport failure results', async () => {
  const stopped = new Error('Stopped source dispatch');
  const source = await new AgentData({ apiKey: 'caller-key', fetch: async () => { throw stopped; } }).apis.open(documentation);
  const missing = await source.call('get-job-details', {}, { throwOnError: false });
  assert.match(missing.error.message, /job_ref/);
  assert.equal(missing.request, undefined);
  const failed = await source.call('get-job-details', {job_ref: '4481258965'}, { throwOnError: false });
  assert.equal(failed.error, stopped);
  assert.equal(failed.response, undefined);
  const dataOnly = await source.call('get-job-details', {}, { throwOnError: false, responseStyle: 'data' });
  assert.equal(dataOnly, undefined);
});

test('installed dynamic declarations preserve unknown data and explicit native response modes', async () => {
  await writeFile(path.join(consumer, 'types.mts'), `import { AgentData, type Documentation, type MachineSchema } from '@agent-data/sdk';
const sdk = new AgentData();
const booleanSchema: MachineSchema = true;
const parameterSchema: NonNullable<Documentation['api']['routes'][number]['parameters']>[number]['schema'] = false;
async function consume(documentation: Documentation) {
 const source = await sdk.apis.open(documentation);
 const envelope = await source.call('get-job-details', {job_ref: '4481258965'});
 const data: unknown = envelope.data;
 const response: Response = envelope.response;
 const native = await source.call('get-job-details', {}, {throwOnError: false});
 const error: unknown = native.error;
 const dataOnly: unknown = await source.request({method:'GET',path:'/v1/jobs/{job_ref}'}, {path:{job_ref:'4481258965'}}, {responseStyle:'data'});
 const direct = await sdk.apis.call(documentation, 'get-job-details', {job_ref:'4481258965'});
 const directResponse: Response = direct.response;
}
`);
  execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--noEmit', '--strict', '--target', 'ES2022', '--module', 'NodeNext', path.join(consumer, 'types.mts')], { cwd: packageRoot, stdio: 'pipe' });
});
