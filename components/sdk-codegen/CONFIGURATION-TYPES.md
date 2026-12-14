# Maintain configuration types

The `defineConfig` helper lets TypeScript check generator options and plugin callbacks. Importing types from the main Hey API 0.99.0 entry point can trigger [errors about unrelated frameworks](https://github.com/hey-api/hey-api/issues/4493). Codegen uses a separate configuration entry point to avoid those errors.

This change affects TypeScript declarations. Codegen still uses the original [Hey API helper](https://github.com/hey-api/hey-api/blob/c9dc0b94b0bfd53b8614e31f450607e1db4d3c05/packages/openapi-ts/src/index.ts) at runtime.

## Prepare a checkout

Follow the [contributor instructions](https://github.com/agent-data/agent-data-js/blob/main/CONTRIBUTING.md#work-on-the-source-generation-tool) to install dependencies and run `npm run prepare:types`. The script checks the original runtime files and installs the reviewed declarations in `node_modules`.

`npm pack` runs preparation through `prepack`. If you disable scripts with `--ignore-scripts`, run preparation explicitly before packing.

The archive bundles the generator, its dependencies, and the updated declarations. The five optional comparator packages stay separate. Check the licenses of nested dependencies in the final archive and keep the Hey API notice with generated clients.

## Reproduce the declarations

Use this procedure to check or update the [declaration patch](https://github.com/agent-data/agent-data-js/blob/main/components/sdk-codegen/patches/hey-api-0.99.0/README.md). Normal development uses the declarations in the repository.

You need Git, npm, access to GitHub and the npm registry, and space for the source, dependencies, and output. Choose an unused directory beside the repository. This example uses `hey-types-rebuild`.

From `components/sdk-codegen`, run the following command.

```sh
npm exec --yes --package=npm@10.9.9 -- npm run rebuild:types -- --workspace ../../../hey-types-rebuild
```

The script fetches the required source files, applies the patch, and runs Hey API’s declaration build. It compares each output’s SHA-256 digest with the reviewed copy. A mismatch stops the build and identifies the file.

Inspect the source, lockfile, and outputs in the new directory. The rebuild leaves runtime JavaScript and client templates unchanged.

## What the patch covers

Codegen supplies paths, so `input`, `output`, and the nested `output.path` are optional. All other options retain the [Hey API configuration](https://heyapi.dev/docs/openapi/typescript/configuration) constraints and callback types. You can pass an object, an array, or a function that returns either form synchronously or asynchronously.

The source manifest at [commit `c9dc0b9`](https://github.com/hey-api/hey-api/blob/c9dc0b94b0bfd53b8614e31f450607e1db4d3c05/packages/openapi-ts/package.json) identifies version 0.99.0. The registry metadata lacks a `gitHead` that ties the archive to this commit.

Codegen applies [a contributor’s patch](https://github.com/rldyourmnd/hey-api/commit/2c6f6a4a3c8f3ac53425ef187cb31a43752cc8d6) to the configuration entry point and shared declarations. This is a local change to the bundled dependency. The main entry point and plugin exports retain their original names.

Importing the main entry point can still trigger framework errors. Installing a separate, unpatched copy alongside the bundled one can also introduce conflicting plugin declarations. The configuration checks do not cover that combination or the full plugin-authoring interface.

## Replace the patch

Check a published Hey API release in a fresh project with strict type checking and no unrelated framework dependencies. Use the [installed package tests](https://github.com/agent-data/agent-data-js/blob/main/RELEASING.md#local-tooling-checks-for-contributors) to check valid configurations, compiler errors, callback types, and custom extensions.

Compare generated clients and notices. Exercise `add`, `generate`, `check`, `preview`, and `adopt` before changing the pinned version or dropping the patch.

## Build details

- [TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html) make the path fields optional. Like [Vite’s helper](https://github.com/vitejs/vite/blob/v7.1.3/packages/vite/src/node/config.ts#L135-L157), the helper provides type checks without adding runtime validation.
- The shared declarations [preserve the Node.js type reference](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-5.html#simplified-reference-directive-declaration-emit). The shared package lists Node.js and semver types as [installed dependencies](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html#dependencies).
- [npm bundled dependencies](https://docs.npmjs.com/cli/v10/configuring-npm/package-json#bundledependencies) keep the packages together. Preparation removes npm’s [hidden lockfile](https://docs.npmjs.com/cli/v10/configuring-npm/package-lock-json#hidden-lockfiles) so packing sees the updated dependencies.
- [tsdown](https://tsdown.dev/options/dts) emits declarations with [`unbundle: true`](https://tsdown.dev/options/unbundle) for `openapi-ts`. This keeps the original module structure so configuration, plugins, and the main API share one set of types.

The build lockfile pins tsdown 0.22.2, rolldown-plugin-dts 0.25.2, rolldown 1.1.0, and TypeScript 6.0.3. Installed package checks use TypeScript 5.9.3 with dependency checking enabled.
