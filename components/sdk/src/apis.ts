import type { Platform, Options } from './generated/sdk.gen.js';
import type { Documentation } from './dynamic.js';
import type { AgentDataOptions } from './transport.js';
import { prepareSource, dynamicFailure, type OperationSelector, type DynamicRequestOptions } from './dynamic.js';
import type { ResponseStyle, RequestResult } from './generated/client/index.js';
import type { SearchData, ListData, SearchResponses, ListResponses, CatalogPage, DocsResponses } from './generated/types.gen.js';
import type { CreationInput, CreateResponses, CreationStatusResponses, ExtensionInput, ExtensionTargetResponses, ExtendResponses, ExtensionStatusResponses } from './generated/types.gen.js';
import { pageData, type RequestOptions } from './request-options.js';

export type SearchInput = NonNullable<SearchData['query']>;
export type ListInput = NonNullable<ListData['query']>;
export type CreateOptions<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'> =
  RequestOptions<ThrowOnError, Style> & { idempotencyKey?: string };

export class Apis {
  constructor(private readonly platform: Platform, private readonly account: AgentDataOptions) {}

  create<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'>(input: CreationInput, options?: CreateOptions<ThrowOnError, Style>) {
    const { idempotencyKey, ...requestOptions } = options ?? {};
    return this.platform.create({ creationInput: input, ...(idempotencyKey === undefined ? {} : { 'Idempotency-Key': idempotencyKey }) }, requestOptions) as RequestResult<CreateResponses, unknown, ThrowOnError, Style>;
  }

  creationStatus<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'>(parseJobId: string, options?: RequestOptions<ThrowOnError, Style>) {
    return this.platform.creationStatus({ parseJobId }, options) as RequestResult<CreationStatusResponses, unknown, ThrowOnError, Style>;
  }

  extensionTarget<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'>(api: string, options?: RequestOptions<ThrowOnError, Style>) {
    return this.platform.extensionTarget({ reference: api }, options) as RequestResult<ExtensionTargetResponses, unknown, ThrowOnError, Style>;
  }

  extend<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'>(input: ExtensionInput, options?: RequestOptions<ThrowOnError, Style>) {
    return this.platform.extend({ extensionInput: input }, options) as RequestResult<ExtendResponses, unknown, ThrowOnError, Style>;
  }

  extensionStatus<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'>(requestId: string, options?: RequestOptions<ThrowOnError, Style>) {
    return this.platform.extensionStatus({ requestId }, options) as RequestResult<ExtensionStatusResponses, unknown, ThrowOnError, Style>;
  }

  search<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'>(input: SearchInput, options?: RequestOptions<ThrowOnError, Style>) {
    return this.platform.search(input, options) as RequestResult<SearchResponses, unknown, ThrowOnError, Style>;
  }

  list<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'>(input?: ListInput, options?: RequestOptions<ThrowOnError, Style>) {
    return this.platform.list(input, options) as RequestResult<ListResponses, unknown, ThrowOnError, Style>;
  }

  async *listPages<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'>(input?: ListInput, options?: RequestOptions<ThrowOnError, Style>) {
    let next = input;
    while (true) {
      const page = await this.list(next, options);
      yield page;
      const data = pageData<CatalogPage>(page, options);
      if (!data || !data.meta.has_more) return;
      next = { ...input, offset: data.meta.offset + data.meta.count };
    }
  }

  docs<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'>(api: string, options?: RequestOptions<ThrowOnError, Style>) {
    return this.platform.docs({ listingId: api }, options) as RequestResult<DocsResponses, unknown, ThrowOnError, Style>;
  }

  async open(reference: string | Documentation, options?: Options<never, true>) {
    const documentation = typeof reference === 'string' ? (await this.docs(reference, { ...options, responseStyle: 'fields' })).data : reference;
    return prepareSource(documentation, this.account, options);
  }

  async call<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'>(reference: string | Documentation, operation: OperationSelector, inputs: Record<string, unknown>, options?: DynamicRequestOptions<ThrowOnError, Style>): Promise<Awaited<RequestResult<unknown, unknown, ThrowOnError, Style>>> {
    try {
      const source = await this.open(reference, { ...options, throwOnError: true, responseStyle: 'fields' });
      return await source.call(operation, inputs, options);
    } catch (cause) { return dynamicFailure(cause, options); }
  }
}
