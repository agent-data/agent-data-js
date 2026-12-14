import type {Platform} from './generated/sdk.gen.js';
import type {FindJobsSourcesResponses,FindJobsStartSearchResponses,FindJobsGetSearchResponses,FindJobsCancelSearchResponses,JobSearchCriteria,JobSearch,JobPage,JobSources} from './generated/types.gen.js';
import type {RequestResult,ResponseStyle} from './generated/client/index.js';
import type {RequestOptions} from './request-options.js';
import {AgentDataError,type JobSearchPhase} from './errors.js';

export type JobView=JobPage['view'];
export type JobBasicPage=Extract<JobPage,{view:'basic'}>;
export type JobFullPage=Extract<JobPage,{view:'full'}>;
export type JobBasicRecord=JobBasicPage['results'][number];
export type JobFullRecord=JobFullPage['results'][number];
export type JobSearchSucceeded=Extract<JobSearch,{status:'succeeded'}>;
export type JobSource=JobSources[number];
export type JobPageFor<V extends JobView>=Extract<JobPage,{view:V}>;
export type JobStartOptions<T extends boolean=true,S extends ResponseStyle='fields'>=RequestOptions<T,S>&{idempotencyKey?:string};
export type JobPageOptions<V extends JobView='basic',T extends boolean=true,S extends ResponseStyle='fields'>=RequestOptions<T,S>&{view?:V};
export interface JobSearchResponse {
  phase:'submission'|'status'|'page'; searchId:string; data:JobSearch|JobPage; request:Request; response:Response;
}
export type JobWaitOptions=Omit<RequestOptions<true,'fields'>,'throwOnError'|'responseStyle'> & {
  /** Poll cadence override. By default, use Retry-After or the server's one-second guidance. */
  pollIntervalMs?:number;
  /** Observe each received state, including the accepted ID before waiting. */
  onSearch?:(search:JobSearch)=>void|Promise<void>;
  /** Observe each HTTP exchange; compound helpers have no single native response. */
  onResponse?:(exchange:JobSearchResponse)=>void|Promise<void>;
};
export type JobSearchOptions<V extends JobView='basic'>=JobWaitOptions & {view?:V;idempotencyKey?:string};

function requestOptions(options:JobWaitOptions):RequestOptions<true,'fields'> {
  const {pollIntervalMs,onSearch,onResponse,...request}=options;
  return {...request,throwOnError:true,responseStyle:'fields'};
}
function contextual(cause:unknown,phase:JobSearchPhase,searchId?:string,cursor?:string):AgentDataError {
  const native=cause instanceof AgentDataError?cause:undefined;
  return new AgentDataError(cause instanceof Error?cause.message:'Job search failed',{
    kind:native?.kind??'response-processing',cause,request:native?.request,response:native?.response,
    body:native?.body,bodyText:native?.bodyText,code:native?.code,requestId:native?.requestId,
    // Keep the failing boundary; outer helpers only fill missing recovery facts.
    phase:native?.phase??phase,searchId:native?.searchId??searchId,cursor:native?.cursor??cursor,
  });
}
function stopped(signal:AbortSignal|null|undefined,searchId:string):void {
  if(signal?.aborted)throw new AgentDataError('Stopped waiting. This wait did not request remote cancellation.',{kind:'wait-stopped',cause:signal.reason,code:'wait_stopped',phase:'wait',searchId});
}
function pause(milliseconds:number,signal:AbortSignal|null|undefined,searchId:string):Promise<void> {
  stopped(signal,searchId);
  return new Promise((resolve,reject)=>{
    const finish=()=>{signal?.removeEventListener('abort',abort);resolve();};
    const timer=setTimeout(finish,milliseconds);
    const abort=()=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);try{stopped(signal,searchId);}catch(error){reject(error);}};
    signal?.addEventListener('abort',abort,{once:true});
  });
}
function pollDelay(response:Response,override:number|undefined):number {
  if(override!==undefined)return override;
  const guidance=response.headers.get('retry-after');
  if(guidance!==null){const seconds=Number(guidance);if(Number.isFinite(seconds)&&seconds>=0)return seconds*1000;const date=Date.parse(guidance);if(Number.isFinite(date))return Math.max(0,date-Date.now());}
  return 1000;
}

/** Typed job searches and saved results, using the configured platform client. */
export class Jobs {
  constructor(private readonly platform:Platform) {}
  listSources<T extends boolean=true,S extends ResponseStyle='fields'>(options?:RequestOptions<T,S>) {
    return this.platform.findJobsSources(options) as RequestResult<FindJobsSourcesResponses,unknown,T,S>;
  }
  startSearch<T extends boolean=true,S extends ResponseStyle='fields'>(criteria:JobSearchCriteria,options?:JobStartOptions<T,S>) {
    const {idempotencyKey,...request}=options??{};
    return (this.platform.findJobsStartSearch({jobSearchCriteria:criteria,...(idempotencyKey===undefined?{}:{'Idempotency-Key':idempotencyKey})},request) as RequestResult<FindJobsStartSearchResponses,unknown,T,S>).catch(cause=>{throw contextual(cause,'submission');}) as RequestResult<FindJobsStartSearchResponses,unknown,T,S>;
  }
  getSearch<T extends boolean=true,S extends ResponseStyle='fields'>(id:string,options?:RequestOptions<T,S>) {
    return (this.platform.findJobsGetSearch({id},options) as RequestResult<FindJobsGetSearchResponses,unknown,T,S>).catch(cause=>{throw contextual(cause,'status',id);}) as RequestResult<FindJobsGetSearchResponses,unknown,T,S>;
  }
  cancelSearch<T extends boolean=true,S extends ResponseStyle='fields'>(id:string,options?:RequestOptions<T,S>) {
    return (this.platform.findJobsCancelSearch({id},options) as RequestResult<FindJobsCancelSearchResponses,unknown,T,S>).catch(cause=>{throw contextual(cause,'cancellation',id);}) as RequestResult<FindJobsCancelSearchResponses,unknown,T,S>;
  }
  getPage<T extends boolean=true,S extends ResponseStyle='fields'>(cursor:string,options?:JobPageOptions<'basic',T,S>):RequestResult<{200:JobBasicPage},unknown,T,S>;
  getPage<V extends JobView,T extends boolean=true,S extends ResponseStyle='fields'>(cursor:string,options:RequestOptions<T,S>&{view:V}):RequestResult<{200:JobPageFor<V>},unknown,T,S>;
  getPage<T extends boolean=true,S extends ResponseStyle='fields'>(cursor:string,options:JobPageOptions<JobView,T,S>):RequestResult<{200:JobPage},unknown,T,S>;
  getPage<T extends boolean=true,S extends ResponseStyle='fields'>(cursor:string,options?:JobPageOptions<JobView,T,S>) {
    const {view,...request}=options??{};
    return (this.platform.findJobsGetPage({cursor,view},request) as unknown as RequestResult<{200:JobPage},unknown,T,S>).catch(cause=>{throw contextual(cause,'page',undefined,cursor);}) as RequestResult<{200:JobPage},unknown,T,S>;
  }
  /** Poll the same operation. No page purchase, new submission, or request retry. */
  async waitForSearch(id:string,options:JobWaitOptions={}):Promise<JobSearchSucceeded> {
    return this.wait(id,options);
  }
  private async wait(id:string,options:JobWaitOptions,initial?:Awaited<RequestResult<FindJobsGetSearchResponses,unknown,true>>):Promise<JobSearchSucceeded> {
    let received=initial;
    while(true) {
      if(!received){stopped(options.signal,id);try{received=await this.getSearch(id,requestOptions(options));}catch(cause){stopped(options.signal,id);throw contextual(cause,'status',id);}
        try{await options.onResponse?.({phase:'status',searchId:id,...received});}catch(cause){throw contextual(cause,'status',id);}
      }
      const state=received.data;
      try{await options.onSearch?.(state);}catch(cause){throw contextual(cause,'status',id);}
      if(state.status==='succeeded')return state;
      if(state.status==='failed'||state.status==='cancelled') {
        const failure=state.status==='failed'?state.error:{code:'search_cancelled',message:'The search was cancelled. No saved result page is available.'};
        throw new AgentDataError(failure.message,{kind:'operation',cause:state,body:state,request:received.request,response:received.response,code:failure.code,requestId:'requestId'in failure?failure.requestId:undefined,phase:'execution',searchId:id});
      }
      await pause(pollDelay(received.response,options.pollIntervalMs),options.signal,id);
      received=undefined;
    }
  }
  /** Submit once, wait for completion, then read the first saved page. */
  search(criteria:JobSearchCriteria,options?:JobSearchOptions<'basic'>):Promise<JobBasicPage>;
  search<V extends JobView>(criteria:JobSearchCriteria,options:JobSearchOptions<V>&{view:V}):Promise<JobPageFor<V>>;
  search(criteria:JobSearchCriteria,options:JobSearchOptions<JobView>):Promise<JobPage>;
  async search(criteria:JobSearchCriteria,options:JobSearchOptions<JobView>={}):Promise<JobPage> {
    const {view,idempotencyKey,...waitOptions}=options;
    let accepted:Awaited<RequestResult<FindJobsStartSearchResponses,unknown,true>>;
    try{accepted=await this.startSearch(criteria,{...requestOptions(waitOptions),idempotencyKey});}catch(cause){throw contextual(cause,'submission');}
    const id=accepted.data.id;
    try{await options.onResponse?.({phase:'submission',searchId:id,...accepted});}catch(cause){throw contextual(cause,'submission',id);}
    const complete=await this.wait(id,waitOptions,accepted);
    const cursor=complete.result.firstPageCursor;
    try{
      const page=await this.getPage(cursor,{...requestOptions(waitOptions),view});
      await options.onResponse?.({phase:'page',searchId:id,...page});
      return page.data;
    }catch(cause){throw contextual(cause,'page',id,cursor);}
  }
}
