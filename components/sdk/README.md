# agent-data SDK for JavaScript and TypeScript

Use `@agent-data/sdk` to find an API, inspect its inputs, and call it from Node.js. You can also build an API from a website or extend an existing API.

## Install

Use Node.js 22.12 or later in the 22 family, or Node.js 24 or 26. The SDK includes TypeScript declarations. See [compatibility](https://github.com/agent-data/agent-data-js/blob/main/COMPATIBILITY.md) for compiler settings.

Run this command in your application directory.

```sh
npm install @agent-data/sdk@0.3.0
```

Get an API key from your [agent-data dashboard](https://agent-data.motie.dev/). Set `AGENT_DATA_API_KEY` in the environment where you run Node.js. Keep the key out of source files.

The SDK reads this variable when a request needs authentication. It does not use your CLI sign-in.

## Search the catalog

This example searches the catalog for APIs that provide YouTube data. It doesn’t request any videos. Change `q` to describe the data you need.

Save this code as `search.mjs` in your application directory.

```js
import { AgentData } from '@agent-data/sdk';

const agentData = new AgentData();
const { data } = await agentData.apis.search({
  q: 'YouTube video search and details',
  limit: 3,
});

const groups = { direct: data.direct, related: data.related };
for (const [group, result] of Object.entries(groups)) {
  console.log(group, result.status);
  if (result.status === 'ok') {
    for (const api of result.listings) {
      console.log(api.name, api.handle ?? '(no handle)');
    }
  }
}
```

Run the search.

```sh
node search.mjs
```

The script prints a status for direct matches and another for related results. Under each `ok` status, look for API names and their handles. If no names follow `ok`, that group has no matches.

Pass a handle such as `youtube-com` to `agentData.apis.open()` to [inspect the API’s operations](https://docs.agent-data.dev/integrations/typescript/sources/). Check [usage and billing](https://docs.agent-data.dev/usage/) before you call an operation.

## Next steps

- [Query an API](https://docs.agent-data.dev/quickstart/#query-an-api) to get videos from the example API.
- [Build an API](https://docs.agent-data.dev/tutorials/build-an-api/#build-an-api) from a website.
- [Extend an API](https://docs.agent-data.dev/tutorials/build-an-api/#extend-an-api) to add an operation.
- Look up authentication, methods, responses, and errors in the [SDK reference](https://docs.agent-data.dev/integrations/typescript/).

## Support

Read the [maintenance policy](https://github.com/agent-data/agent-data-js/blob/main/COMPATIBILITY.md#maintenance) and [release notes](https://github.com/agent-data/agent-data-js/blob/main/CHANGELOG.md) before upgrading.

See [support](https://github.com/agent-data/agent-data-js/blob/main/components/sdk/SUPPORT.md) for help reporting a problem or requesting a feature. Follow the [security policy](https://github.com/agent-data/agent-data-js/blob/main/SECURITY.md) to report a vulnerability privately.

Aptiq Labs, Inc. licenses the agent-data code under the [MIT license](https://github.com/agent-data/agent-data-js/blob/main/LICENSE). Incorporated third-party code retains its accompanying notices.
