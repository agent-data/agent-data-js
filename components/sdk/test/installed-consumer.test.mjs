import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import { isDeepStrictEqual } from 'node:util';
import { createHash } from 'node:crypto';
import { createClient as generate } from '@hey-api/openapi-ts';

const packageRoot = new URL('..', import.meta.url);
const consumer = await mkdtemp(path.join(tmpdir(), 'agent-data-installed-'));
const npmEnv = { ...process.env };
const sourceProvenance = JSON.parse(await readFile(new URL('./fixtures/provenance.json', import.meta.url), 'utf8'));
assert.equal(createHash('sha256').update(await readFile(new URL('./fixtures/linkedin-openapi-20261201.json', import.meta.url))).digest('hex'), sourceProvenance['linkedin-openapi-20261201.json'].sha256);
const packed = JSON.parse(execFileSync('npm', ['pack', '--json', '--pack-destination', consumer], { cwd: packageRoot, encoding: 'utf8', env: npmEnv }));
await writeFile(path.join(consumer, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
execFileSync('npm', ['install', '--ignore-scripts', '--prefer-offline', '--no-audit', '--no-fund', path.join(consumer, packed[0].filename)], { cwd: consumer, stdio: 'pipe', env: npmEnv });
await writeFile(path.join(consumer, 'entry.mjs'), "export * from '@agent-data/sdk';\n");
const { AgentData, AgentDataError, defineSource } = await import(pathToFileURL(path.join(consumer, 'entry.mjs')));
await generate({
  input: new URL('../../../contracts/platform/openapi.json', import.meta.url).pathname,
  output: { path: path.join(consumer, 'metadata-source'), importFileExtension: '.js' },
  plugins: ['@hey-api/typescript', { name: '@hey-api/client-fetch', throwOnError: true }, {
    name: '@hey-api/sdk', paramsStructure: 'flat', operations: { strategy: 'single', containerName: 'Metadata' },
  }],
});
execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--target', 'ES2022', '--module', 'NodeNext', '--strict', '--outDir', path.join(consumer, 'metadata-dist'), path.join(consumer, 'metadata-source/index.ts')], { cwd: packageRoot, stdio: 'pipe' });
const { Metadata } = await import(pathToFileURL(path.join(consumer, 'metadata-dist/sdk.gen.js')));
const { createClient } = await import(pathToFileURL(path.join(consumer, 'metadata-dist/client/index.js')));
const { client: metadataDefaults } = await import(pathToFileURL(path.join(consumer, 'metadata-dist/client.gen.js')));
await generate({
  input: new URL('./fixtures/linkedin-openapi-20261201.json', import.meta.url).pathname,
  output: { path: path.join(consumer, 'linkedin-source'), importFileExtension: '.js' },
  plugins: ['@hey-api/typescript', { name: '@hey-api/client-fetch', throwOnError: true }, {
    name: '@hey-api/sdk', paramsStructure: 'flat', operations: { strategy: 'single', containerName: 'LinkedIn' },
  }],
});
execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--target', 'ES2022', '--module', 'NodeNext', '--strict', '--outDir', path.join(consumer, 'linkedin-dist'), path.join(consumer, 'linkedin-source/index.ts')], { cwd: packageRoot, stdio: 'pipe' });
const { LinkedIn: NativeLinkedIn } = await import(pathToFileURL(path.join(consumer, 'linkedin-dist/sdk.gen.js')));
const { createClient: createSourceClient } = await import(pathToFileURL(path.join(consumer, 'linkedin-dist/client/index.js')));
const { client: linkedinDefaults } = await import(pathToFileURL(path.join(consumer, 'linkedin-dist/client.gen.js')));

test('installed client reports missing authentication before dispatching Find', async () => {
  let dispatched = 0;
  const sdk = new AgentData({ apiKey: '', fetch: async () => { dispatched++; throw new Error('unexpected dispatch'); } });
  await assert.rejects(() => sdk.find({ category: 'jobs', query: 'Backend Python APIs in Austin Texas' }), error => {
    assert.ok(error instanceof AgentDataError);
    assert.equal(error.kind, 'preparation');
    assert.match(error.message, /API key/);
    assert.equal(error.response, undefined);
    return true;
  });
  assert.equal(dispatched, 0);
});

test('installed client binds native public metadata locally and preserves the complete response', async () => {
  const bodyText = await readFile(new URL('../../../test/fixtures/metadata/linkedin-public-metadata-20261202.json', import.meta.url), 'utf8');
  const provenance = JSON.parse(await readFile(new URL('../../../test/fixtures/metadata/metadata-provenance.json', import.meta.url), 'utf8'));
  const captured = provenance.responses[0];
  assert.equal(createHash('sha256').update(bodyText).digest('hex'), captured.fixtureSha256);
  const expected = JSON.parse(bodyText);
  const calls = [];
  const response = new Response(bodyText, { status: captured.status, headers: { 'content-type': captured.contentType } });
  const Source = defineSource(Metadata, { createClient, config: metadataDefaults.getConfig(), requiresAuthentication: false });
  const sdk = new AgentData({ apiKey: '', baseUrl: 'https://platform.invalid', fetch: async request => { calls.push(request); return response; } });
  const source = sdk.source(Source);
  assert.equal(calls.length, 0);
  const result = await source.sourceMetadata({ listingId: 'linkedin-com' });
  assert.equal(calls.length, 1);
  assert.equal(result.request.url, 'https://agent-data.motie.dev/api/public/marketplace/listings/linkedin-com');
  assert.equal(result.request.headers.has('Authorization'), false);
  assert.equal(result.response, response);
  assert.equal(result.response.status, 200);
  assert.equal(result.response.bodyUsed, true);
  assert.deepEqual(result.data, expected);
});

test('captured HTTP failure throws complete AgentDataError evidence while explicit native false mode preserves service data', async () => {
  const captured = JSON.parse(await readFile(new URL('./fixtures/missing-source-http-20261202.json', import.meta.url), 'utf8'));
  assert.equal(createHash('sha256').update(captured.bodyText).digest('hex'), captured.sha256);
  const Source = defineSource(Metadata, { createClient, config: metadataDefaults.getConfig(), requiresAuthentication: false });
  let dispatched = 0;
  const sdk = new AgentData({ apiKey: '', fetch: async request => {
    dispatched++;
    assert.equal(request.url, captured.request.url);
    return new Response(captured.bodyText, { status: captured.status, headers: captured.headers });
  } });
  const source = sdk.source(Source);
  await assert.rejects(() => source.sourceMetadata({ listingId: 'apt380-missing-source' }), error => {
    assert.ok(error instanceof Error);
    assert.ok(error instanceof AgentDataError);
    assert.equal(error.kind, 'http');
    assert.equal(error.status, captured.status);
    assert.equal(error.code, 'listing_not_found');
    assert.equal(error.message, 'Listing not found');
    assert.equal(error.requestId, captured.headers['x-request-id']);
    assert.equal(error.bodyText, captured.bodyText);
    assert.deepEqual(error.body, JSON.parse(captured.bodyText));
    assert.equal(error.request.url, captured.request.url);
    assert.equal(error.response.headers.get('x-request-id'), captured.headers['x-request-id']);
    assert.equal(error.response.bodyUsed, true);
    return true;
  });
  assert.equal(dispatched, 1);
  const returned = await source.sourceMetadata({ listingId: 'apt380-missing-source' }, { throwOnError: false });
  assert.deepEqual(returned.error, JSON.parse(captured.bodyText));
  assert.equal(returned.response.status, 404);
  assert.equal(dispatched, 2);
});

test('configured Fetch failures retain their cause and distinguish dispatch from preparation', async () => {
  const input = { category: 'jobs', query: 'Backend Python APIs in Austin Texas' };
  const stopped = new Error('Caller stopped the request at the transport boundary');
  let dispatched = 0;
  const sdk = new AgentData({ apiKey: 'caller-controlled-key', fetch: async () => { dispatched++; throw stopped; } });
  await assert.rejects(() => sdk.find(input), error => {
    assert.equal(error.kind, 'response-unavailable');
    assert.equal(error.cause, stopped);
    assert.ok(error.request instanceof Request);
    assert.equal(error.response, undefined);
    return true;
  });
  assert.equal(dispatched, 1);
  const unavailableKey = new Error('Key provider is unavailable');
  const beforeDispatch = new AgentData({ apiKey: () => { throw unavailableKey; }, fetch: async () => { dispatched++; throw stopped; } });
  await assert.rejects(() => beforeDispatch.find(input), error => {
    assert.equal(error.kind, 'preparation');
    assert.equal(error.cause, unavailableKey);
    assert.ok(error.request instanceof Request);
    return true;
  });
  assert.equal(dispatched, 1);
});

test('independent accounts share their own key policy and transport with native LinkedIn methods', async () => {
  const LinkedIn = defineSource(NativeLinkedIn, { createClient: createSourceClient, config: linkedinDefaults.getConfig(), requiresAuthentication: true });
  const stopped = new Error('Stopped before network');
  const calls = [];
  const capture = async request => {
    calls.push({ url: request.url, authorization: request.headers.get('Authorization'), body: request.method === 'POST' ? await request.json() : undefined });
    throw stopped;
  };
  const priorEnvironment = process.env.AGENT_DATA_API_KEY;
  process.env.AGENT_DATA_API_KEY = 'environment-key';
  try {
    let key = 'provider-key';
    let resolutions = 0;
    const first = new AgentData({ apiKey: async () => { resolutions++; return key; }, baseUrl: 'https://platform.example', fetch: capture });
    const second = new AgentData({ apiKey: 'explicit-key', fetch: capture });
    const fromEnvironment = new AgentData({ fetch: capture });
    const linkedin = first.source(LinkedIn);
    const otherLinkedIn = second.source(LinkedIn);
    assert.equal(resolutions, 0);
    const input = { category: 'jobs', query: 'Backend Python APIs in Austin Texas' };
    const rejected = await Promise.allSettled([first.find(input), otherLinkedIn.getJobDetails({ job_ref: '4481258965' }), fromEnvironment.find(input)]);
    assert.ok(rejected.every(result => result.status === 'rejected' && result.reason.kind === 'response-unavailable'));
    key = 'rotated-provider-key';
    await assert.rejects(() => linkedin.getJobDetails({ job_ref: '4481258965' }), error => error.cause === stopped);
    assert.equal(resolutions, 2);
    assert.ok(calls.some(call => call.url === 'https://platform.example/api/v1/find' && call.authorization === 'Bearer provider-key'));
    assert.ok(calls.some(call => call.url === 'https://api.agent-data.dev/linkedin-com/v1/jobs/4481258965' && call.authorization === 'Bearer explicit-key'));
    assert.ok(calls.some(call => call.authorization === 'Bearer environment-key'));
    assert.equal(calls.at(-1).authorization, 'Bearer rotated-provider-key');
    assert.deepEqual(calls.find(call => call.url === 'https://platform.example/api/v1/find').body, input);
    let overrideDispatched = 0;
    await assert.rejects(() => first.find(input, { headers: { Authorization: 'Bearer request-key' }, fetch: async request => {
      overrideDispatched++;
      assert.equal(request.headers.get('Authorization'), 'Bearer request-key');
      throw stopped;
    } }), error => error.cause === stopped && error.kind === 'response-unavailable');
    assert.equal(overrideDispatched, 1);
    assert.equal(resolutions, 2);
  } finally {
    if (priorEnvironment === undefined) delete process.env.AGENT_DATA_API_KEY;
    else process.env.AGENT_DATA_API_KEY = priorEnvironment;
  }
});

test('real response read and caller validator failures retain response-processing evidence', async () => {
  const captured = JSON.parse(await readFile(new URL('./fixtures/missing-source-http-20261202.json', import.meta.url), 'utf8'));
  const Source = defineSource(Metadata, { createClient, config: metadataDefaults.getConfig(), requiresAuthentication: false });
  const consumed = new Response(captured.bodyText, { status: captured.status, headers: captured.headers });
  await consumed.text();
  await assert.rejects(() => new AgentData({ apiKey: '', fetch: async () => consumed }).source(Source).sourceMetadata({ listingId: 'apt380-missing-source' }), error => {
    assert.equal(error.kind, 'response-processing');
    assert.equal(error.status, 404);
    assert.equal(error.response, consumed);
    assert.ok(error.cause instanceof TypeError);
    assert.equal(error.body, undefined);
    return true;
  });
  const bodyText = await readFile(new URL('../../../test/fixtures/metadata/linkedin-public-metadata-20261202.json', import.meta.url), 'utf8');
  const provenance = JSON.parse(await readFile(new URL('../../../test/fixtures/metadata/metadata-provenance.json', import.meta.url), 'utf8'));
  const received = provenance.responses[0];
  const rejected = new Error('Caller declined the metadata after parsing');
  const sdk = new AgentData({ apiKey: '', fetch: async () => new Response(bodyText, { status: received.status, headers: { 'content-type': received.contentType } }) });
  await assert.rejects(() => sdk.source(Source).sourceMetadata({ listingId: 'linkedin-com' }, { responseValidator: () => { throw rejected; } }), error => {
    assert.equal(error.kind, 'response-processing');
    assert.equal(error.status, 200);
    assert.equal(error.cause, rejected);
    assert.ok(isDeepStrictEqual(error.body, JSON.parse(bodyText)), 'complete parsed response body remains available');
    return true;
  });
});

test('native cancellation remains a response-unavailable error with the original abort reason', async () => {
  const controller = new AbortController();
  controller.abort();
  let dispatched = 0;
  const sdk = new AgentData({ apiKey: 'controlled-key', fetch: async request => {
    dispatched++;
    assert.equal(request.signal.reason, controller.signal.reason);
    request.signal.throwIfAborted();
    throw new Error('Aborted signal must stop this controlled transport');
  } });
  await assert.rejects(() => sdk.find({ category: 'jobs', query: 'Backend Python APIs in Austin Texas' }, { signal: controller.signal }), error => {
    assert.equal(error.kind, 'response-unavailable');
    assert.equal(error.cause, controller.signal.reason);
    assert.equal(error.cause.name, 'AbortError');
    assert.equal(error.response, undefined);
    return true;
  });
  assert.equal(dispatched, 1);
});

test('JavaScript configuration failures explain invalid credentials and unbound generated classes', async () => {
  const priorEnvironment = process.env.AGENT_DATA_API_KEY;
  process.env.AGENT_DATA_API_KEY = 'different-environment-account';
  try {
    assert.throws(() => new AgentData({ apiKey: null }), error => {
      assert.ok(error instanceof AgentDataError);
      assert.equal(error.kind, 'preparation');
      assert.match(error.message, /apiKey.*string.*provider/);
      return true;
    });
    const { LinkedIn: UnboundLinkedIn } = await import(`${pathToFileURL(path.join(consumer, 'linkedin-dist/sdk.gen.js'))}?unbound`);
    assert.throws(() => new AgentData().source(UnboundLinkedIn), error => {
      assert.ok(error instanceof AgentDataError);
      assert.equal(error.kind, 'preparation');
      assert.match(error.message, /binding metadata.*defineSource/);
      return true;
    });
  } finally {
    if (priorEnvironment === undefined) delete process.env.AGENT_DATA_API_KEY;
    else process.env.AGENT_DATA_API_KEY = priorEnvironment;
  }
});

test('the installed package shares constructors across import and require and native bindings typecheck', async () => {
  const require = createRequire(path.join(consumer, 'consumer.cjs'));
  assert.equal(require('@agent-data/sdk').AgentData, AgentData);
  assert.equal(require('@agent-data/sdk').AgentDataError, AgentDataError);
  const program = `
import { AgentData, defineSource } from '@agent-data/sdk';
import { LinkedIn as NativeLinkedIn } from './linkedin-source/sdk.gen.js';
import { createClient } from './linkedin-source/client/index.js';
import { client } from './linkedin-source/client.gen.js';
const LinkedIn = defineSource(NativeLinkedIn, {createClient, config: {...client.getConfig(), baseUrl: 'https://api.agent-data.dev/linkedin-com'}, requiresAuthentication: true});
const sdk = new AgentData({apiKey: async () => 'caller-key'});
async function consume() {
  const page = await sdk.find({ category: 'shopping', query: 'running shoes' });
  const searchId: string = page.data.search_id;
  const docs = await sdk.apis.docs('linkedin-com');
  const destination: string = docs.data.api.base_url;
  const source = sdk.source(LinkedIn);
  const details = await source.getJobDetails({job_ref: '4481258965'});
  const title: string = details.data.title;
  // @ts-expect-error native source requires its real job_ref field
  source.getJobDetails({});
  const nativeResult = await source.getJobDetails({job_ref: '4481258965'}, {throwOnError: false});
  if (nativeResult.error) { const code: string = nativeResult.error.error.code; }
}
`;
  await writeFile(path.join(consumer, 'consumer.mts'), program);
  await writeFile(path.join(consumer, 'consumer.cts'), program);
  for (const [module, resolution, files] of [
    ['NodeNext', 'NodeNext', ['consumer.mts', 'consumer.cts']],
    ['Node20', 'Node16', ['consumer.mts', 'consumer.cts']],
    ['ESNext', 'Bundler', ['consumer.mts']],
  ]) {
    execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--noEmit', '--strict', '--target', 'ES2022', '--module', module, '--moduleResolution', resolution, ...files.map(file => path.join(consumer, file))], { cwd: packageRoot, stdio: 'pipe' });
  }
});
