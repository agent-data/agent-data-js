# Regenerate the platform client

The generator reads [`openapi.json`](openapi.json) to create the platform client in `components/sdk/src/generated`. The [snapshot record](provenance.json) identifies the contract by its SHA-256 digest and records the generator settings.

Follow the [SDK build and test instructions](../../CONTRIBUTING.md#work-on-the-sdk) from the repository root. The lockfile selects Hey API 0.99.0 and TypeScript 5.9.3.

[Hey API’s configuration](https://heyapi.dev/openapi-ts/configuration) lets the generator read a local file. Keeping the contract separate from generation follows [Octokit’s approach](https://github.com/octokit/openapi-types.ts/blob/main/scripts/download.js).

Regeneration uses the saved contract even if the live service changes. The service’s contract generator and its revision history remain private.
