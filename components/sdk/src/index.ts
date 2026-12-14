import { Platform } from './generated/sdk.gen.js';
import { client as defaults } from './generated/client.gen.js';
import type { FindData, FindPage, FindResponses } from './generated/types.gen.js';
import type { ResponseStyle, RequestResult } from './generated/client/index.js';
import { pageData, type RequestOptions } from './request-options.js';
import { accountClient, type AgentDataOptions } from './transport.js';
import { sourceConfiguration, type GeneratedSource } from './source.js';
import { Apis } from './apis.js';
import { Jobs } from './jobs.js';
import { AgentDataError } from './errors.js';

export { AgentDataError, type AgentDataErrorKind } from './errors.js';
export type { AgentDataOptions, ApiKey } from './transport.js';
export type { FindSearch, FindCursor, FindPage } from './generated/types.gen.js';
export type { DiscoveryResponse, CatalogPage } from './generated/types.gen.js';
export type { CreationInput, CreationMatch, CreationAccepted, CreationStatus, ExtensionInput, ExtensionTarget, ExtensionResult } from './generated/types.gen.js';
export type { SearchInput, ListInput, CreateOptions } from './apis.js';
export { defineSource, type GeneratedSource, type SourceConfiguration } from './source.js';
export type FindInput = FindData['body'];
export type { RequestOptions } from './request-options.js';

export interface Find {
  <ThrowOnError extends boolean=true,Style extends ResponseStyle='fields'>(input:FindInput,options?:RequestOptions<ThrowOnError,Style>):RequestResult<FindResponses,unknown,ThrowOnError,Style>;
  readonly jobs:Jobs;
}

export class AgentData {
  private readonly platform: Platform;
  private readonly options: AgentDataOptions;
  readonly apis: Apis;
  readonly find: Find;

  constructor(options: AgentDataOptions = {}) {
    if (options.apiKey !== undefined && typeof options.apiKey !== 'string' && typeof options.apiKey !== 'function') {
      const cause = new TypeError('apiKey must be a string or a key-provider function.');
      throw new AgentDataError(cause.message, { kind: 'preparation', cause });
    }
    this.options = { ...options };
    this.platform = new Platform({ client: accountClient(this.options, {
      ...defaults.getConfig(),
      ...(options.baseUrl === undefined ? {} : { baseUrl: options.baseUrl }),
    }) });
    this.apis = new Apis(this.platform, this.options);
    this.find = Object.assign(this.findRequest.bind(this), {jobs:new Jobs(this.platform)});
  }

  private findRequest<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'>(input: FindInput, options?: RequestOptions<ThrowOnError, Style>) {
    return this.platform.find({ body: input }, options) as RequestResult<FindResponses, unknown, ThrowOnError, Style>;
  }

  async *findPages<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'>(input: FindInput, options?: RequestOptions<ThrowOnError, Style>) {
    let next = input;
    while (true) {
      const page = await this.find(next, options);
      yield page;
      const data = pageData<FindPage>(page, options);
      if (!data || !data.pagination.has_more || data.pagination.next_cursor === null) return;
      next = {
        cursor: data.pagination.next_cursor,
        ...(input.view === undefined ? {} : { view: input.view }),
      };
    }
  }

  source<T>(Source: GeneratedSource<T>): T {
    const configuration = sourceConfiguration(Source);
    if (!configuration) {
      const cause = new TypeError('Generated source is missing binding metadata; compose the native class with defineSource before binding.');
      throw new AgentDataError(cause.message, { kind: 'preparation', cause });
    }
    return new Source({ client: accountClient(this.options, configuration.config, configuration) });
  }
}

export type { PreparedSource, Documentation, MachineSchema, Operation, OperationSelector, GroupedInputs, DynamicRequestOptions } from './dynamic.js';

export type {JobSearchCriteria,JobSearch,JobPage,JobSources,JobPageInput,NativeJobRequest} from './generated/types.gen.js';
export type {JobView,JobBasicPage,JobFullPage,JobBasicRecord,JobFullRecord,JobSearchSucceeded,JobSource,JobPageFor,JobStartOptions,JobPageOptions,JobWaitOptions,JobSearchOptions,JobSearchResponse} from './jobs.js';
export type {JobSearchPhase} from './errors.js';
