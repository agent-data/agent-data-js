// Run from the reviewed checkout. Treat the downloaded candidate strictly as data.
// See RELEASING.md for review, staged approval and reconciliation.
import { spawn, spawnSync } from 'node:child_process';
import { createHash, hash } from 'node:crypto';
import { once } from 'node:events';
import { text } from 'node:stream/consumers';
import { appendFileSync, copyFileSync, createReadStream, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const env = process.env;
const candidate = join(env.RUNNER_TEMP, 'candidate');
const stage = join(env.RUNNER_TEMP, 'stage');
const textFile = name => readFileSync(join(candidate, name), 'utf8');

const scope = env.CANDIDATE_SCOPE;
const group = env.STAGE_GROUP;
const readOnly = env.OPERATION === 'verify-public';
const targets = ['darwin', 'linux-x64', 'linux-arm64', 'win32-x64', 'win32-arm64'];

function selection() {
  if (env.GITHUB_REF !== 'refs/heads/main' || env.GITHUB_REPOSITORY !== 'agent-data/agent-data-js')
    throw Error('Select main in agent-data/agent-data-js.');
  // download-artifact accepts comma lists and parses IDs as JavaScript numbers.
  function requireId(key) {
    if (!/^[1-9]\d*$/.test(env[key]) || !Number.isSafeInteger(Number(env[key])))
      throw Error(key + ' must be one positive integer.');
  }
  for (const key of ['CANDIDATE_RUN_ID', 'CANDIDATE_RUN_ATTEMPT', 'CANDIDATE_ARTIFACT_ID']) requireId(key);
  const sdkStage = scope === 'sdk' && group === 'sdk';
  const toolStage = scope === 'tooling' && ['native', 'codegen'].includes(group);
  if (readOnly ? scope !== 'tooling' : env.OPERATION !== 'stage' || !(sdkStage || toolStage))
    throw Error('Check the preparation scope and stage group.');

  for (const key of scope === 'sdk' ? ['SDK_SHA256'] : ['ARTIFACT_SHA256', 'TOOLING_SHA256']) {
    if (!/^[a-f0-9]{64}$/.test(env[key])) throw Error('Supply a reviewed ' + key + ' digest.');
  }
  if (scope === 'sdk' ? env.TOOLING_SHA256 : env.SDK_SHA256)
    throw Error('Use only the digest for the selected scope.');

  if (!readOnly && group === 'codegen') {
    requireId('VERIFICATION_RUN_ID');
    requireId('VERIFICATION_RUN_ATTEMPT');
  } else if (env.VERIFICATION_RUN_ID || env.VERIFICATION_RUN_ATTEMPT) {
    throw Error('Supply public verification IDs only when staging codegen.');
  }

  if (env.RECOVERY_TARGETS) {
    const requested = env.RECOVERY_TARGETS.split(',');
    const selected = targets.filter(t => requested.includes(t));
    if (readOnly || group !== 'native' || selected.join(',') !== env.RECOVERY_TARGETS)
      throw Error('Select distinct native recovery targets in pack order.');
    return selected;
  }
  return readOnly ? [] : group === 'native' ? targets : [group];
}

function readJSON(input) {
  try {
    return JSON.parse(input);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw Error('Invalid JSON in release data.');
  }
}

function sourcePackage(key, directory, name) {
  const manifest = readJSON(readFileSync(directory + '/package.json'));
  const { version } = manifest;
  if (manifest.name !== name || typeof version !== 'string' || !/^[0-9A-Za-z.+-]+$/.test(version) ||
      manifest.publishConfig?.access !== 'public' ||
      manifest.repository?.url !== `git+${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}.git`)
    throw Error(`Invalid source manifest for ${name}.`);
  return { key, name, version, manifest, file: `${name.slice(1).replace('/', '-')}-${version}.tgz` };
}

// Stream once per pass rather than retaining the archive alongside npm's own
// buffers. https://nodejs.org/docs/latest-v22.x/api/crypto.html#class-hash
async function digests(path) {
  const sha256 = createHash('sha256');
  const sha1 = createHash('sha1');
  const sha512 = createHash('sha512');
  for await (const chunk of createReadStream(path)) {
    sha256.update(chunk);
    sha1.update(chunk);
    sha512.update(chunk);
  }
  return { sha256: sha256.digest('hex'), shasum: sha1.digest('hex'), integrity: 'sha512-' + sha512.digest('base64') };
}

function publishArgs(file) {
  return [
    'stage', 'publish', './' + file, '--registry=https://registry.npmjs.org/', '--access=public',
    '--tag=latest', '--provenance', '--ignore-scripts', '--fetch-retries=0', '--json',
    '--logs-max=0', '--no-update-notifier', '--no-color', '--loglevel=notice',
  ];
}

// Use the URL for a specific attempt. Reruns share the run ID and artifact
// metadata omits the attempt. Check the attempt again inside the download.
async function github(path) {
  const headers = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2026-03-10' };
  if (env.GH_TOKEN) headers.Authorization = 'Bearer ' + env.GH_TOKEN;
  const response = await fetch(`https://api.github.com/repos/${env.GITHUB_REPOSITORY}/${path}`, { headers });
  if (!response.ok) throw Error(`GitHub returned HTTP ${response.status} for ${path}.`);
  return readJSON(await response.text());
}

// https://docs.github.com/en/rest/actions/workflow-jobs#list-jobs-for-a-workflow-run-attempt
async function checkAttempt(id, attempt, publicHelpers) {
  const path = `actions/runs/${id}/attempts/${attempt}`;
  const run = await github(path);
  if (run.id !== Number(id) || run.run_attempt !== Number(attempt) ||
      run.repository.full_name !== env.GITHUB_REPOSITORY || run.path !== '.github/workflows/release.yml' ||
      run.event !== 'workflow_dispatch' || run.head_branch !== 'main' || run.head_sha !== env.GITHUB_SHA ||
      run.status !== 'completed' || run.conclusion !== 'success')
    throw Error('Expected a successful manual release workflow attempt at this main commit.');

  const { jobs } = await github(path + '/jobs');
  function requireSuccess(name) {
    const job = jobs.find(j => j.name === name);
    if (job?.status !== 'completed' || job.conclusion !== 'success' || job.head_sha !== env.GITHUB_SHA ||
        job.run_id !== run.id || job.run_attempt !== run.run_attempt)
      throw Error('Missing successful job: ' + name);
  }
  if (!publicHelpers) requireSuccess('prepare');
  if (scope === 'tooling') {
    for (const os of ['darwin', 'linux', 'win32']) {
      for (const arch of ['x64', 'arm64']) {
        const target = `(${os}-${arch})`;
        requireSuccess(publicHelpers ? `verify-public ${target} · ${env.CANDIDATE_ARTIFACT_ID}` : 'verify ' + target);
      }
    }
  }
}

async function preflight() {
  await checkAttempt(env.CANDIDATE_RUN_ID, env.CANDIDATE_RUN_ATTEMPT, false);
  const artifact = await github('actions/artifacts/' + env.CANDIDATE_ARTIFACT_ID);
  const run = artifact.workflow_run;
  if (artifact.id !== Number(env.CANDIDATE_ARTIFACT_ID) || artifact.name !== 'sdk-candidate' ||
      artifact.expired !== false || !(Date.parse(artifact.expires_at) > Date.now()) ||
      !/^sha256:[0-9a-f]{64}$/.test(artifact.digest) ||
      (env.ARTIFACT_SHA256 && artifact.digest !== 'sha256:' + env.ARTIFACT_SHA256) ||
      run.id !== Number(env.CANDIDATE_RUN_ID) || run.repository_id !== Number(env.GITHUB_REPOSITORY_ID) ||
      run.head_repository_id !== run.repository_id || run.head_branch !== 'main' || run.head_sha !== env.GITHUB_SHA)
    throw Error('Preparation artifact, expiry or ZIP digest mismatch.');
  if (!readOnly && group === 'codegen')
    await checkAttempt(env.VERIFICATION_RUN_ID, env.VERIFICATION_RUN_ATTEMPT, true);
  const main = await github('git/ref/heads/main');
  if (main.object.sha !== env.GITHUB_SHA) throw Error('main has advanced. Prepare and review again.');
}

function checkReview(sums) {
  if (scope === 'sdk') {
    if (sums !== `${env.SDK_SHA256}  ./${packages[0].file}\n`) throw Error('SDK SHA-256 mismatch.');
  } else if (hash('sha256', sums) !== env.TOOLING_SHA256) {
    throw Error('Reviewed SHA256SUMS mismatch.');
  }
}

async function verify() {
  const receipts = {
    'source-commit.txt': env.GITHUB_SHA,
    'source-repository.txt': env.GITHUB_REPOSITORY,
    'scope.txt': scope,
    'node-version.txt': 'v22.23.4',
    'npm-version.txt': '10.9.9',
    'preparation-run.txt': `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/actions/runs/${env.CANDIDATE_RUN_ID}`,
    'preparation-attempt.txt': env.CANDIDATE_RUN_ATTEMPT,
  };
  for (const [file, expected] of Object.entries(receipts)) {
    if (textFile(file) !== expected + '\n') throw Error('Mismatch in ' + file);
  }

  const entries = readdirSync(candidate, { withFileTypes: true });
  const names = entries.filter(e => e.name.endsWith('.tgz')).map(e => e.name).sort();
  if (!entries.every(e => e.isFile()) || !isDeepStrictEqual(names, packages.map(pkg => pkg.file).sort()))
    throw Error('Unexpected set of package archives.');

  // Authenticate every archive, including dependencies outside the
  // requested group, before reading their manifests. The shell expands
  // sha256sum ./*.tgz in ASCII filename order under LC_ALL=C.
  const sums = new Map();
  for (const name of names) sums.set(name, await digests(join(candidate, name)));
  const checksums = names.map(name => `${sums.get(name).sha256}  ./${name}\n`).join('');
  checkReview(checksums);
  if (textFile('SHA256SUMS') !== checksums) throw Error('Candidate SHA256SUMS mismatch.');

  for (const pkg of packages) {
    const { shasum, integrity } = sums.get(pkg.file);
    const packed = spawnSync('tar', ['-xOzf', pkg.file, 'package/package.json'], { cwd: candidate });
    if (packed.status !== 0 || !isDeepStrictEqual(readJSON(packed.stdout), pkg.manifest) ||
        !isDeepStrictEqual(readJSON(textFile(pkg.file + '.package.json')), pkg.manifest))
      throw Error('Packed manifest mismatch for ' + pkg.name);
    const receipt = targets.includes(pkg.key) ? 'native-' + pkg.key : pkg.key;
    const pack = readJSON(textFile(receipt + '-pack.json'));
    if (pack?.length !== 1 || pack[0].name !== pkg.name || pack[0].version !== pkg.version ||
        pack[0].filename !== pkg.file || pack[0].shasum !== shasum || pack[0].integrity !== integrity)
      throw Error('Pack receipt mismatch for ' + pkg.name);
  }
  if (readOnly) return;

  mkdirSync(stage);
  writeFileSync(join(stage, 'SHA256SUMS'), checksums);
  for (const pkg of requestedPackages) {
    mkdirSync(join(stage, pkg.key));
    copyFileSync(join(candidate, pkg.file), join(stage, pkg.key, pkg.file));
    console.log('Planned npm', ...publishArgs(pkg.file));
  }
}

function sourcePackages() {
  if (scope === 'sdk') return [sourcePackage('sdk', 'components/sdk', '@agent-data/sdk')];
  const native = targets.map(t => sourcePackage(t, 'components/sdk-codegen/native/' + t, '@agent-data/oasdiff-' + t));
  const codegen = sourcePackage('codegen', 'components/sdk-codegen', '@agent-data/codegen');
  const pins = Object.fromEntries(native.map(pkg => [pkg.name, pkg.version]));
  if (!isDeepStrictEqual(pins, codegen.manifest.optionalDependencies))
    throw Error('Codegen must pin the five selected native versions.');
  return [...native, codegen];
}

// npm signs before the stage request. Retain the public log index even on
// failure. Never print npm output, parser errors or unchecked response fields.
// https://github.com/npm/cli/blob/ae0528e68635c6bb921f851e9e6700e583f217a6/lib/commands/publish.js#L196-L222
async function submit(pkg, sums) {
  const cwd = join(stage, pkg.key);
  const { sha256, shasum, integrity } = await digests(join(cwd, pkg.file));
  if (!sums.includes(`${sha256}  ./${pkg.file}\n`))
    throw Error('Isolated archive mismatch for ' + pkg.name);

  const cli = join(env.RUNNER_TEMP, 'npm-tooling/node_modules/npm/bin/npm-cli.js');
  const child = spawn(process.execPath, [cli, ...publishArgs(pkg.file)], { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
  const [[exit, signal], out, err] = await Promise.all([once(child, 'close'), text(child.stdout), text(child.stderr)]);
  let response, failure;
  try {
    response = JSON.parse(out);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    failure = 'Invalid npm JSON response.';
  }
  const receipt = response?.[pkg.name];
  const code = response?.error?.code;
  const known = ['E401', 'E403', 'E404', 'EOTP', 'ENEEDAUTH', 'EPUBLISHCONFLICT', 'ENOTCACHED', 'EUSAGE'];
  const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
  const id = typeof receipt?.stageId === 'string' && uuid.test(receipt.stageId) ? receipt.stageId : undefined;
  const log = err.match(/https:\/\/search\.sigstore\.dev\/\?logIndex=\d+(?=\s|$)/)?.[0];
  if (exit !== 0 || response?.error)
    failure ??= known.includes(code) ? `npm failed (${code}).` : 'npm failed.';
  else if (!id || receipt.name !== pkg.name || receipt.version !== pkg.version ||
           receipt.shasum !== shasum || receipt.integrity !== integrity)
    failure ??= 'Missing or mismatched npm stage receipt.';
  else if (!log) failure = 'Missing signing reference.';

  const result = [
    `### ${pkg.name}@${pkg.version} · public · latest`,
    `- Commit ${env.GITHUB_SHA}`,
    `- Preparation ${env.CANDIDATE_RUN_ID}, attempt ${env.CANDIDATE_RUN_ATTEMPT}, artifact ${env.CANDIDATE_ARTIFACT_ID}`,
    `- Staging ${env.GITHUB_RUN_ID}, attempt ${env.GITHUB_RUN_ATTEMPT}`,
    `- SHA-256 ${sha256}`, `- SHA-1 ${shasum}`, `- Integrity ${integrity}`,
    `- Stage ID ${id ?? 'unconfirmed'}`, `- Signing record ${log ?? 'unconfirmed'}`,
    `- npm exit ${exit ?? signal}. ${failure ?? 'Submitted for maintainer review.'}`,
    ...(failure ? ['- Registry outcome uncertain. Reconcile npm and the signing log before any retry.'] : []),
    '',
  ].join('\n');
  process.stdout.write(result);
  appendFileSync(env.GITHUB_STEP_SUMMARY, result);
  return failure ? exit || 1 : 0;
}

async function submitSelected() {
  if (readOnly) throw Error('Public verification cannot submit packages.');
  const sums = readFileSync(join(stage, 'SHA256SUMS'), 'utf8');
  checkReview(sums);
  for (const pkg of requestedPackages) {
    const status = await submit(pkg, sums);
    if (status) {
      process.exitCode = status;
      break;
    }
  }
}

const selected = selection();
const packages = sourcePackages();
const requestedPackages = packages.filter(pkg => selected.includes(pkg.key));
switch (process.argv[2]) {
  case 'preflight': await preflight(); break;
  case 'verify': await verify(); break;
  case 'submit': await submitSelected(); break;
  default: throw Error('Expected preflight, verify or submit.');
}
