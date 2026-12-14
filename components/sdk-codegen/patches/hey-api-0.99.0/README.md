# Hey API 0.99.0 declaration patch

This directory contains the inputs and outputs for the TypeScript declarations in `@hey-api/openapi-ts` 0.99.0 and `@hey-api/shared` 0.5.0. Follow [Maintain configuration types](../../CONFIGURATION-TYPES.md) to prepare a checkout, reproduce the files, or replace the patch.

## Check the inputs

[`contributor.patch`](contributor.patch) contains the full diff from [rldyourmnd’s commit `2c6f6a4`](https://github.com/rldyourmnd/hey-api/commit/2c6f6a4a3c8f3ac53425ef187cb31a43752cc8d6). Its [header](https://git-scm.com/docs/git-format-patch#_description) omits the email address. [`provenance.json`](provenance.json) records the SHA-256 digest of this copy.

The rebuild runs [`git apply`](https://git-scm.com/docs/git-apply) against Hey API commit `c9dc0b94b0bfd53b8614e31f450607e1db4d3c05`. It excludes only `pnpm-lock.yaml`.

[The rebuild script](../../scripts/rebuild-hey-types.mjs) also adds `/// <reference types="node" preserve="true" />` to the start of `packages/shared/src/index.ts`. The `producer/` directory contains the build configuration and tool versions.

## Check the output

The `generated/` directory contains the declaration files exactly as the build produced them. Compare them with the hashes in `provenance.json`. That record also identifies the original and updated manifests and the unchanged runtime files.

Preparation adds the `./config` type export, installs the declarations, and updates type dependencies and package metadata. It preserves the existing export names, runtime JavaScript, and [MIT license](LICENSE).
