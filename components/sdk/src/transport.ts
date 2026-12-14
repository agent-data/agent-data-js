import { createClient, type Config } from './generated/client/index.js';
import { AgentDataError, serviceError } from './errors.js';

export type ApiKey = string | (() => string | undefined | Promise<string | undefined>);

export interface AgentDataOptions {
  apiKey?: ApiKey;
  baseUrl?: string;
  fetch?: typeof globalThis.fetch;
}

function environmentKey(): string | undefined {
  const environment = globalThis as typeof globalThis & { process?: { env?: Record<string, string | undefined> } };
  return environment.process?.env?.AGENT_DATA_API_KEY;
}

export function accountClient(options: AgentDataOptions, config: Config, source?: { createClient: (config: Config) => ReturnType<typeof createClient>; requiresAuthentication: boolean }) {
  const client = (source?.createClient ?? createClient)({ ...config, ...(options.fetch === undefined ? {} : { fetch: options.fetch }), throwOnError: true });
  const dispatched = new WeakSet<Request>();
  client.interceptors.request.use(async (request, requestOptions) => {
    if ((source?.requiresAuthentication || requestOptions.security?.length) && !request.headers.has('Authorization')) {
      const key = typeof options.apiKey === 'function' ? await options.apiKey() : options.apiKey ?? environmentKey();
      if (!key) throw new Error('An API key is required for this request. Set apiKey or AGENT_DATA_API_KEY.');
      request.headers.set('Authorization', `Bearer ${key}`);
    }
    const fetch = requestOptions.fetch!;
    requestOptions.fetch = (...args) => {
      dispatched.add(request);
      return fetch(...args);
    };
    return request;
  });
  client.interceptors.response.use(async (response, request, requestOptions) => {
    // Preserve the native explicitly selected non-throwing result contract.
    if (requestOptions.throwOnError === false) return response;
    if (response.ok) {
      for (const name of ['responseValidator', 'responseTransformer'] as const) {
        const hook = requestOptions[name];
        if (hook) requestOptions[name] = async body => {
          try {
            return await hook(body);
          } catch (cause) {
            throw new AgentDataError(cause instanceof Error ? cause.message : 'Response processing failed', {
              kind: 'response-processing', cause, request, response, body,
            });
          }
        };
      }
      return response;
    }
    const bodyText = await response.text();
    let body: unknown;
    try {
      body = JSON.parse(bodyText);
    } catch (cause) {
      if (!(cause instanceof SyntaxError)) throw cause;
      body = bodyText;
    }
    throw new AgentDataError(serviceError(body).message ?? `Agent-data request failed with HTTP ${response.status}`, {
      kind: 'http', cause: body, request, response, body, bodyText,
    });
  });
  client.interceptors.error.use((cause, response, request, requestOptions) => {
    if (requestOptions.throwOnError === false || cause instanceof AgentDataError) return cause;
    return new AgentDataError(
      cause instanceof Error ? cause.message : 'Agent-data request failed',
      { kind: response ? 'response-processing' : request && dispatched.has(request) ? 'response-unavailable' : 'preparation', cause, request, response },
    );
  });
  return client;
}
