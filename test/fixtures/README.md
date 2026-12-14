# Test with saved responses

The [SDK tests](../../CONTRIBUTING.md#work-on-the-sdk) install the packaged library in fresh projects and use its public imports. The [codegen tests](../../RELEASING.md#local-tooling-checks-for-contributors) install the CLI and exercise client generation and updates.

Both suites replay saved contracts, catalog metadata, or HTTP responses. Replay checks how the client handles these inputs. It does not check the current service.

Tests use [npm’s `--prefer-offline` mode](https://docs.npmjs.com/cli/v10/using-npm/config/#prefer-offline). Allow registry access when npm needs missing metadata or packages.

## Check the public files

The [fixture inventory](provenance.json) and component records list sizes and SHA-256 digests for the public files. The original captures and comparison values remain private.

Five LinkedIn fixtures omit a personal profile and its encoded pagination values. The fixtures keep the operations, parameter types, validation rules, and response schemas.

- The [SDK OpenAPI document](../../components/sdk/test/fixtures/provenance.json) and [listing metadata](metadata/metadata-provenance.json) omit profile and cursor examples from both parameters and their schemas.
- The [source documentation](source-docs/linkedin-com-http-docs.json) also omits two CLI examples that identify the same profile.
- The [two codegen responses](../../components/sdk-codegen/test/fixtures/linkedin-provenance.json) use the same edited bodies. They omit [Content-Length](https://www.rfc-editor.org/rfc/rfc9110.html#section-8.6) and [ETag](https://www.rfc-editor.org/rfc/rfc9110.html#section-8.8.3) because those headers describe the original bodies.

The [Job Postings record](../../components/sdk-codegen/test/fixtures/job-postings-provenance.json) identifies each contract by its local filename, listing, sync time, and digest. Private revision IDs and repository paths stay with the original records. The [jobs captures](../../components/sdk/test/fixtures/jobs-lifecycle/README.md) and [discovery summary](discovery/summary.json) retain their recorded requests and results.

The StockX capture omits the temporary file path. The request contains a literal shell variable reference.

## Interpret skipped checks

You can build the SDK and regenerate the platform client without private inputs. The public repository excludes the following service code and archives.

| Setting | Test input or behavior |
| --- | --- |
| `AGENT_DATA_PLATFORM_EVIDENCE` | Directory of original HTTP captures. The tests check their hashes and skip these cases if you omit the directory. |
| `AGENT_DATA_PRIVATE_APP` | Application checkout with dependencies. Without this path, the test suite skips the check against the service’s jobs catalog. |
| `AGENT_DATA_FIND_SAVED_EVIDENCE=1` | Runs the saved-page HTTP check. It also requires `AGENT_DATA_PRIVATE_APP` and the saved Find data. |

Report skipped cases separately from passing tests.
