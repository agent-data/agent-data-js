# Maintain configuration types

`@agent-data/codegen` bundles `@hey-api/openapi-ts` 0.99.0 and `@hey-api/shared` 0.5.0. Codegen preparation adds a types-only `./config` export so TypeScript can check settings without [loading unrelated frameworks](https://github.com/hey-api/hey-api/issues/4493). The [runtime helper](https://github.com/hey-api/hey-api/blob/c9dc0b94b0bfd53b8614e31f450607e1db4d3c05/packages/openapi-ts/src/index.ts) stays unchanged.

`defineConfig` accepts an object, an array, or a synchronous or asynchronous function that returns either. Codegen supplies paths, so `input`, `output`, and `output.path` are optional. Other [options and callbacks](https://heyapi.dev/docs/openapi/typescript/configuration) retain their types.

The generator’s main entry point can still trigger framework errors. A separate, unpatched installation can cause conflicting plugin declarations. The tests cover selected extensions within the bundle.

## Prepare a checkout

Follow the [contributor instructions](https://github.com/agent-data/agent-data-js/blob/main/CONTRIBUTING.md#work-on-the-source-generation-tool) to install dependencies and run `npm run prepare:types`. Preparation checks runtime files, installs declarations, and updates both manifests in `node_modules`. It adds `@types/node` and `@types/semver` as [dependencies](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html#dependencies) and clears npm’s [hidden lockfile](https://docs.npmjs.com/cli/v10/configuring-npm/package-lock-json#hidden-lockfiles).

`npm pack` runs preparation through `prepack`. Run preparation explicitly before packing with `--ignore-scripts`. The [bundle](https://docs.npmjs.com/cli/v10/configuring-npm/package-json#bundledependencies) includes the generator’s dependencies and excludes the five optional comparators.

## Reproduce the declarations

Use Git, npm, and access to GitHub and the npm registry. Choose an unused directory beside the repository for the source, dependencies, and output. Run this command from `components/sdk-codegen`.

```sh
npm exec --yes --package=npm@10.9.9 -- npm run rebuild:types -- --workspace ../../../hey-types-rebuild
```

The [rebuild script](https://github.com/agent-data/agent-data-js/blob/main/components/sdk-codegen/scripts/rebuild-hey-types.mjs) uses [source revision `c9dc0b9`](https://github.com/hey-api/hey-api/blob/c9dc0b94b0bfd53b8614e31f450607e1db4d3c05/packages/openapi-ts/package.json). The manifest matches the generator version. The registry lacks a `gitHead` linking the archive to that revision.

1. The script [applies](https://git-scm.com/docs/git-apply) [rldyourmnd’s patch](https://github.com/rldyourmnd/hey-api/commit/2c6f6a4a3c8f3ac53425ef187cb31a43752cc8d6) except for `pnpm-lock.yaml`. The patch isolates configuration types and corrects function, loop, and plugin declarations.
2. It adds a [preserved Node.js reference](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-5.html#simplified-reference-directive-declaration-emit) to `packages/shared/src/index.ts`. The [locked tools](https://github.com/agent-data/agent-data-js/blob/main/components/sdk-codegen/patches/hey-api-0.99.0/producer/package-lock.json) emit [separate generator declarations](https://tsdown.dev/options/unbundle) so entry points share plugin types.
3. It checks each output against the [recorded SHA-256 digests](https://github.com/agent-data/agent-data-js/blob/main/components/sdk-codegen/patches/hey-api-0.99.0/provenance.json). If a digest differs, the rebuild stops and identifies the file.

## Keep the notices

Keep the [MIT notice](https://github.com/agent-data/agent-data-js/blob/main/components/sdk-codegen/patches/hey-api-0.99.0/LICENSE) with the [patch](https://github.com/agent-data/agent-data-js/blob/main/components/sdk-codegen/patches/hey-api-0.99.0/README.md) and `LICENSE.hey-api` with each generated client.

Five comments in [`generated/shared.d.mts`](https://github.com/agent-data/agent-data-js/blob/main/components/sdk-codegen/patches/hey-api-0.99.0/generated/shared.d.mts#L517-L564) come unchanged from [Hey API’s shared types](https://github.com/hey-api/hey-api/blob/c9dc0b94b0bfd53b8614e31f450607e1db4d3c05/packages/shared/src/ir/types.ts#L51-L102). They adapt OpenAPI Specification 3.1.0 text on [encoding](https://github.com/OAI/OpenAPI-Specification/blob/3.1.0/versions/3.1.0.md#L1606-L1607), [parameter style](https://github.com/OAI/OpenAPI-Specification/blob/3.1.0/versions/3.1.0.md#L1034), and [responses](https://github.com/OAI/OpenAPI-Specification/blob/3.1.0/versions/3.1.0.md#L1666-L1671).

The [Apache 2.0 license](https://github.com/agent-data/agent-data-js/blob/main/components/sdk-codegen/patches/hey-api-0.99.0/LICENSE.openapi) in the patch directory stays outside the npm archive. Before distribution, check that the archive includes all applicable notices for copied declarations and nested dependencies.

## Replace the patch

For the [installed package tests](https://github.com/agent-data/agent-data-js/blob/main/RELEASING.md#local-tooling-checks-for-contributors), also export `CODEGEN_TARBALL` with the absolute path to the candidate `@agent-data/codegen` archive. If the variable is empty or unset, `npm test` packs the patched checkout. The plugin test runs inside codegen with a preconfigured plugin.

1. Install the candidate archive in a fresh application without unrelated frameworks. Check that the application and the installed helper resolve the same unmodified published generator.
2. Use strict TypeScript checks in `NodeNext` mode with `skipLibCheck` set to `false`. Ordinary and custom Fetch settings must compile without framework imports or manual paths. Invalid options and values must fail.
3. Compile application source in the same installation, first with the generator alone, then with both packages in each import order. Record existing dependency errors separately. Require no new dependency errors and no application errors.
4. Pass a registered plugin key directly to each `defineConfig`. TypeScript must infer the callback parameter type. Check that `ExpressionTransformer` is assignable in both directions between the generator and the helper.

Compare generated clients and notices through `add`, `generate`, `check`, `preview`, and `adopt`. Remove the patch and this note when the unmodified release passes these checks.
