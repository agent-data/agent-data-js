//#region src/plugins/@hey-api/client-next/bundle/utils.d.ts
type ErrInterceptor<Err, Res, Options> = (error: Err, /** response may be undefined due to a network error where no response object is produced */response: Res | undefined, options: Options) => Err | Promise<Err>;
type ReqInterceptor<Options> = (options: Options) => void | Promise<void>;
type ResInterceptor<Res, Options> = (response: Res, options: Options) => Res | Promise<Res>;
declare class Interceptors<Interceptor> {
  fns: Array<Interceptor | null>;
  clear(): void;
  eject(id: number | Interceptor): void;
  exists(id: number | Interceptor): boolean;
  getInterceptorIndex(id: number | Interceptor): number;
  update(id: number | Interceptor, fn: Interceptor): number | Interceptor | false;
  use(fn: Interceptor): number;
}
interface Middleware<Res, Err, Options> {
  error: Interceptors<ErrInterceptor<Err, Res, Options>>;
  request: Interceptors<ReqInterceptor<Options>>;
  response: Interceptors<ResInterceptor<Res, Options>>;
}
//#endregion
export { Middleware };