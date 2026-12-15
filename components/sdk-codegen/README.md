# Generate TypeScript clients for agent-data APIs

Use `@agent-data/codegen` to generate a typed client from a catalog API’s handle and review updates. Applications that use Find, dynamic clients, or existing generated clients need only [`@agent-data/sdk`](https://docs.agent-data.dev/integrations/typescript/).

## Install

Use Node.js 22.18.0 or later for codegen. Check the [release notes](https://github.com/agent-data/agent-data-js/blob/main/CHANGELOG.md) for package availability and the [compatibility policy](https://github.com/agent-data/agent-data-js/blob/main/COMPATIBILITY.md#client-library) for application requirements.

**Keep codegen records private.** Codegen saves source documents, configuration modules, dependency files, and command output. Use trusted, secret-free inputs and checks.

Codegen adds `.gitignore` rules for its records under `.agent-data/` or your configured `stateDir`. These rules do not affect files Git already tracks.

Exclude the records and credential files from commits, CI artifacts, and support uploads. Keep credentials out of URLs, configuration code, command arguments, and logs.

Install both packages from your TypeScript project root.

```sh
npm install @agent-data/sdk@0.3.0
npm install --save-dev --save-exact @agent-data/codegen@0.1.0
```

`--save-exact` pins the development tool to version `0.1.0`. Keep `package-lock.json` with `package.json`. Installing or reinstalling the packages leaves source clients unchanged.

## Generate a source client

Run `add` with your API’s handle. This example uses `youtube-com` for YouTube. To use another API, [search the catalog](https://docs.agent-data.dev/integrations/typescript/#search-the-catalog) for its handle.

```sh
npm exec -- agent-data-codegen add --handle youtube-com
```

Codegen reads the public metadata and specification without an API key. It creates the settings and the client together.

Check the destination in the command output before you call the API. The example uses `https://api.agent-data.dev/youtube-com`.

Copy the import from the command output into a TypeScript module at the project root. Use the class name and path for your API. The `.js` extension refers to the compiled entry point.

```ts
import { AgentData } from '@agent-data/sdk';
import { YouTube } from './src/youtube/index.js';

const client = new AgentData().source(YouTube);
```

Creating the client makes no request. Set `AGENT_DATA_API_KEY` privately. Check [usage and billing](https://docs.agent-data.dev/usage/) before you call an API method.

For later commands, pass the local name from the `add` output to `--source`. In this example, `youtube-com` becomes `youtube`.

Codegen creates these files in a new project.

```text
agent-data.sources.json
hey.youtube.config.mjs
src/
  youtube/
    generated/          # Codegen replaces these files on regeneration or adoption.
    index.ts            # Your entry point. Codegen creates this file once.
.agent-data/            # Private inputs, update candidates, and reports.
```

Review the client and settings before you commit them with your lockfile. Keep your edits in the entry point (`src/youtube/index.ts` in this example). Application startup does not generate or refresh the client.

## Review updates

Restore the matching private records before you regenerate or review updates in a fresh checkout. A saved contract does not freeze the remote API.

| Command | Purpose |
| --- | --- |
| `add` | Generate a client from a published API handle. |
| `import` | Generate from a saved specification with a known source identity. |
| `generate` | Regenerate from saved inputs and settings without fetching an update. |
| `check` | Report `unchanged`, `changed`, or `unavailable`. A successful check saves an update candidate. |
| `preview` | Inspect contract changes, TypeScript declaration changes, and configured project checks for the candidate ID from `check`. |
| `adopt` | Use the same candidate ID to copy the inspected files without fetching or regenerating them. |

Without the matching native package, codegen reports semantic analysis as `unavailable`. You can still generate the client. A declaration diff does not classify TypeScript compatibility.

Preview runs configured checks in a disposable project copy. These commands can access files outside that copy.

Project checks can fail after adoption copies the files into your project. Read the report even when the command exits nonzero.

Read command help from the installed tool.

```sh
npm exec -- agent-data-codegen --help
```

## Supported settings

The generated settings use `@satisfies` to check types without a runtime import. For a custom module, use `defineConfig` from `@agent-data/codegen`. Runtime imports must resolve from the saved module under `stateDir`.

`defineConfig` accepts an object, an array, or a synchronous or asynchronous function that returns either. Omit `input` and `output.path` because codegen supplies both paths.

TypeScript checks these settings in the generation module. For each plugin object in the `plugins` array, set `name` to the plugin ID.

| Where to set it | What to set |
| --- | --- |
| Top-level `output` object | Set `importFileExtension` to `'.js'` for JavaScript imports. |
| `plugins` array | Add the string `'@hey-api/typescript'` to generate TypeScript types. |
| `@hey-api/client-fetch` object in `plugins` | Set `throwOnError: true` to match the SDK’s default for bound clients. |
| `@hey-api/sdk` object in `plugins` | Set `paramsStructure` to `'flat'` or `'grouped'`. |
| Same `@hey-api/sdk` object | Set `operations.strategy` to `'single'`. Set `operations.containerName` to a string or a `(name: string) => string` function. |

Match the generated class name to the source’s `exportName` in `agent-data.sources.json`.

Yarn can store registry credentials in `.yarnrc.yml`. When codegen acquires a source or generates a client, it records only the file’s SHA-256 digest. Keep the original file private if you need to reproduce your Yarn settings.

## Documentation and support

Read [TypeScript source clients](https://docs.agent-data.dev/integrations/typescript/sources/) and the [maintenance policy](https://github.com/agent-data/agent-data-js/blob/main/COMPATIBILITY.md#maintenance).

Use [GitHub Issues](https://github.com/agent-data/agent-data-js/issues) for bugs or documentation corrections. Read the [security policy](https://github.com/agent-data/agent-data-js/blob/main/SECURITY.md) for sensitive reports.

Aptiq Labs, Inc. licenses the agent-data code under the [MIT license](https://github.com/agent-data/agent-data-js/blob/main/LICENSE). Keep the accompanying notices with generated clients.
