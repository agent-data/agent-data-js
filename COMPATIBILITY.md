# Compatibility and maintenance

Choose your Node.js version and TypeScript settings for `@agent-data/sdk`. Pinning the SDK or saving a source contract does not prevent changes to the remote API.

## Client library

Use Node.js 22.12 or later in the 22 family, or Node.js 24 or 26. These versions support both ES module imports and CommonJS `require()`. Both load the same SDK constructors.

In an ES module (`.mjs` or a package with `"type": "module"`), use `import`.

```js
import { AgentData, AgentDataError } from '@agent-data/sdk';
```

In a CommonJS module (`.cjs`), use `require()`.

```js
const { AgentData, AgentDataError } = require('@agent-data/sdk');
```

Node.js 22.12 can show an experimental warning when [`require()` loads an ES module](https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require). The SDK ships one ES module implementation with TypeScript declarations. It neither adds a compatibility layer nor blocks other runtime versions.

### Other environments

The Bun and Deno checks cover SDK imports and individual requests only. They exclude complete applications and the source-generation tool.

Deno loads npm packages through its Node.js compatibility layer. Grant your application the permissions it needs, including environment and network access for authenticated requests.

Test browser, edge, and hosted deployments in your target environment. Keep API keys on the server.

## TypeScript

For a Node.js application with ES modules, use `.mts` files or set `"type": "module"` in `package.json`. Add these settings to `tsconfig.json`.

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "strict": true,
    "skipLibCheck": false
  }
}
```

The DOM libraries supply types for `fetch`, even in server applications.

| Module and resolution settings | Minimum TypeScript version |
| --- | --- |
| ES modules with `NodeNext` | 5.5.3 |
| CommonJS `.cts` with `NodeNext` | 5.8.2 |
| `ESNext` with `Bundler` resolution | 5.5.3 |
| `Node20` with `Node16` resolution | 5.9.3 |

TypeScript 5.8 adds [`NodeNext` support for loading ES modules with `require()`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-8.html#support-for-require-of-ecmascript-modules-in--module-nodenext). With `Bundler` resolution, check that your bundler’s output runs in your target environment. The `Node20` compiler setting does not imply Node.js 20 runtime support.

## Source-generation tool

These requirements apply to [`@agent-data/codegen@0.1.0`](components/sdk-codegen/README.md#install). Dynamic clients and existing generated clients need only [the SDK](#client-library).

Use Node.js 22.18.0 or later to generate TypeScript clients and review updates. See [supported settings](components/sdk-codegen/README.md#supported-settings) for configuration and [contributing](CONTRIBUTING.md#work-on-the-source-generation-tool) for local development.

The [native comparator](components/sdk-codegen/native/REDISTRIBUTION.md#check-target-coverage) packages target macOS, Linux, and Windows on x64 and arm64. Without a matching package, semantic analysis reports `unavailable`. You can still generate clients.

Keep the lockfile, API contract, and settings to repeat generation with the same inputs. Compatible tool updates preserve public signatures for unchanged inputs. Formatting can change.

## Maintenance

During 0.x, maintainers support the latest minor version of each developer-facing package, including its patches. From 1.0 onward, they support the latest major version.

Older versions remain available. Maintainers consider fixes for older versions case by case.

| Change | Version and documentation |
| --- | --- |
| Compatible fix | Patch version. |
| Incompatible runtime, type, command, or configuration change during 0.x | New 0.minor version with migration notes. |
| Incompatible public change after 1.0 | Major version with migration notes. |
| Compatible addition after 1.0 | Minor version. |

Removing a supported runtime or compiler combination counts as a breaking change. The same rules apply if a bug fix breaks compatibility.

Compatible SDK updates let you keep using supported generated clients without regenerating them.

SDK deprecation notices name the affected feature and the release that will remove it. They include a replacement or migration when available. Individual APIs can also deprecate operations independently.

Keep your dependency lockfile. Check the [release notes](CHANGELOG.md) for changes and migration instructions.
