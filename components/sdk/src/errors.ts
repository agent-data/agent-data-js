export type AgentDataErrorKind = 'preparation' | 'response-unavailable' | 'http' | 'response-processing' | 'operation' | 'wait-stopped';
export type JobSearchPhase='submission'|'status'|'execution'|'page'|'wait'|'cancellation';

function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}

export function serviceError(body: unknown) {
  const envelope = record(body);
  const error = record(envelope?.error);
  return {
    code: typeof error?.code === 'string' ? error.code : undefined,
    message: typeof error?.message === 'string' ? error.message : undefined,
    requestId: typeof error?.request_id === 'string' ? error.request_id : undefined,
    // The jobs producer can persist identity before native admission is confirmed.
    searchId: typeof error?.searchId === 'string' ? error.searchId : undefined,
  };
}

export class AgentDataError extends Error {
  readonly phase?:JobSearchPhase;
  readonly searchId?:string;
  readonly cursor?:string;
  readonly kind: AgentDataErrorKind;
  readonly request?: Request;
  readonly response?: Response;
  readonly status?: number;
  readonly code?: string;
  readonly requestId?: string;
  readonly body?: unknown;
  readonly bodyText?: string;

  constructor(message: string, evidence: {
    kind: AgentDataErrorKind;
    cause: unknown;
    request?: Request;
    response?: Response;
    body?: unknown;
    bodyText?: string;
    code?:string; requestId?:string; phase?:JobSearchPhase; searchId?:string; cursor?:string;
  }) {
    super(message, { cause: evidence.cause });
    this.name = 'AgentDataError';
    this.kind = evidence.kind;
    this.request = evidence.request;
    this.response = evidence.response;
    this.status = evidence.response?.status;
    this.body = evidence.body;
    this.bodyText = evidence.bodyText;
    const service = serviceError(evidence.body);
    this.phase=evidence.phase; this.searchId=evidence.searchId??service.searchId; this.cursor=evidence.cursor;
    this.code = evidence.code ?? service.code;
    this.requestId = evidence.requestId ?? evidence.response?.headers.get('x-request-id') ?? service.requestId;
  }
}
