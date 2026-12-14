# Regenerate the platform client

The [generation script](../../components/sdk/scripts/generate.mjs) reads [`openapi.json`](openapi.json) to create the platform client in `components/sdk/src/generated`. The [snapshot record](provenance.json) identifies the contract by its SHA-256 digest and records the generator settings.

Follow the [SDK build and test instructions](../../CONTRIBUTING.md#work-on-the-sdk) from the repository root. The [lockfile](../../components/sdk/package-lock.json) pins the build tools.

Regeneration uses the saved contract even if the live service changes. The service’s contract generator and its revision history remain private.
