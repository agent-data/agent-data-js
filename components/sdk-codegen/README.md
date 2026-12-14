# Develop the source-generation tool

`@agent-data/codegen` generates TypeScript clients from API contracts. It can also compare a saved contract with a newer version to help you review changes.

The first npm release includes only [`@agent-data/sdk`](https://github.com/agent-data/agent-data-js/blob/main/components/sdk/README.md). To [inspect and call an API](https://docs.agent-data.dev/integrations/typescript/sources/) or use an existing generated client, install the SDK alone.

## Prepare a checkout

Use Node.js 22.18.0 or later. The tool uses Hey API 0.99.0 and TypeScript 5.9.3. These development dependencies do not change the [SDK requirements](https://github.com/agent-data/agent-data-js/blob/main/COMPATIBILITY.md).

Follow the [contribution guide](https://github.com/agent-data/agent-data-js/blob/main/CONTRIBUTING.md#work-on-the-source-generation-tool) to install dependencies and prepare the [configuration types](https://github.com/agent-data/agent-data-js/blob/main/components/sdk-codegen/CONFIGURATION-TYPES.md).

Keep credentials, private inputs, and generation records out of commits, CI artifacts, and support uploads. Git ignore rules do not affect files Git already tracks.

## Test an update

Keep the lockfile, API contract, and configuration so you can repeat generation with the same inputs. Compatible tool updates preserve public signatures for unchanged inputs. Formatting can change.

The [native comparator](https://github.com/agent-data/agent-data-js/blob/main/components/sdk-codegen/native/REDISTRIBUTION.md) checks API contracts for changes on macOS, Linux, and Windows on x64 and arm64. Without a matching comparator, analysis reports `unavailable`. Generation can still run.

Follow the [local tooling checks](https://github.com/agent-data/agent-data-js/blob/main/RELEASING.md#local-tooling-checks-for-contributors) with the SDK and native archives for your host. Test each comparator on its target platform.
