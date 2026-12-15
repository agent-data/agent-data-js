# Contributing

Use [GitHub Issues](https://github.com/agent-data/agent-data-js/issues) for bugs, feature requests, and documentation corrections. Follow the [security policy](SECURITY.md) to report a vulnerability privately.

## Report a problem

Include your SDK version, runtime, and compiler, where relevant. Describe what you expected and what happened. A small example helps maintainers reproduce the problem.

Include useful error codes and request IDs. Remove API keys, authorization headers, and personal records before sharing anything.

For documentation corrections, include the page URL and the instruction that needs correction. The maintainer coordinates updates to the documentation site.

## Work on the SDK

For development, use Node.js 22.18.0 or later, npm, and a POSIX shell (`sh`). See [compatibility](COMPATIBILITY.md) for application requirements.

Run this block from the repository root. It selects [npm 10.9.9](RELEASING.md#use-release-tooling-without-changing-personal-defaults) for every command inside the shell.

```sh
npm exec --yes --package=npm@10.9.9 -- sh -ec '
  cd components/sdk
  npm ci
  npm run generate
  npm test
'
```

This installs the dependencies and regenerates the platform client from the [OpenAPI snapshot](contracts/platform/README.md). `npm test` builds the SDK, installs local packages in fresh projects, and tests their public interfaces.

Allow registry access for packages or metadata missing from npm’s cache. Tests replay [saved responses](test/fixtures/README.md) to check SDK behavior. They do not check the live service.

Report skipped checks separately. Some tests need private inputs that the public repository excludes.

## Change generated code

Edit the SDK in `components/sdk`. For changes under `src/generated`, update the generation settings or platform contract first, then rerun the commands above. Regeneration overwrites manual edits to generated files.

Keep the contract and its [snapshot record](contracts/platform/provenance.json) together. If the service contract looks wrong, open an issue with the affected operation and a redacted example.

## Work on the source-generation tool

The [source-generation tool](components/sdk-codegen/README.md) has its own dependencies. Use Node.js 22.18.0 or later and npm 10.9.9 for development.

Keep credentials and private records out of commits, CI artifacts, and support uploads. Git ignore rules do not affect files Git already tracks.

Install the dependencies from `components/sdk-codegen`.

```sh
npm exec --yes --package=npm@10.9.9 -- npm ci --ignore-scripts --omit=optional
```

Follow the [local tooling checks](RELEASING.md#local-tooling-checks-for-contributors) to test with the SDK and native comparator packages.

## Submit a change

Open a pull request in this repository. Explain what developers can do with the change, what you tested, and which checks you skipped.

Update the README and release notes when public behavior changes. Follow the [maintenance policy](COMPATIBILITY.md#maintenance) for runtime and type changes.

Link any required updates to the [SDK guides](https://docs.agent-data.dev/integrations/typescript/) in your pull request. Maintainers follow the [release procedure](RELEASING.md) to publish packages and documentation.
