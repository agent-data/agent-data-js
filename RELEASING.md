# Release SDK packages

Use the manual [release workflow](.github/workflows/release.yml) to prepare `@agent-data/sdk@0.3.0`. This first release includes only the SDK. The [source-generation tool and native packages](#prepare-a-separate-tooling-release) follow separately.

| Step | What happens |
| --- | --- |
| Prepare | GitHub Actions builds and tests the package and saves an archive for review. |
| Stage | npm holds the candidate for approval. **For a new package, npm immediately publishes a `0.0.0-stage` placeholder.** |
| Approve | A maintainer approves the release with two-factor authentication (2FA). npm publishes the candidate version. |

Get approval before creating a public placeholder. Once npm publishes a version, you cannot reuse that version number.

## Check release prerequisites

- Check that the package metadata points to `agent-data/agent-data-js` and that the public repository’s default branch contains the workflow.
- Check who can download the workflow artifacts before starting a run.
- Check that the release account can publish under `@agent-data` and has 2FA enabled. Check published versions and pending stages.
- Review the source, package contents, and documentation before publication.

Before announcing the repository, check [GitHub Issues](https://github.com/agent-data/agent-data-js/issues) and the [private reporting form](https://github.com/agent-data/agent-data-js/security). Check that the security maintainer has access and receives notifications. Adding `SECURITY.md` alone does not enable private reporting.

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

Check that the CLI reports `11.21.3`. Sign in yourself through this CLI’s interactive flow. Keep tokens, passwords, and one-time codes out of command arguments, chat, and release artifacts.

## Prepare and inspect archives

In GitHub Actions, select **Prepare or stage SDK packages**. Choose the reviewed branch or tag. Run the workflow with `operation=prepare` and `scope=sdk`.

Preparation builds and packs the SDK, checks installed imports and declarations, and runs tests with saved inputs. Review the test results and any skips. Replaying a response only checks how the SDK handles that response.

Open the `sdk-candidate` artifact and check its contents.

| File | What to check |
| --- | --- |
| `agent-data-sdk-0.3.0.tgz` | The only npm archive for this release. Inspect entry points, declarations, licenses, notices, and documentation links. |
| `sdk-pack.json`, `*.package.json`, `*.files.txt` | Check the package name, version, dependencies, and complete file list. |
| `SHA256SUMS` | Compare the archive digest with an independent local build. |
| `source-repository.txt`, `source-commit.txt`, `scope.txt` | Check the repository, commit, and `sdk` scope. |
| `node-version.txt`, `npm-version.txt`, `preparation-run.txt` | Check the tool versions and preparation run URL. |

Download the preparation artifact before it expires. Check the archive hash from the downloaded directory.

```sh
shasum -a 256 --check SHA256SUMS
```

GitHub’s artifact digest identifies the uploaded bundle. `SHA256SUMS` identifies the npm archive. Compare its hash with the independent local build.

Record the source commit, preparation run ID and attempt, artifact ID, and both digests. Resolve any differences before staging.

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

Trusted publishing lets GitHub Actions prove its identity to npm without a stored publishing token. The workflow can request staging. A maintainer approves the release separately.

For a new package, start with [first-time staging](#bootstrap-a-package-that-does-not-exist). For an existing package, grant the workflow permission to stage the SDK.

```sh
node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" trust github @agent-data/sdk \
  --repository agent-data/agent-data-js \
  --file release.yml \
  --allow-stage-publish
```

Check the repository, workflow filename, and permissions in npm. The workflow does not need direct publication or dist-tag permissions.

npm requires a first successful publish within its [two-day validation window](https://docs.npmjs.com/trusted-publishers/#trusted-publisher-configuration-expiry). Check the status in npm during staging and after approval. A successful stage alone does not establish validation.

### Bootstrap a package that does not exist

npm requires an existing package for trusted publishing. Check whether the public placeholder permits stage-only trust for this account before relying on the hosted workflow.

1. Get explicit approval for staging and the public placeholder.
2. Stage the reviewed hosted archive with the maintainer’s authenticated session.
3. Record the stage ID and inspect the placeholder.
4. Check that npm accepts [stage-only trust](#configure-staging-authority) for `release.yml`.
5. Reject the maintainer’s pending stage with interactive 2FA.
6. [Stage the unchanged archive](#stage-the-inspected-candidate) from the reviewed preparation run through Actions.
7. Inspect the new stage and compare its download with the reviewed archive before approval.

A pending stage reserves its package version. The hosted staging operation reuses the selected preparation archive without rebuilding it.

If the placeholder does not permit trust setup for the actual account, stop and record the npm error. Resolve that account requirement before changing the release design.

## Stage the inspected candidate

**Staging ignores `scope`.** The workflow downloads `sdk-candidate` from the selected run and checks the repository, commit, and archive hashes. It stages every matching SDK, comparator, and codegen archive in that artifact.

1. Check that the preparation run contains only the reviewed SDK archive.
2. After staging approval, select the branch or tag that points to the preparation commit.
3. Run `release.yml` with `operation=stage` and `candidate_run_id` set to the preparation run ID.

The workflow runs `npm stage publish` with public access and the `latest` tag. It requests provenance, which connects the package to its source and workflow.

The job retains npm's JSON responses in `npm-stage-results`, including stage IDs. If a later package fails, earlier stages remain pending. Inspect that partial state before retrying.

Start one release at a time. GitHub queues staging runs, but each npm submission can succeed or fail independently.

## Inspect and approve pending packages

Set `STAGE_ID` to the ID from the hosted staging operation. Use the maintainer’s authenticated release CLI. The workflow’s temporary identity cannot inspect, download, approve, or reject a stage.

```sh
node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" stage list @agent-data/sdk
node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" stage view "$STAGE_ID"
node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" stage download "$STAGE_ID"
```

Compare the download’s SHA-256 digest with the reviewed archive. Check the package name, version, distribution tag (`latest`), publisher, contents, and available provenance information.

**Approval publishes the package.** After the release review, approve only the SDK stage and complete npm’s 2FA prompt.

```sh
node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" stage approve "$STAGE_ID"
```

To discard an incorrect stage, run `node "$RELEASE_TOOLS/node_modules/npm/bin/npm-cli.js" stage reject "$STAGE_ID"` and complete the 2FA prompt.

Changing a staged tag requires rejection and a new stage. Repack and recheck if packaged contents change.

## Check public installation

Use a clean npm environment without credentials to read the public metadata. Compare `dist.integrity` and `dist.shasum` with the approved candidate. Check the attestation against the hosted staging run and source commit.

```sh
npm view @agent-data/sdk@0.3.0 version dist --json
npm view @agent-data/sdk dist-tags --json
```

In a new, empty directory outside the SDK checkout, install the SDK from the registry. Keep the same clean environment and avoid local aliases or archive overrides.

```sh
npm install @agent-data/sdk@0.3.0
npm audit signatures
```

Check that the lockfile resolves `@agent-data/sdk@0.3.0` with the reviewed integrity value. Check the registry signature and provenance attestation. Repeat the import, declaration, and retained-data checks against the registry package.

npm prevents reuse of a published version. If a release fails partway through, check each package’s registry state before retrying. Publish a new version for any corrections.

After installation passes, check the public links for the SDK, support channels, and compatibility policy. Publish only the guides and release notes for verified, installable versions.

Get separate approval for paid service or model tests. Packaging, metadata checks, and retained-response tests do not need such calls.

## Prepare a separate tooling release

`scope=all` prepares all seven packages, including the SDK. Do not stage that artifact once the SDK version is already published. The workflow has no tooling-only selection.

Before staging the tools, check that the selected artifact excludes the published SDK. The required set contains five native comparators and the source-generation tool.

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

Publish all five native packages first. Batch approvals have independent outcomes. Check the SDK and all five native versions in the registry before approving codegen.

Test the installed tool with its native dependencies on each advertised target. Publish the tooling guide and release notes after those checks pass.

## Retain the release record

Keep the following evidence with each release.

- The exact archives, file lists, hashes, source revision, tool versions, preparation URL, and installed package results.
- Stage IDs, approval outcomes, public metadata, and registry checks.
- For tooling releases, native binary identities and test results for each target.

Check the actual provenance attestation after approval. It identifies the hosted staging workflow and source revision. Keep the preparation run URL separately to identify the build.

## Platform contracts

- [npm exec](https://docs.npmjs.com/cli/v10/commands/npm-exec/#description) adds the selected CLI to the command’s `PATH`. [npm scripts](https://docs.npmjs.com/cli/v10/commands/npm-run-script/#description) inherit that path.
- [npm configuration](https://docs.npmjs.com/cli/v10/using-npm/config/#prefer-offline) defines cache reuse and retrieval of missing data. [npm ci](https://docs.npmjs.com/cli/v10/commands/npm-ci/) installs the locked source tree. npm still resolves dependencies that `--omit=optional` excludes from disk.
- [npm issue 10193](https://github.com/npm/cli/issues/10193) records the npm 11 first-publication regression.
- [npm staged publishing](https://docs.npmjs.com/staged-publishing/) defines placeholders, 2FA approval, and independent batch outcomes.
- [npm 11 stage commands](https://docs.npmjs.com/cli/v11/commands/npm-stage/) define stage identity, download, tag, and rejection behavior.
- [npm trust](https://docs.npmjs.com/cli/v11/commands/npm-trust/) defines existing-package and permission prerequisites. [Trusted publishing](https://docs.npmjs.com/trusted-publishers/) owns current provider and expiry requirements.
- [npm 11.21.3 publishing source](https://github.com/npm/cli/blob/ae0528e68635c6bb921f851e9e6700e583f217a6/lib/commands/publish.js) preserves file-argument archive bytes and returns stage IDs in JSON. Directory publication can run lifecycle scripts. This workflow stages files.
- [npm publication](https://docs.npmjs.com/cli/v11/commands/npm-publish/) defines version immutability. [npm audit signatures](https://docs.npmjs.com/cli/v11/commands/npm-audit/#audit-signatures) checks registry signatures and provenance attestations.
- [npm provenance](https://docs.npmjs.com/generating-provenance-statements/) defines hosted/public-source requirements. [npm pack](https://docs.npmjs.com/cli/v11/commands/npm-pack/) supplies archive inventories and integrity.
- [Manual Actions dispatch](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch), [workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax), and [artifact delivery](https://docs.github.com/en/actions/tutorials/store-and-share-data) define inputs, permissions, concurrency, and artifact retention/integrity behavior.
- [GitHub action security guidance](https://docs.github.com/en/actions/reference/security/secure-use) supports scoped job permissions and pinned action identities. The workflow uses native Actions artifacts.

Return to [contributing](CONTRIBUTING.md) for source and development instructions.
