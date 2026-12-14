# Release SDK packages

Use the manual [release workflow](.github/workflows/release.yml) to prepare `@agent-data/sdk@0.3.0`. This first release includes only the SDK. The [source-generation tool and native packages](#prepare-a-separate-tooling-release) follow separately.

| Step | What happens |
| --- | --- |
| Prepare | GitHub Actions builds and tests the package and saves an archive for review. |
| Stage | npm holds the candidate for approval. **For a new package, npm immediately publishes a `0.0.0-stage` placeholder.** |
| Approve | A maintainer approves the release with two-factor authentication (2FA). npm publishes the candidate version. |

Get approval for the public placeholder and signing record before staging. You cannot reuse a published version.

## Check release prerequisites

1. Check that the [SDK manifest](components/sdk/package.json) points to `agent-data/agent-data-js`. Review [the workflow](.github/workflows/release.yml) on public `main`.
2. Check publish access under `@agent-data`, 2FA, and the public registry (`https://registry.npmjs.org/`). Check for a scope override.
3. Review versions, tags, pending stages, and all trusted publishers with the package owner. [Choose the staging method](#configure-staging-authority) before preparation.
4. Resolve any name or version conflict with [npm Support](https://www.npmjs.com/support). A public 404 cannot establish availability.

Treat workflow summaries, logs, and artifacts as public. Check the source, documentation, and local archive for secrets and personal data before upload.

Before announcing the repository, check [GitHub Issues](https://github.com/agent-data/agent-data-js/issues) and the [private reporting form](https://github.com/agent-data/agent-data-js/security). Check that the security maintainer has access and receives notifications.

## Use release tooling without changing personal defaults

The workflow uses Node.js `22.23.4`. Each job installs its npm version in a temporary directory.

| Task | npm version |
| --- | --- |
| Prepare and test archives | `10.9.9` |
| Stage and review packages | `11.21.3` |

[npm 11 can reject lockfiles with unpublished optional dependencies](https://github.com/npm/cli/issues/10193). This affects the source-generation tool. Keep its package names and lockfile intact, and check the upstream fix before changing the preparation version.

For local commands, use a POSIX shell with Node.js, npm, `tar`, and `shasum`. The [local SDK build](#build-the-sdk-locally) needs only the preparation tools.

Set `RELEASE_TOOLS` to the absolute path of a private directory for the staging CLI. Use Node.js `22.14.0` or newer for staged publishing.

```sh
mkdir -p "$RELEASE_TOOLS"
npm install --prefix "$RELEASE_TOOLS" --ignore-scripts --no-audit --no-fund npm@11.21.3
node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" --version
```

Check that the CLI reports `11.21.3`. Use a separate, authenticated maintainer session for stage inspection and approval. Keep the staging token out of chat, inputs, arguments, files, logs, caches, and artifacts.

## Prepare and inspect archives

1. Select **Prepare or stage SDK packages** in GitHub Actions. Check that `main` points to the reviewed commit. Run it on `main` with `operation=prepare` and `scope=sdk`.
2. Check the successful [run and attempt](https://docs.github.com/en/rest/actions/workflow-runs#get-a-workflow-run-attempt) against that commit. Review the installed tests, [skips](test/fixtures/README.md#interpret-skipped-checks), and warnings.
3. Record the [artifact ID, expiry, and digest](https://docs.github.com/en/rest/actions/artifacts#get-an-artifact) for `sdk-candidate` from that attempt.
4. Download the ZIP by ID before expiry. Compare `shasum -a 256 sdk-candidate.zip` with GitHub’s digest before extraction.

Check the extracted files against the run and the [independent build](#build-the-sdk-locally).

| Files | Expected contents |
| --- | --- |
| `preparation-run.txt`, `preparation-attempt.txt` | Run URL and attempt number. [Reruns keep the same run ID](https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables). |
| `source-repository.txt`, `source-commit.txt`, `scope.txt` | `agent-data/agent-data-js`, the reviewed commit, and `sdk`. |
| `node-version.txt`, `npm-version.txt` | Node.js `22.23.4` and npm `10.9.9`. |
| `agent-data-sdk-0.3.0.tgz` | One npm archive with public access, matching repository, entry points, declarations, licenses, notices, and README. |
| `sdk-pack.json`, `*.package.json`, `*.files.txt` | Matching name, version, dependencies, file list, sizes, and integrity. |

Run these checks inside the extracted directory. The included `SHA256SUMS` alone cannot establish which bytes you reviewed.

```sh
shasum -a 256 --check SHA256SUMS
shasum -a 256 agent-data-sdk-0.3.0.tgz
shasum -a 512 agent-data-sdk-0.3.0.tgz
```

Compare the tarball byte for byte with the independent build. If hashes differ, inspect file modes with `tar -tvzf agent-data-sdk-0.3.0.tgz` on each archive. Resolve every difference before staging.

Check the extracted files for secrets and personal data. Install the tarball in a clean application outside the checkout. Check the lockfile, installed files, and [supported imports and compiler settings](COMPATIBILITY.md).

Review the exact archive before authorizing staging.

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

Use npm’s [trusted publishing](https://docs.npmjs.com/trusted-publishers/#for-github-actions) with OpenID Connect (OIDC) when the SDK has a matching stage-only grant. Check all [publisher settings](#configure-future-sdk-releases) in npm.

For OIDC, restore the workflow without a stored npm token if `main` still uses `npm-sdk-first-stage`. The temporary job stops before npm can try OIDC if the secret is missing.

Review the OIDC-only workflow on `main`. [Prepare a fresh SDK archive](#prepare-and-inspect-archives) from that commit.

### First release without a trusted publisher

For a [new package](https://blog.github.com/changelog/2026-10-02-npm-staged-publishing-now-supports-creating-new-packages/), use temporary access only if the reviewed staging job specifies `npm-sdk-first-stage`. Get approval for the exact grant and one submission. A [stage-only token](https://docs.npmjs.com/about-access-tokens/#about-stage-only-tokens) remains reusable and can move tags and deprecate versions within its grant.

1. Restrict the [GitHub environment](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments#deployment-branches-and-tags) to the `main` branch. Check for [incompatible custom protection rules](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/control-deployments#using-environments-without-deployments) because the job uses `deployment: false`.
2. Check workflows and pending jobs that can request this environment. Resolve [conflicting secrets](https://docs.github.com/en/actions/reference/security/secrets) named `NPM_SDK_FIRST_STAGE_TOKEN` at repository and organization levels.
3. After archive review, [configure a granular npm token](https://docs.npmjs.com/creating-and-viewing-access-tokens/#creating-granular-access-tokens-on-the-website) with **Read and write (stage only)** for `@agent-data/sdk`. If only the `@agent-data` scope is available, stop for separate approval before creation.
4. Select the shortest available expiry, at least one day. Leave organization permissions and 2FA bypass off.
5. Create the token. Enter it directly into the environment secret `NPM_SDK_FIRST_STAGE_TOKEN`. Only the submission step receives it as `NODE_AUTH_TOKEN`.

A missing secret stops submission. If setup stops, [remove temporary access immediately](#remove-temporary-access).

## Stage the inspected candidate

Check that `main` still matches the preparation commit. If it changes, remove any temporary access. Repeat preparation and review even for a workflow-only edit.

Check the npm queue and pending or running GitHub jobs for a competing submission. A new job can [replace a pending job](https://docs.github.com/en/actions/concepts/workflows-and-actions/concurrency).

Run **Prepare or stage SDK packages** once on `main` with these inputs.

| Input | Value |
| --- | --- |
| `operation` | `stage` |
| `scope` | `sdk` |
| `candidate_run_id` | Numeric ID from the preparation run URL |
| `candidate_run_attempt` | Attempt number from `preparation-attempt.txt` |
| `candidate_artifact_id` | Numeric ID of the reviewed `sdk-candidate` upload |
| `sdk_sha256` | Independently verified tarball SHA-256, 64 lowercase hexadecimal characters. Exclude the ZIP digest. |

Check the dispatch inputs and commit. If GitHub requires environment review, approve only this job. The workflow signs and submits the verified SDK tarball with `npm stage publish`, public access, and the `latest` tag.

Record the stage ID and signing link from the job summary. A missing signing link means the submission is uncertain. Check logs and artifacts for accidental disclosure without copying raw npm output.

### Remove temporary access

**Clean up on every outcome**, including setup failure, cancellation, or an uncertain result. Do not wait for npm scanning or approval.

1. [Revoke the token](https://docs.npmjs.com/revoking-access-tokens/) immediately. Remove the GitHub environment secret.
2. Check both removals. Record their times. Revocation can take up to an hour.
3. Restore the OIDC-only workflow. Keep the original signing commit for verification.
4. Check for [reruns of that revision](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs), unexpected stages, and tag changes.

### Resolve an uncertain submission

Stop on a missing credential, conflicting bytes, exposed secret, incomplete cleanup, or missing signing evidence. [Signing can precede a failed upload](https://github.com/npm/cli/blob/ae0528e68635c6bb921f851e9e6700e583f217a6/workspaces/libnpmpublish/lib/publish.js#L45-L66).

Check the run, signing log, pending queue, downloads, versions, and tags before considering another attempt. Never rerun automatically, reject the only pending version to free its name, or switch to direct publication.

## Inspect and approve pending packages

Set `STAGE_ID` to the UUID from the job summary. Use the authenticated maintainer CLI in an empty directory.

```sh
node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" stage list @agent-data/sdk
node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" stage view "$STAGE_ID"
node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" stage download "$STAGE_ID"
```

1. Match the UUID, `@agent-data/sdk@0.3.0`, public access, `latest`, creation time, and SHA-1 against the reviewed submission.
2. Compare the downloaded archive byte for byte with the approved tarball.
3. Record the npm publisher separately from the GitHub signer. A token submission can show a user as publisher.
4. Follow the signing link to Sigstore. Match the workflow, commit, and available run details.
5. Record any signed subject fields unavailable until publication. [Check them after approval](#check-public-installation).
6. Wait for npm validation to finish in **Staged Packages**. Check cleanup and the exact pending UUID.

**Approval publishes the SDK.** Approve only this version with the interactive 2FA prompt.

```sh
node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" stage approve "$STAGE_ID"
```

If approval is uncertain, inspect npm history, the queue, versions, and tags before any further action.

## Check public installation

Use npm `11.21.3` in a fresh shell and application outside the checkout. Start with an empty cache and no credentials, lockfile, aliases, or overrides. Set `RELEASE_TOOLS` to the [CLI directory](#use-release-tooling-without-changing-personal-defaults) in this shell.

```sh
export PATH="$RELEASE_TOOLS/node_modules/.bin:$PATH"
npm --version
npm config get registry
```

Check for `11.21.3` and `https://registry.npmjs.org/` before installation.

```sh
npm view @agent-data/sdk@0.3.0 version dist --json
npm view @agent-data/sdk dist-tags --json
npm install @agent-data/sdk@0.3.0
npm audit signatures --json --include-attestations
```

1. Check that `latest` resolves to `0.3.0`. Match `dist.integrity`, `dist.shasum`, the lockfile, and installed files against the reviewed package.
2. Run `npm pack @agent-data/sdk@0.3.0 --json` in a separate empty directory. Compare the registry tarball byte for byte with the reviewed archive.
3. Check the [signatures and provenance](#check-signatures-and-provenance).
4. [Test the installed SDK](#test-the-installed-sdk) in the application that installed the registry package.

Stop on any discrepancy. Publish a new version for changes to the released package. Publish only guides and release notes for verified, installable versions.

### Test the installed SDK

Run these checks in the clean application. The SDK’s `npm test` repacks the checkout. Get separate approval before paid requests.

1. Save the workflow’s [import check](.github/workflows/release.yml#L70-L77) as `imports.mjs`. Run `node imports.mjs`. The `import` and `require()` exports must match by identity.
2. Save the [SDK README example](components/sdk/README.md#search-the-catalog) as `search.mts`. Stop before setting an API key or running `node search.mjs`.
3. Copy [`jobs-types.mts`](components/sdk/test/jobs-types.mts) into the application. The [local build](#build-the-sdk-locally) provides TypeScript `5.9.3` at `components/sdk/node_modules/.bin/tsc`. Check both files with [strict `NodeNext` settings](COMPATIBILITY.md#typescript) and `tsc --noEmit`.
4. Copy `cancelled-public-response.json` and `expired-queue-public-response.json` from the [jobs captures](components/sdk/test/fixtures/jobs-lifecycle/README.md) into `./fixtures/jobs-lifecycle/`.
5. Copy only the [wait test](components/sdk/test/jobs-consumer.test.mjs#L44-L63) into `replay.test.mjs`. Include the imports for `assert`, `readFile`, and `test`. Import `AgentData` from `@agent-data/sdk`.
6. Run `node --test replay.test.mjs`. Expect two local reads per capture and no network requests.

For each search, `getSearch` returns HTTP `200` and the recorded body. `waitForSearch` rejects with an `AgentDataError` of kind `operation` and the same search ID and body.

### Check signatures and provenance

An [audit](https://docs.npmjs.com/cli/v11/commands/npm-audit/#audit-signatures) can [succeed without SDK provenance](https://github.com/npm/cli/blob/ae0528e68635c6bb921f851e9e6700e583f217a6/lib/utils/verify-signatures.js#L337-L373). Require a successful exit, empty `missing` and `invalid` arrays, and an SDK signature in `dist.signatures`.

1. Find the `verified` entry with `name` set to `@agent-data/sdk` and `version` set to `0.3.0`. Require both the npm publish statement and SLSA provenance in its `attestationBundles`.
2. Base64-decode each `bundle.dsseEnvelope.payload`. Match both subjects to `pkg:npm/%40agent-data/sdk@0.3.0` and the reviewed tarball’s hexadecimal SHA-512.
3. Check the [npm statement](https://github.com/npm/attestation/tree/main/specs/publish/v0.1) for the SDK name, version, and public registry.
4. Match the [provenance](https://github.com/npm/cli/blob/ae0528e68635c6bb921f851e9e6700e583f217a6/workspaces/libnpmpublish/lib/provenance.js#L21-L65) to the GitHub-hosted builder, `agent-data/agent-data-js`, `.github/workflows/release.yml`, `refs/heads/main`, and the signing commit.
5. Check the invocation URL against the **staging** run and attempt. The matching tarball digest links staging to the separate preparation run.
6. Match [npm’s public ledger link](https://docs.npmjs.com/viewing-package-provenance/) to the log index in the signing link. Compare the decoded provenance payload’s SHA-256 with the log’s payload hash.

## Configure future SDK releases

Check existing grants before adding a [trusted publisher](https://docs.npmjs.com/trusted-publishers/#for-github-actions). A token submission does not establish that a future OIDC connection works.

For the workflow without a GitHub environment, use these settings in npm.

| Setting | Value |
| --- | --- |
| Organization and repository | `agent-data` and `agent-data-js` |
| Workflow filename | `release.yml` |
| Environment | Leave blank. |
| Allowed actions | Stage only. Leave direct publication and tag management off. |

Create a new connection only when the next real release can meet npm’s [two-day validation window](https://docs.npmjs.com/trusted-publishers/#trusted-publisher-configuration-expiry). Check validation in npm after staging and after approval. Never publish a test version for validation.

## Prepare a separate tooling release

`scope=all` prepares all seven packages, including the SDK. The staging job cannot submit tooling.

Before releasing tooling, check that the selection excludes the published SDK. Review each package’s permissions separately. Never reuse the SDK token.

| Package | Version | Publication dependency |
| --- | --- | --- |
| `@agent-data/oasdiff-darwin` | `1.41.0` | None within this release |
| `@agent-data/oasdiff-linux-x64` | `1.41.0` | None within this release |
| `@agent-data/oasdiff-linux-arm64` | `1.41.0` | None within this release |
| `@agent-data/oasdiff-win32-x64` | `1.41.0` | None within this release |
| `@agent-data/oasdiff-win32-arm64` | `1.41.0` | None within this release |
| `@agent-data/codegen` | `0.1.0` | Check the SDK and all five native versions first |

The current `scope=all` run downloads about 41 MB of comparator archives plus npm dependencies. It packs the native distributions and tests codegen on Linux x64.

Check [native notices and execution](components/sdk-codegen/native/REDISTRIBUTION.md) on each advertised target. Inspect the tool archive for declarations and notices. Check that npm installs the pinned generator separately.

Compare the generated files before and after an update. Keep `LICENSE.hey-api` with the tool and each generated client.

Test all six targets before staging. Publish the five native packages first. Check those packages and the SDK in the registry before approving codegen.

Repeat the installed update workflow from npm on each advertised target. Publish the tooling guide and release notes after those checks pass.

## Retain the release record

Keep the following evidence with each release.

- Archives, manifests, file lists, sizes, hashes, source revision, tool versions, and installed package results.
- Preparation and staging URLs, attempts, artifact ID, expiry, stage ID, signing evidence, and cleanup times.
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
