# Develop the source-generation tool

`@agent-data/codegen` generates TypeScript clients from API contracts. It can also compare a saved contract with a newer version to help you review changes.

The first npm release includes only [`@agent-data/sdk`](https://github.com/agent-data/agent-data-js/blob/main/components/sdk/README.md). To [inspect and call an API](https://docs.agent-data.dev/integrations/typescript/sources/) or use an existing generated client, install the SDK alone.

## Prepare a checkout

Use Node.js 22.18.0 or later for the tool. See [SDK compatibility](https://github.com/agent-data/agent-data-js/blob/main/COMPATIBILITY.md) for application requirements.

Follow the [contribution guide](https://github.com/agent-data/agent-data-js/blob/main/CONTRIBUTING.md#work-on-the-source-generation-tool) to install dependencies. npm installs the unmodified `@hey-api/openapi-ts@0.99.0` package as a regular dependency.

Keep credentials, private inputs, and generation records out of commits, CI artifacts, and support uploads. Git ignore rules do not affect files Git already tracks.

## Supported settings

The tool supplies `input` and `output.path`. The `defineConfig` helper accepts an object, an array, or a synchronous or asynchronous function that returns either.

TypeScript checks these settings in the generation module. For each plugin object in the `plugins` array, set `name` to the plugin ID.

| Where to set it | What to set |
| --- | --- |
| Top-level `output` object | Set `importFileExtension` to `'.js'` for JavaScript imports. |
| `plugins` array | Add the string `'@hey-api/typescript'` to generate TypeScript types. |
| `@hey-api/client-fetch` object in `plugins` | Set `throwOnError: true` to match the SDK’s default for bound clients. |
| `@hey-api/sdk` object in `plugins` | Set `paramsStructure` to `'flat'` or `'grouped'`. |
| Same `@hey-api/sdk` object | Set `operations.strategy` to `'single'`. Set `operations.containerName` to a string or a `(name: string) => string` function. |

Match the generated class name to the source’s `exportName` in `agent-data.sources.json`.

## Test an update

Keep the lockfile, API contract, and configuration so you can repeat generation with the same inputs. Compatible tool updates preserve public signatures for unchanged inputs. Formatting can change.

The [native comparator](https://github.com/agent-data/agent-data-js/blob/main/components/sdk-codegen/native/REDISTRIBUTION.md) checks API contracts for changes on macOS, Linux, and Windows on x64 and arm64. Without a matching comparator, analysis reports `unavailable`. Generation can still run.

Follow the [local tooling checks](https://github.com/agent-data/agent-data-js/blob/main/RELEASING.md#local-tooling-checks-for-contributors) with the SDK and native archives for your host. Test each comparator on its target platform.
