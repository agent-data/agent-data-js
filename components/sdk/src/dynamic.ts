import { Ajv2020, type ValidateFunction, type AnySchemaObject } from 'ajv/dist/2020.js';
import addFormatsModule from 'ajv-formats';
import type { Documentation as NativeDocumentation } from './generated/types.gen.js';
import { createClient, formDataBodySerializer, urlSearchParamsBodySerializer, type Client, type Options, type RequestResult, type ResponseStyle } from './generated/client/index.js';
import { createQuerySerializer } from './generated/client/utils.gen.js';
import type { QuerySerializerOptions } from './generated/core/bodySerializer.gen.js';
import { serializeArrayParam, serializeObjectParam } from './generated/core/pathSerializer.gen.js';
import type { HttpMethod } from './generated/core/types.gen.js';
import { accountClient, type AgentDataOptions } from './transport.js';
import { AgentDataError } from './errors.js';

type NativeOperation = NativeDocumentation['api']['routes'][number];
type ReplaceField<T, Key extends PropertyKey, Value> = { [K in keyof T]: K extends Key ? Value : T[K] };
export type MachineSchema = boolean | Record<string, unknown>;
export type Operation = ReplaceField<NativeOperation, 'parameters', Array<ReplaceField<NonNullable<NativeOperation['parameters']>[number], 'schema', MachineSchema>>>;
export type Documentation = ReplaceField<NativeDocumentation, 'api', ReplaceField<NativeDocumentation['api'], 'routes', Operation[]>>;
export type OperationSelector = string | { method: string; path: string };
export interface GroupedInputs {
  path?: Record<string, unknown>;
  query?: Record<string, unknown>;
  header?: Record<string, unknown>;
  body?: { contentType: string; value: unknown };
}
export type DynamicRequestOptions<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'> =
  Options<never, ThrowOnError, unknown, Style> & { client?: Client };

function preparation(cause: unknown): AgentDataError {
  return cause instanceof AgentDataError ? cause : new AgentDataError(cause instanceof Error ? cause.message : String(cause), { kind: 'preparation', cause });
}

export function dynamicFailure<ThrowOnError extends boolean, Style extends ResponseStyle>(cause: unknown, options: DynamicRequestOptions<ThrowOnError, Style> | undefined): Awaited<RequestResult<unknown, unknown, ThrowOnError, Style>> {
  if (options?.throwOnError !== false) throw preparation(cause);
  const result = options.responseStyle === 'data' ? undefined : {
    data: undefined,
    error: cause instanceof AgentDataError ? cause.body ?? cause.cause : cause,
    request: cause instanceof AgentDataError ? cause.request : undefined,
    response: cause instanceof AgentDataError ? cause.response : undefined,
  };
  return result as Awaited<RequestResult<unknown, unknown, ThrowOnError, Style>>;
}

type Validators = Map<Operation, Map<unknown, ValidateFunction>>;

/** Translate the documented OpenAPI 3.0 exclusive-bound dialect without changing retained metadata. */
function validationSchema(schema: unknown, version: string | null | undefined): unknown {
  if (!version?.startsWith('3.0.')) return schema;
  if (Array.isArray(schema)) return schema.map(value => validationSchema(value, version));
  if (!schema || typeof schema !== 'object') return schema;
  const result = Object.fromEntries(Object.entries(schema).map(([key, value]) => [key, validationSchema(value, version)]));
  if (version?.startsWith('3.0.')) {
    for (const [exclusive, inclusive] of [['exclusiveMinimum', 'minimum'], ['exclusiveMaximum', 'maximum']]) {
      if (result[exclusive] === true) {
        if (typeof result[inclusive] !== 'number') throw new Error(`${exclusive} requires ${inclusive}.`);
        result[exclusive] = result[inclusive];
      } else if (result[exclusive] === false) delete result[exclusive];
    }
  }
  return result;
}

export async function prepareSource(documentation: Documentation, account: AgentDataOptions, options?: DynamicRequestOptions<true>) {
  try {
    const validators: Validators = new Map();
    const referenceClient = accountClient(account, {});
    const references = new Map<string, Promise<AnySchemaObject>>();
    const loadSchema = (uri: string) => {
      let pending = references.get(uri);
      if (!pending) {
        // Metadata references do not inherit source bearer credentials. The caller's
        // configured Fetch and cancellation still apply through the shared hooks.
        let target: URL;
        try { target = new URL(uri); }
        catch (cause) { throw new Error(`Cannot resolve schema reference ${uri}: retained documentation needs its source $id or advertised api.spec_url.`, { cause }); }
        pending = referenceClient.get<unknown, unknown, true>({ baseUrl: target.origin, url: target.pathname + target.search, fetch: options?.fetch, signal: options?.signal, parseAs: 'json' }).then(result => result.data as AnySchemaObject);
        references.set(uri, pending);
      }
      return pending;
    };
    for (const operation of documentation.api.routes) {
      const schemas = (operation.parameters ?? []).map(parameter => parameter.schema);
      if (operation.request_body_contract?.status === 'present') schemas.push(...Object.values(operation.request_body_contract.content).map(media => media.schema as Record<string, unknown>));
      const compiled = new Map<unknown, ValidateFunction>();
      validators.set(operation, compiled);
      for (const schema of schemas) {
        if (schema === undefined || compiled.has(schema)) continue;
        const ajv = new Ajv2020({ allErrors: true, strictSchema: true, strictTypes: false, strictTuples: false, strictRequired: false, coerceTypes: false, useDefaults: false, removeAdditional: false, loadSchema });
        const addFormats = addFormatsModule as unknown as (ajv: Ajv2020) => void;
        addFormats(ajv);
        for (const keyword of ['example', 'xml', 'externalDocs', 'discriminator', 'components']) ajv.addKeyword({ keyword, valid: true });
        const root = {
          ...(typeof documentation.api.spec_url === 'string' ? { $id: documentation.api.spec_url } : {}),
          components: { schemas: validationSchema(operation.input_schema_definitions ?? {}, operation.openapi_version) },
          allOf: [validationSchema(schema, operation.openapi_version)],
        };
        compiled.set(schema, await ajv.compileAsync(root));
      }
    }
    return new PreparedSource(documentation, account, validators);
  } catch (cause) { throw preparation(cause); }
}

export class PreparedSource {
  readonly operations: Documentation['api']['routes'];
  private readonly client: Client;
  constructor(readonly documentation: Documentation, account: AgentDataOptions, private readonly validators: Validators) {
    this.operations = documentation.api.routes;
    this.client = accountClient(account, { baseUrl: documentation.api.base_url }, { createClient, requiresAuthentication: true });
  }

  private operation(selector: OperationSelector): Operation {
    const matches = this.operations.filter(operation => typeof selector === 'string'
      ? operation.slug === selector
      : operation.method.toUpperCase() === selector.method.toUpperCase() && operation.path === selector.path);
    if (matches.length !== 1) throw new Error(`Operation selector matched ${matches.length} operations; use a published slug or explicit method/path.`);
    return matches[0];
  }

  private validate(operation: Operation, schema: unknown, value: unknown, field: string) {
    const validate = this.validators.get(operation)?.get(schema);
    if (!validate) throw new Error(`${field}: published machine schema is unavailable.`);
    if (!validate(value)) throw Object.assign(new Error(`${field}: ${validate.errors?.map(error => `${error.instancePath || '/'} ${error.message}`).join('; ')}`), { issues: validate.errors });
  }

  private bodyProperties(operation: Operation): { contentType: string; properties: Record<string, unknown> } | undefined {
    const contract = operation.request_body_contract;
    if (contract?.status !== 'present') return;
    const mediaTypes = Object.keys(contract.content);
    if (mediaTypes.length !== 1) return;
    let schema = contract.content[mediaTypes[0]].schema as Record<string, unknown> | undefined;
    const visited = new Set<unknown>();
    while (schema && typeof schema.$ref === 'string') {
      if (visited.has(schema)) throw new Error('Recursive body reference requires explicit request() inputs.');
      visited.add(schema);
      const root = { components: { schemas: operation.input_schema_definitions } };
      if (!schema.$ref.startsWith('#/')) return;
      schema = schema.$ref.slice(2).split('/').reduce<unknown>((current, segment) =>
        current && typeof current === 'object' ? (current as Record<string, unknown>)[segment.replaceAll('~1', '/').replaceAll('~0', '~')] : undefined, root) as Record<string, unknown> | undefined;
    }
    return schema?.type === 'object' && schema.properties && typeof schema.properties === 'object'
      ? { contentType: mediaTypes[0], properties: schema.properties as Record<string, unknown> } : undefined;
  }

  async call<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'>(selector: OperationSelector, inputs: Record<string, unknown>, options?: DynamicRequestOptions<ThrowOnError, Style>): Promise<Awaited<RequestResult<unknown, unknown, ThrowOnError, Style>>> {
    let grouped: GroupedInputs;
    try {
      const operation = this.operation(selector);
      const body = this.bodyProperties(operation);
      grouped = {};
      for (const [name, value] of Object.entries(inputs)) {
        const parameters = operation.parameters?.filter(parameter => parameter.name === name) ?? [];
        const bodyField = body && Object.hasOwn(body.properties, name);
        if (parameters.length + (bodyField ? 1 : 0) !== 1) throw new Error(`${name}: ${parameters.length ? 'ambiguous input location; use request()' : 'not an unambiguous declared parameter or body property; use request() for whole bodies'}.`);
        if (bodyField) {
          grouped.body ??= { contentType: body.contentType, value: {} };
          (grouped.body.value as Record<string, unknown>)[name] = value;
          continue;
        }
        const location = parameters[0].in;
        (grouped[location] ??= {})[name] = value;
      }
    } catch (cause) { return dynamicFailure(cause, options); }
    return this.request(selector, grouped, options);
  }

  async request<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'>(selector: OperationSelector, inputs: GroupedInputs, options?: DynamicRequestOptions<ThrowOnError, Style>): Promise<Awaited<RequestResult<unknown, unknown, ThrowOnError, Style>>> {
    let operation: Operation;
    let path: string;
    const query: Record<string, unknown> = { ...inputs.query };
    const serialization: NonNullable<QuerySerializerOptions['parameters']> = {};
    let headers: Headers;
    let bodySerializer = options?.bodySerializer;
    try {
      operation = this.operation(selector);
      headers = new Headers(options?.headers as HeadersInit | undefined);
      path = operation.path;
      for (const [name, value] of Object.entries(inputs.header ?? {})) headers.set(name, String(value));
      for (const parameter of operation.parameters ?? []) {
        const values = inputs[parameter.in] ?? {};
        const name = parameter.in === 'header' ? Object.keys(values).find(name => name.toLowerCase() === parameter.name.toLowerCase()) : parameter.name;
        if (name === undefined || !Object.hasOwn(values, name)) {
          if (parameter.required || parameter.in === 'path') throw new Error(`${parameter.in}.${parameter.name} is required.`);
          continue;
        }
        const value = values[name];
        this.validate(operation, parameter.schema, value, `${parameter.in}.${name}`);
        if (parameter.in === 'path') {
          const style = parameter.serialization?.style;
          const prefix = style === 'label' ? '.' : style === 'matrix' ? ';' : '';
          path = path.replaceAll(`{${parameter.name}}`, `{${prefix}${parameter.name}${parameter.serialization?.explode ? '*' : ''}}`);
        }
        if (parameter.in === 'query') {
          query[parameter.name] = value;
          const encoding = parameter.serialization;
          serialization[parameter.name] = {
            allowReserved: encoding?.allowReserved ?? false,
            array: { style: (encoding?.style ?? 'form') as 'form', explode: encoding?.explode ?? true },
            object: { style: (encoding?.style ?? 'form') as 'form', explode: encoding?.explode ?? true },
          };
        }
        if (parameter.in === 'header') {
          const encoding = { name: parameter.name, style: 'simple' as const, explode: parameter.serialization?.explode ?? false, allowReserved: true };
          headers.set(parameter.name, Array.isArray(value)
            ? serializeArrayParam({ ...encoding, value })
            : value !== null && typeof value === 'object'
              ? serializeObjectParam({ ...encoding, value: value as Record<string, unknown> })
              : String(value));
        }
      }
      const body = operation.request_body_contract;
      if (body?.status === 'unknown') throw new Error(`Request body contract is unavailable: ${body.issue.message}`);
      if (body?.status === 'present' && body.required && inputs.body === undefined) throw new Error('Request body is required.');
      if (inputs.body !== undefined) {
        if (body?.status !== 'present') throw new Error('No published request body contract is available.');
        const media = body.content[inputs.body.contentType];
        if (!media) throw new Error(`No published schema for content type ${inputs.body.contentType}.`);
        this.validate(operation, media.schema, inputs.body.value, 'body');
        headers.set('Content-Type', inputs.body.contentType);
        if (!bodySerializer) {
          if (/^application\/(?:[\w.+-]+\+)?json$/i.test(inputs.body.contentType)) bodySerializer = JSON.stringify;
          else if (inputs.body.contentType === 'application/x-www-form-urlencoded') bodySerializer = urlSearchParamsBodySerializer.bodySerializer;
          else if (inputs.body.contentType === 'multipart/form-data') {
            bodySerializer = formDataBodySerializer.bodySerializer;
            headers.delete('Content-Type');
          }
        }
      }
    } catch (cause) { return dynamicFailure(cause, options); }
    return await (options?.client ?? this.client).request<unknown, unknown, ThrowOnError, Style>({
      querySerializer: createQuerySerializer({ parameters: serialization }),
      ...options, method: operation.method.toUpperCase() as Uppercase<HttpMethod>, url: path, path: inputs.path, query, headers,
      ...(inputs.body === undefined ? {} : { body: inputs.body.value, bodySerializer }),
    }) as Awaited<RequestResult<unknown, unknown, ThrowOnError, Style>>;
  }
}
