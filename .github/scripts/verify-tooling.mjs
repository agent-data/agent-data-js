import {
  addAndGenerate, checkAndAdopt, checkWithoutHelper, installedConsumer,
} from '../../components/sdk-codegen/test/consumer-journey.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createReadStream, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const { OPERATION, RUNNER_TEMP, TARGET, RUNNER_OS, RUNNER_ARCH } = process.env;
assert.ok(['prepare', 'verify-public', 'verify-release'].includes(OPERATION));
const host = process.platform + '-' + process.arch;
console.log({ host, node: process.version, RUNNER_OS, RUNNER_ARCH, phase: OPERATION });
assert.equal(host, TARGET);
if (process.env.GITHUB_ACTIONS) {
  assert.equal(RUNNER_OS, { darwin: 'macOS', win32: 'Windows', linux: 'Linux' }[process.platform]);
  assert.equal(RUNNER_ARCH, process.arch.toUpperCase(), 'Expected native Node architecture');
}

const project = join(RUNNER_TEMP, 'consumer');
const json = file => JSON.parse(readFileSync(file, 'utf8'));
const component = new URL('../../components/sdk-codegen/', import.meta.url);
const codegen = json(new URL('package.json', component));
const pins = codegen.optionalDependencies;
const archive = (name, version) => name.slice(1).replace('/', '-') + '-' + version + '.tgz';
const local = (name, version) => 'file:../candidate/' + archive(name, version);

// Root optional candidates exercise npm's own OS/CPU selection before publication.
// https://docs.npmjs.com/cli/v10/configuring-npm/package-json/#optionaldependencies
function init() {
  assert.equal(process.env.CANDIDATE_SCOPE, 'tooling', 'Select tooling for verification.');
  if (OPERATION === 'prepare') {
    // An empty artifact-ids input would download every artifact. The download
    // action verifies the server digest for this immutable ID.
    const { CANDIDATE_ARTIFACT_ID, ARTIFACT_SHA256 } = process.env;
    assert.match(CANDIDATE_ARTIFACT_ID, /^[1-9]\d*$/);
    assert.ok(Number.isSafeInteger(Number(CANDIDATE_ARTIFACT_ID)));
    assert.match(ARTIFACT_SHA256, /^(sha256:)?[0-9a-f]{64}$/);
    console.log({ artifact: CANDIDATE_ARTIFACT_ID, digest: ARTIFACT_SHA256 });
  }
  mkdirSync(project);
  writeFileSync(join(project, 'package.json'), JSON.stringify({
    private: true,
    type: 'module',
    scripts: { help: 'agent-data-codegen --help' },
    dependencies: { '@agent-data/sdk': '0.3.0' },
    devDependencies: {
      [codegen.name]: OPERATION === 'verify-release' ? codegen.version : local(codegen.name, codegen.version),
    },
    optionalDependencies: OPERATION === 'prepare'
      ? Object.fromEntries(Object.entries(pins).map(([name, version]) => [name, local(name, version)]))
      : undefined,
  }, null, 2));
}

async function digest(file, algorithm, encoding) {
  const hash = createHash(algorithm);
  for await (const bytes of createReadStream(file)) hash.update(bytes);
  return hash.digest(encoding);
}

// Lock entries include packages skipped on this CPU. Compare those too.
// https://docs.npmjs.com/cli/v10/configuring-npm/package-lock-json/#packages
async function inspect() {
  const lock = join(project, 'package-lock.json');
  const { packages } = json(lock);
  const expected = { '@agent-data/sdk': '0.3.0', [codegen.name]: codegen.version, ...pins };
  for (const [name, version] of Object.entries(expected)) {
    const entry = packages['node_modules/' + name];
    assert.equal(entry?.version, version, name);
    if (name in pins) assert.equal(entry.optional, true, name);
    const sdk = name === '@agent-data/sdk';
    const fromFile = !sdk && (OPERATION === 'prepare' || (OPERATION === 'verify-public' && name === codegen.name));
    const url = 'https://registry.npmjs.org/' + name + '/-/' + name.split('/')[1] + '-' + version + '.tgz';
    assert.equal(entry.resolved, fromFile ? local(name, version) : url, name);
    if (sdk) {
      assert.equal(entry.integrity, 'sha512-60VuPA57Rxd0lUyfmVX4qqzt/LvP1HadNnkQn7TPnb7SpHy9UQj8MJYdeVf9UAIgFF1e6anHlxT/eoS1nIrpdQ==');
    } else if (OPERATION !== 'verify-release') {
      const file = join(RUNNER_TEMP, 'candidate', archive(name, version));
      assert.equal(entry.integrity, 'sha512-' + await digest(file, 'sha512', 'base64'), name);
    }
    if (!sdk) {
      // Compare each installation with the separate pack receipts in RELEASING.md.
      // https://github.com/npm/cli/blob/v10.9.9/workspaces/arborist/lib/arborist/reify.js#L750-L782
      assert.ok(typeof entry.integrity === 'string' && /^sha512-[A-Za-z0-9+/]{86}==$/.test(entry.integrity),
        'Expected a SHA-512 lock integrity for ' + name);
      console.log('Tooling lock ' + name + '@' + entry.version + ' ' + entry.integrity);
    }
  }
  const target = process.platform === 'darwin' ? 'darwin' : host;
  const helper = 'oasdiff-' + target;
  const dir = join(project, 'node_modules/@agent-data');
  assert.deepEqual(readdirSync(dir).sort(), ['codegen', helper, 'sdk']);
  for (const pkg of ['sdk', 'codegen', helper]) {
    const manifest = json(join(dir, pkg, 'package.json'));
    assert.equal(manifest.name, '@agent-data/' + pkg);
    assert.equal(manifest.version, expected[manifest.name]);
  }
  assert.deepEqual(json(join(dir, 'codegen/package.json')).optionalDependencies, pins);
  const native = join(dir, helper);
  const manifest = json(join(native, 'package.json'));
  assert.ok(manifest.os.includes(process.platform) && manifest.cpu.includes(process.arch));
  const binary = join(native, process.platform === 'win32' ? 'oasdiff.exe' : 'oasdiff');
  const executableSha256 = await digest(binary, 'sha256', 'hex');
  const upstream = json(new URL('native/' + target + '/upstream.json', component));
  assert.deepEqual(json(join(native, 'upstream.json')), { ...upstream, executableSha256 });
  console.log({
    lockSha256: await digest(lock, 'sha256', 'hex'),
    name: manifest.name, version: manifest.version, executableSha256,
  });
  return { name: manifest.name, version: manifest.version, executableSha256 };
}

async function journey() {
  const native = await inspect();
  const { cliRun, jobs } = await installedConsumer(project);
  await addAndGenerate(project, cliRun);
  console.log('LinkedIn regenerated with the edited composition intact.');
  const { preview, adopted } = await checkAndAdopt(project, jobs);
  const { provenance, runs, findings } = preview.semantic;
  assert.equal(provenance.package, native.name);
  assert.equal(provenance.version, native.version);
  assert.equal(provenance.executableSha256, native.executableSha256);
  console.log({
    diff: runs.diff.code, changelog: runs.changelog.code,
    findings: findings.map(({ operation, path, text }) => ({ operation, path, text })),
    declarations: preview.typescript.changes.map(change => change.file),
    adoption: adopted.status, checks: adopted.projectCheckStatus,
  });
  await checkWithoutHelper(project, jobs);
  console.log('Missing helper reported unavailable analysis without findings.');
}

switch (process.argv[2]) {
  case 'init': init(); break;
  case 'inspect': await inspect(); break;
  case 'journey': await journey(); break;
  default: throw Error('Expected init, inspect or journey');
}
