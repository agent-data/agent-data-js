# Release notes

## Client library 0.3.0

[Install `@agent-data/sdk@0.3.0`](README.md#install) to search the API catalog from JavaScript or TypeScript.

- [Inspect operations](https://docs.agent-data.dev/integrations/typescript/sources/) with `apis.open()` and [query an API](https://docs.agent-data.dev/quickstart/#query-an-api).
- [Build an API](https://docs.agent-data.dev/tutorials/build-an-api/#build-an-api) from a website or [extend an existing API](https://docs.agent-data.dev/tutorials/build-an-api/#extend-an-api).
- Use `find()` for shopping, dining, and saved cursor reads. Use `find.jobs` for new [job searches](https://docs.agent-data.dev/integrations/typescript/#job-searches).

### Job search results

Check [job search charges](https://docs.agent-data.dev/usage/#find-job-searches) before you submit a search or request another page.

`find.jobs.search()` waits for completion and returns the first saved page. If you already have a search ID, `find.jobs.waitForSearch(id)` returns the successful search record. Pass `result.firstPageCursor` from that record to `find.jobs.getPage()` to read the first page.

A successful HTTP response can describe a failed or canceled search. The waiting methods throw an operation error in either case.

### Request behavior

Direct methods return native response fields unless you set `responseStyle: 'data'`. The SDK sets no default request timeout and does not retry failed requests automatically.

See the [SDK reference](https://docs.agent-data.dev/integrations/typescript/) for authentication, responses, and errors. Check the [compatibility and maintenance policy](COMPATIBILITY.md) before you upgrade.
