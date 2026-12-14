# Release SDK packages

[`@agent-data/sdk@0.3.0`](https://www.npmjs.com/package/@agent-data/sdk/v/0.3.0) is public. The [tooling release](#prepare-a-separate-tooling-release) uses this SDK for tests only. Stage the five native comparators first, then `@agent-data/codegen` after verification.

**Staging a new name immediately publishes a `0.0.0-stage` placeholder.** npm holds the requested version until a maintainer approves it with two-factor authentication (2FA). You cannot replace published package files.

## Choose a workflow run

In GitHub Actions, select [**Prepare or stage SDK packages**](.github/workflows/release.yml) on the reviewed `main` commit. Use one row per run. Leave `stage_group` at its default (`sdk`) outside staging.

| `operation` | `scope` | `stage_group` | Task |
| --- | --- | --- | --- |
| `prepare` | `tooling` | default | Build six archives and test all six targets. |
| `stage` | `tooling` | `native` | Submit the five reviewed comparators for approval. |
| `verify-public` | `tooling` | default | Test the codegen archive with the five published comparators. |
| `stage` | `tooling` | `codegen` | Submit codegen alone after all six checks pass. |
| `verify-release` | `tooling` | default | Test installation and reinstallation from npm after codegen publication. |
| `prepare` | `sdk` | default | Build and test one SDK archive for a new version. |
| `stage` | `sdk` | `sdk` | Submit that SDK archive alone. |
| `prepare` | `all` | default | Inspect all seven archives. Staging cannot use this build. |

Supply the [reviewed inputs](#stage-the-inspected-candidate) for `stage` and `verify-public`. Leave all other text fields empty.

## Check release prerequisites

1. Review the workflow, package manifests, and READMEs on public `main`. Check the `agent-data/agent-data-js` repository URL in each manifest.
2. Check publish access under `@agent-data`, 2FA, and the public registry (`https://registry.npmjs.org/`). Check for a scope override.
3. Review versions, tags, pending stages, and all trusted publishers with the package owner. [Choose the staging method](#configure-staging-authority) before preparation.
4. Resolve any name or version conflict with [npm Support](https://www.npmjs.com/support). A public 404 cannot establish availability.

Treat workflow summaries, logs, and artifacts as public. Check the source, documentation, and local archive for secrets and personal data before upload.

Before announcing the repository, check [GitHub Issues](https://github.com/agent-data/agent-data-js/issues) and the [private reporting form](https://github.com/agent-data/agent-data-js/security). Check that the security maintainer has access and receives notifications.

## Use release tooling without changing personal defaults

Use Node.js `22.23.4` and the same npm versions as the workflow.

| Task | npm version |
| --- | --- |
| Prepare and test archives | `10.9.9` |
| Stage packages and check registry signatures | `11.21.3` |

[npm 11 can reject lockfiles with unpublished optional dependencies](https://github.com/npm/cli/issues/10193). This affects the source-generation tool. Keep its package names and lockfile intact, and check the upstream fix before changing the preparation version.

For local commands, use a POSIX shell with Node.js, npm, `tar`, `cmp`, and `shasum`. The [local SDK build](#build-the-sdk-locally) needs only the preparation tools.

Set `RELEASE_TOOLS` to the absolute path of a private directory for the staging CLI. Use Node.js `22.14.0` or newer for staged publishing.

```sh
mkdir -p "$RELEASE_TOOLS"
npm install --prefix "$RELEASE_TOOLS" --ignore-scripts --no-audit --no-fund npm@11.21.3
node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" --version
```

Check that the CLI reports `11.21.3`. Use a separate, authenticated maintainer session for stage inspection and approval. Keep credentials out of chat, inputs, arguments, files, logs, caches, and artifacts.

## Prepare and inspect archives

1. Run [`prepare`](#choose-a-workflow-run) on `main` for the release scope. For tooling, [review codegen](#prepare-a-separate-tooling-release) before packing.
2. Match the successful [run and attempt](https://docs.github.com/en/rest/actions/workflow-runs#get-a-workflow-run-attempt) to `release.yml` and the reviewed commit. Review the [jobs](https://docs.github.com/en/rest/actions/workflow-jobs#list-jobs-for-a-workflow-run-attempt), [skips](test/fixtures/README.md#interpret-skipped-checks), and warnings.
3. Record the [artifact ID, expiry, and digest](https://docs.github.com/en/rest/actions/artifacts#get-an-artifact) for `sdk-candidate`. All scopes use this name.
4. Download the ZIP by ID before expiry. Compare `shasum -a 256 sdk-candidate.zip` with GitHub’s digest before extraction.
5. Keep a separate copy with the [release record](#retain-the-release-record). Check the extracted files for secrets and personal data.

| Files | Expected contents |
| --- | --- |
| `preparation-run.txt`, `preparation-attempt.txt` | Run URL and attempt number. [Reruns keep the same run ID](https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables). |
| `source-repository.txt`, `source-commit.txt`, `scope.txt` | `agent-data/agent-data-js`, reviewed commit, and selected scope |
| `node-version.txt`, `npm-version.txt` | Node.js `22.23.4` and npm `10.9.9` |
| `*-pack.json`, `*.package.json`, `*.files.txt` | Matching name, version, dependencies, file list, sizes, and integrity for each archive |

Inspect the tarballs directly. Check public access, repository, entry points, declarations, licenses, notices, and README where applicable. Compare each archive byte for byte with an independent build of the same commit.

Record the build’s `umask`. A mask of `0077` can change packed file permissions from `0644` and `0755` to `0600` and `0700`.

Compare `tar -tvzf` listings if hashes differ. Resolve every difference before staging.

### Check an SDK candidate

Expect only the SDK tarball and its receipts. Use the version from the [SDK manifest](components/sdk/package.json). For a new SDK release, replace `0.3.0` in the SDK examples with the new version.

Run these checks in the extracted directory. Compare the SHA-256 with the [local SDK build](#build-the-sdk-locally).

```sh
shasum -a 256 --check SHA256SUMS
shasum -a 256 agent-data-sdk-0.3.0.tgz
shasum -a 512 agent-data-sdk-0.3.0.tgz
```

Install the tarball in a clean application outside the checkout. Check the lockfile, installed files, and [supported imports and compiler settings](COMPATIBILITY.md).

## Prepare a separate tooling release

Review the [codegen README](components/sdk-codegen/README.md) and installed CLI help before packing. The tooling build checks the published SDK archive against its verified SHA-256. Keep that SDK archive outside the tooling set.

Expect only these six tarballs. Check each [native package](components/sdk-codegen/native/REDISTRIBUTION.md) for its target platform, executable digest, and notices. Both Mac architectures use the same archive.

| Target or tool | Archive |
| --- | --- |
| `darwin` | `agent-data-oasdiff-darwin-1.41.0.tgz` |
| `linux-x64` | `agent-data-oasdiff-linux-x64-1.41.0.tgz` |
| `linux-arm64` | `agent-data-oasdiff-linux-arm64-1.41.0.tgz` |
| `win32-x64` | `agent-data-oasdiff-win32-x64-1.41.0.tgz` |
| `win32-arm64` | `agent-data-oasdiff-win32-arm64-1.41.0.tgz` |
| `codegen` | `agent-data-codegen-0.1.0.tgz` |

Match the five `@agent-data/oasdiff-*` names and exact versions to [codegen’s optional dependencies](components/sdk-codegen/package.json). Check that npm installs `@hey-api/openapi-ts@0.99.0` separately. Keep `LICENSE.hey-api` with the tool and each generated client.

### Reproduce the tooling checksums

Use a clean checkout of the reviewed commit in a private directory. Use absolute paths for these variables.

- Set `ARCHIVES` to the directory with the five [official archives](components/sdk-codegen/native/REDISTRIBUTION.md#package-a-selected-target).
- Set `REBUILT` to a new empty directory inside a private parent directory.
- Set `CANDIDATE` to the directory containing the extracted GitHub artifact files.

Check that `npm --version` reports `10.9.9`. Run this block from the repository root. The subshell limits `umask 0022` to this build.

```sh
(
  set -e
  umask 0022
  cd components/sdk-codegen
  for target in darwin linux-x64 linux-arm64 win32-x64 win32-arm64
  do
    node scripts/pack-native.mjs --archives "$ARCHIVES" --output "$REBUILT" --target "$target"
  done
  npm pack --ignore-scripts --json --pack-destination "$REBUILT"
)
```

Keep the packer’s diagnostic files private. Check both directories for the exact six filenames. Recreate `SHA256SUMS` in filename order and compare the lists byte for byte.

```sh
(
  set -e
  export LC_ALL=C
  cd "$REBUILT"
  shasum -a 256 ./*.tgz > reviewed.sha256
  cmp reviewed.sha256 "$CANDIDATE/SHA256SUMS"
  cd "$CANDIDATE"
  shasum -a 256 --check "$REBUILT/reviewed.sha256"
  shasum -a 256 "$REBUILT/reviewed.sha256"
)
```

Use the last digest as `tooling_sha256` only if all six checks pass. Keep the ZIP digest separate.

### Check all six targets

Review Linux, Windows, and macOS results for both x64 and arm64. Record the host, Node.js architecture, and any translation. Require six successes for each [tooling check](#choose-a-workflow-run) before continuing.

- `prepare` offers all five local archives as optional dependencies. The separate Linux test installs its comparator explicitly.
- `verify-public` uses the same codegen archive and lets npm select a published comparator.
- `verify-release` installs only the SDK and codegen directly from npm, then repeats installation with `npm ci`. Check the exact development dependency `@agent-data/codegen@0.1.0`.

For each target, compare both `verify-release` inspections with the reviewed archives. A successful job alone does not prove a match.

1. Check each reviewed `*-pack.json` receipt’s `integrity` against the archive’s SHA-512 in Base64.
2. In **Install through npm and check the package launcher**, find six `Tooling lock` lines after `npm install`.
3. In **Regenerate LinkedIn and adopt the reviewed Job Postings changes**, find six more after `npm ci`.
4. Match each `name@version` and full `sha512-` value to its receipt. Include all five comparators, even those for other targets.
5. Compare the installed executable’s SHA-256 with the reviewed binary. Record both comparisons. Stop if anything differs or is missing.

npm can report success even when an [optional dependency](https://docs.npmjs.com/cli/v10/configuring-npm/package-json/#optionaldependencies) is missing. Check the lockfile, installed package, executable digest, and both `diff` and `changelog` on each target.

Check that regeneration preserves edits. The Job Postings comparison must show two added HTTP `404` responses and the corresponding declaration change. Check that adoption writes exactly the previewed files.

Check the separate test without a comparator. Expect `unavailable` analysis and no findings. Keep private inputs off public runners.

## Build the SDK locally

Use Node.js `22.23.4` in a clean checkout of the same commit. Run this block from the repository root.

`npm exec` selects npm `10.9.9` for the enclosed shell. The tests and final pack use the same npm version.

```sh
npm exec --yes --package=npm@10.9.9 -- sh -ec '
  cd components/sdk
  npm ci --ignore-scripts --no-audit --no-fund
  npm run generate
  npm test
  npm pack --ignore-scripts --json
  shasum -a 256 agent-data-sdk-0.3.0.tgz
'
```

`npm test` builds the SDK before it runs the installed tests. These tests use npm’s `--prefer-offline` mode. Allow registry access for missing metadata or packages.

### Local tooling checks for contributors

These checks apply to the source-generation tool. Skip them for an SDK-only release.

1. [Build the SDK locally](#build-the-sdk-locally). Set `SDK_TARBALL` to the absolute path of `components/sdk/agent-data-sdk-0.3.0.tgz`.
2. [Package the native comparator](components/sdk-codegen/native/REDISTRIBUTION.md#package-a-selected-target) for your host.
3. Set `CODEGEN_NATIVE_TARBALL` to the absolute path of the resulting npm archive.

By default, `npm test` packs the checkout. To test an existing archive instead, export `CODEGEN_TARBALL` with its absolute path before running the block.

Run this block from the repository root.

```sh
export SDK_TARBALL CODEGEN_NATIVE_TARBALL
npm exec --yes --package=npm@10.9.9 -- sh -ec '
  cd components/sdk-codegen
  npm ci --ignore-scripts --omit=optional --no-audit --no-fund
  npm test
'
```

The tests install the tool with the SDK and comparator archives and replay saved API responses. Check the [supported settings](components/sdk-codegen/README.md#supported-settings) with strict TypeScript, `NodeNext`, and `skipLibCheck: false`. Check that TypeScript rejects misspelled options and invalid values.

Local builds do not produce npm provenance. Use the registry package for public installation instructions.

## Configure staging authority

Check authority for each selected name with the npm owner. Prefer a package-specific, stage-only [trusted publisher](https://docs.npmjs.com/trusted-publishers/#for-github-actions) through OpenID Connect (OIDC). Check the [publisher settings](#configure-future-sdk-releases) before preparation.

Use the workflow without a stored token for trusted publishing. SDK access does not establish tooling access.

### First release without a trusted publisher

[npm trust](https://docs.npmjs.com/cli/v11/commands/npm-trust/#prerequisites) requires an existing package. Use `first-tooling-stage` only if a [new name](https://github.blog/changelog/2026-10-02-npm-staged-publishing-now-supports-creating-new-packages/) requires temporary access. The job stops if the selected secret is missing, even with a matching trusted publisher.

For trusted publishing, [restore tokenless staging](#restore-tokenless-staging) before preparation. SDK staging already uses the job without an environment.

Use a separate [GitHub environment](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments#deployment-branches-and-tags) and a fresh token for each group.

| `stage_group` | Environment | Environment secret |
| --- | --- | --- |
| `native` | `npm-native-first-stage` | `NPM_NATIVE_FIRST_STAGE_TOKEN` |
| `codegen` | `npm-codegen-first-stage` | `NPM_CODEGEN_FIRST_STAGE_TOKEN` |

1. Restrict the selected environment to the `main` branch. Check [protection rules](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/control-deployments#using-environments-without-deployments) for compatibility with `deployment: false`.
2. Review workflows and pending jobs that can request the environment. Check that no repository or organization [secret](https://docs.github.com/en/actions/reference/security/secrets) shares the name.
3. Record the SDK’s versions, integrity, tags, and deprecation status. Include the same details for other packages within the grant.
4. After archive review, get the owner’s approval for the exact names, public placeholders, and submission window.

**Stop for separate approval if npm offers only the entire `@agent-data` scope.** A [stage-only token](https://docs.npmjs.com/about-access-tokens/#about-stage-only-tokens) can move tags and deprecate versions across its grant. This exposes the live SDK and any published comparators.

Have the owner [create a granular token](https://docs.npmjs.com/creating-and-viewing-access-tokens/#creating-granular-access-tokens-on-the-website) with **Read and write (stage only)** for the narrowest available grant. Select the shortest available expiry. Leave organization permissions and 2FA bypass off.

Enter the token directly into the selected environment secret. Only that group’s submission step receives it as `NODE_AUTH_TOKEN`. If setup stops, [remove temporary access immediately](#remove-temporary-access).

## Stage the inspected candidate

Check that `main` still matches the reviewed commit. Repeat preparation and review after any change, including a workflow edit, or if the artifact expires.

Supply these inputs for [`stage` and `verify-public`](#choose-a-workflow-run). Use the same preparation IDs and digests throughout a tooling release. Enter each SHA-256 as 64 lowercase hexadecimal characters without a prefix.

| Input | Value |
| --- | --- |
| `candidate_run_id` | Numeric ID from the preparation run URL |
| `candidate_run_attempt` | Attempt number from `preparation-attempt.txt` |
| `candidate_artifact_id` | Numeric ID of the reviewed `sdk-candidate` upload |
| `sdk_sha256` | SDK staging only. Use the independent SDK tarball digest. |
| `artifact_sha256` | Tooling only. Use the verified GitHub ZIP digest. |
| `tooling_sha256` | Tooling only. Use the [independent checksum list digest](#reproduce-the-tooling-checksums). |
| `verification_run_id`, `verification_run_attempt` | Codegen staging only. Use the successful `verify-public` run and attempt for this artifact. |
| `recovery_targets` | Leave empty except for [native recovery](#resolve-an-uncertain-submission). |

Before each submission, check npm’s queue, versions, tags, and permissions again. Check for competing runs, including [reruns](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs). Staging jobs share [one group](https://docs.github.com/en/actions/concepts/workflows-and-actions/concurrency) where a new job can replace a pending job.

1. Check authorization for the exact names, versions, public placeholders, and signing records.
2. Dispatch `stage` once. If GitHub requires environment review, approve only the selected run.
3. Record each [npm receipt](https://github.com/npm/cli/blob/ae0528e68635c6bb921f851e9e6700e583f217a6/lib/commands/publish.js#L196-L222) from the job summary. Keep both run identities, hashes, stage ID, signing link, and outcome.

The job checks the isolated npm CLI before the submission step. If the CLI fails to run or reports a version other than `11.21.3`, the job stops before submission.

The job isolates and rechecks each archive, then calls `npm stage publish` with public access, `latest`, and provenance. It disables lifecycle scripts and automatic retries. Native submissions follow the [target order](#prepare-a-separate-tooling-release) one at a time and stop at the first failure.

### Remove temporary access

**Remove access immediately after each attempt**, including setup failure, cancellation, or an uncertain result. Never wait for npm validation or approval.

1. [Revoke the token](https://docs.npmjs.com/revoking-access-tokens/) at npm. Remove the GitHub environment secret.
2. Check both removals and record their times. Revocation can take up to an hour.
3. Check for reruns and unexpected stages. Compare the SDK and every other affected package against the recorded registry state.
4. Stop on any discrepancy, leaked credential, or uncertain cleanup. Never reuse a token between groups.

Check logs and artifacts for accidental disclosure. Never copy raw npm output into the release record.

### Restore tokenless staging

After the last temporary group, restore tokenless staging. If codegen also needs temporary access, keep the reviewed workflow between groups without retaining any credentials.

Make both changes together in [release.yml](.github/workflows/release.yml).

1. Remove the `first-tooling-stage` job.
2. Restore the condition on the `stage` job to `if: inputs.operation == 'stage'`.

Without the second change, GitHub skips both tooling groups. Keep the signing commit for verification.

Recheck [trusted publisher settings](#configure-future-sdk-releases) for each name. Repeat preparation and review after any workflow change before another submission.

### Resolve an uncertain submission

**Stop after any failure, cancellation, or uncertain result.** [Signing can precede a failed upload](https://github.com/npm/cli/blob/ae0528e68635c6bb921f851e9e6700e583f217a6/workspaces/libnpmpublish/lib/publish.js#L45-L66). A failed job cannot establish which stages exist.

1. Reconcile every name against the run, signing records, npm queue, [pending downloads](#inspect-and-approve-pending-packages), published bytes, and tags.
2. Keep matching pending and published versions. Resolve any missing proof, access issue, or conflict before another dispatch.
3. For native recovery, select only versions absent from both the registry and the pending queue. Reuse the reviewed digests while the preparation remains valid.
4. Set `recovery_targets` to the missing names in `darwin,linux-x64,linux-arm64,win32-x64,win32-arm64` order, without spaces or duplicates. An empty field selects all five. After review, dispatch `stage` with `stage_group=native`.

Never rerun a submission automatically, reject the only pending version to free its name, or switch to direct publication.

A correction to published bytes requires a new version. Review dependent pins and repeat preparation.

## Inspect and approve pending packages

Check each submission with the authenticated maintainer CLI in a separate empty directory. Set `PACKAGE` to the full scoped name from the packed manifest. Set `STAGE_ID` to the UUID from the job summary.

```sh
node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" stage list "$PACKAGE"
node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" stage view "$STAGE_ID"
node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" stage download "$STAGE_ID"
```

1. Match the UUID, package, version, public access, `latest`, creation time, and SHA-1 against the reviewed submission.
2. Compare the downloaded archive byte for byte with the reviewed tarball.
3. Record the npm publisher separately from the GitHub signer. A token submission can show a user as publisher.
4. Follow the signing link to Sigstore. Match the workflow, commit, and available run details.
5. Record any signed subject fields unavailable until publication. [Check them after approval](#check-public-installation).
6. Wait for npm validation to finish in **Staged Packages**. Check cleanup and the exact pending UUID.

**Approval publishes the version.** For individual approval, use the verified stage ID and the interactive 2FA prompt.

```sh
node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" stage approve "$STAGE_ID"
```

If npm offers [batch approval](https://docs.npmjs.com/staged-publishing/#confirm-the-batch-action), select only the five verified native stages. Approve codegen separately.

Check each result because a batch can partially succeed. [Reconcile uncertain results](#resolve-an-uncertain-submission) before another action.

## Check public installation

Use npm `11.21.3` in a fresh shell and application outside the checkout. Start with an empty cache and no credentials, lockfile, aliases, or overrides. Set `RELEASE_TOOLS` to the [CLI directory](#use-release-tooling-without-changing-personal-defaults) in this shell.

```sh
export PATH="$RELEASE_TOOLS/node_modules/.bin:$PATH"
npm --version
npm config get registry
```

Check for `11.21.3` and `https://registry.npmjs.org/` before installation. Repeat the following check for each published package on a compatible host. Set `PACKAGE` and `VERSION` from its reviewed manifest.

```sh
npm view "$PACKAGE@$VERSION" version dist --json
npm view "$PACKAGE" dist-tags --json
npm install "$PACKAGE@$VERSION"
npm audit signatures --json --include-attestations
```

1. Check that `latest` resolves to the approved version. Match `dist.integrity`, `dist.shasum`, the lockfile, and installed files against the reviewed package.
2. Run `npm pack "$PACKAGE@$VERSION" --json` in a separate empty directory. Compare the registry tarball byte for byte with the reviewed archive.
3. Check the [signatures and provenance](#check-signatures-and-provenance).

After the individual package checks, test the release in a clean application.

- [Test the installed SDK](#test-the-installed-sdk) for an SDK release.
- After all five native packages pass, run `verify-public`. Check [all six targets](#check-all-six-targets) before staging codegen.
- After codegen passes, run `verify-release` on all six targets without direct comparator installs or file overrides. Test an edited client and an SDK-only application.

Stop on any discrepancy. Publish guides and release notes only after checking the instructions against the installed packages.

### Test the installed SDK

Run these checks in the clean application. The SDK’s `npm test` repacks the checkout. Get separate approval before paid requests.

1. Save the JavaScript from [**Check the installed SDK archive**](.github/workflows/release.yml) as `imports.mjs`. Run `node imports.mjs`. The `import` and `require()` exports must match by identity.
2. Save the [SDK README example](components/sdk/README.md#search-the-catalog) as `search.mts`. Stop before setting an API key or running `node search.mjs`.
3. Copy [`jobs-types.mts`](components/sdk/test/jobs-types.mts) into the application. The [local build](#build-the-sdk-locally) provides TypeScript `5.9.3` at `components/sdk/node_modules/.bin/tsc`. Check both files with [strict `NodeNext` settings](COMPATIBILITY.md#typescript) and `tsc --noEmit`.
4. Copy `cancelled-public-response.json` and `expired-queue-public-response.json` from the [jobs captures](components/sdk/test/fixtures/jobs-lifecycle/README.md) into `./fixtures/jobs-lifecycle/`.
5. Copy only the [wait test](components/sdk/test/jobs-consumer.test.mjs#L44-L63) into `replay.test.mjs`. Include the imports for `assert`, `readFile`, and `test`. Import `AgentData` from `@agent-data/sdk`.
6. Run `node --test replay.test.mjs`. Expect two local reads per capture and no network requests.

For each search, `getSearch` returns HTTP `200` and the recorded body. `waitForSearch` rejects with an `AgentDataError` of kind `operation` and the same search ID and body.

### Check signatures and provenance

An [audit](https://docs.npmjs.com/cli/v11/commands/npm-audit/#audit-signatures) can [succeed without package provenance](https://github.com/npm/cli/blob/ae0528e68635c6bb921f851e9e6700e583f217a6/lib/utils/verify-signatures.js#L337-L373). Require a successful exit, empty `missing` and `invalid` arrays, and a registry signature in `dist.signatures`.

1. Find the `verified` entry with the reviewed `name` and `version`. Require both the npm publish statement and SLSA provenance in its `attestationBundles`.
2. Base64-decode each `bundle.dsseEnvelope.payload`. Match both subjects to the package URL and the reviewed tarball’s hexadecimal SHA-512. For SDK `0.3.0`, expect `pkg:npm/%40agent-data/sdk@0.3.0`.
3. Check the [npm statement](https://github.com/npm/attestation/tree/main/specs/publish/v0.1) for the package name, version, and public registry.
4. Match the [provenance](https://github.com/npm/cli/blob/ae0528e68635c6bb921f851e9e6700e583f217a6/workspaces/libnpmpublish/lib/provenance.js#L21-L65) to the GitHub-hosted builder, `agent-data/agent-data-js`, `.github/workflows/release.yml`, `refs/heads/main`, and the signing commit.
5. Check the invocation URL against the **staging** run and attempt. The matching tarball digest links staging to the separate preparation run.
6. Match [npm’s public ledger link](https://docs.npmjs.com/viewing-package-provenance/) to the log index in the signing link. Compare the decoded provenance payload’s SHA-256 with the log’s payload hash.

## Configure future SDK releases

Check existing grants for each package before adding a [trusted publisher](https://docs.npmjs.com/trusted-publishers/#for-github-actions). A token submission does not establish that a future OIDC connection works.

For the workflow without a GitHub environment, use these settings in npm.

| Setting | Value |
| --- | --- |
| Organization and repository | `agent-data` and `agent-data-js` |
| Workflow filename | `release.yml` |
| Environment | Leave blank. |
| Allowed actions | Stage only. Leave direct publication and tag management off. |

Create a new connection only when the next real release can meet npm’s [two-day validation window](https://docs.npmjs.com/trusted-publishers/#trusted-publisher-configuration-expiry). Check validation in npm after staging and after approval. Never publish a test version for validation.

## Retain the release record

Keep the following evidence with each release.

- Archives, manifests, file lists, sizes, hashes, source revision, tool versions, and installed package results.
- Preparation, verification, and staging URLs, attempts, artifact ID, expiry, stage ID, signing evidence, and cleanup times.
- Approval outcomes, errors without sensitive details, registry metadata, and signature checks.
- Native binary identities and results for each target in a tooling release.

## Platform contracts

- [npm exec](https://docs.npmjs.com/cli/v10/commands/npm-exec/#description) adds the selected CLI to the command’s `PATH`. [npm scripts](https://docs.npmjs.com/cli/v10/commands/npm-run-script/#description) inherit that path.
- [npm configuration](https://docs.npmjs.com/cli/v10/using-npm/config/#prefer-offline) defines cache reuse and retrieval of missing data. [npm ci](https://docs.npmjs.com/cli/v10/commands/npm-ci/) installs the locked source tree. npm still resolves dependencies that `--omit=optional` excludes from disk.
- [npm staged publishing](https://docs.npmjs.com/staged-publishing/) defines placeholders and 2FA approval. [Stage commands](https://docs.npmjs.com/cli/v11/commands/npm-stage/) cover inspection and immutable tags.
- [npm 11.21.3](https://github.com/npm/cli/blob/ae0528e68635c6bb921f851e9e6700e583f217a6/lib/commands/publish.js) stages the reviewed file without rebuilding it. [Publication](https://docs.npmjs.com/cli/v11/commands/npm-publish/) makes the version immutable.
- [npm provenance](https://docs.npmjs.com/generating-provenance-statements/) requires a supported runner and matching source. [npm pack](https://docs.npmjs.com/cli/v11/commands/npm-pack/) supplies archive inventories and integrity.
- [Manual dispatch](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch) uses the selected ref. [GitHub’s security guidance](https://docs.github.com/en/actions/reference/security/secure-use) covers scoped permissions and pinned actions.

Return to [contributing](CONTRIBUTING.md) for source and development instructions.
