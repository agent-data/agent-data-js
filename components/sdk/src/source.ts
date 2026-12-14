import type { Client, Config } from './generated/client/index.js';

const binding = Symbol('agent-data source binding');

export interface SourceConfiguration {
  createClient: (config: Config) => Client;
  config: Config & { baseUrl: string };
  /** Agent-data gateway authentication, including sources whose spec omits security. */
  requiresAuthentication: boolean;
}

export type SourceConstructor<T = unknown> = new (options: { client: Client }) => T;
export type GeneratedSource<T = unknown> = SourceConstructor<T> & { readonly [binding]: SourceConfiguration };

/** Attach source-level composition metadata. Endpoint methods remain native. */
export function defineSource<T extends SourceConstructor>(Source: T, configuration: SourceConfiguration): T & { readonly [binding]: SourceConfiguration } {
  return Object.assign(Source, { [binding]: configuration });
}

export function sourceConfiguration(source: GeneratedSource): SourceConfiguration | undefined {
  return source[binding];
}
