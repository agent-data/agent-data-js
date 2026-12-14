import { TsDslContext } from "./context.mjs";
import { TsDsl } from "../base.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/utils/lazy.d.ts
type LazyThunk<T extends ts.Node> = (ctx: TsDslContext) => TsDsl<T>;
declare class LazyTsDsl<T extends ts.Node = ts.Node> extends TsDsl<T> {
  readonly '~dsl' = "LazyTsDsl";
  private _thunk;
  private _result?;
  constructor(thunk: LazyThunk<T>);
  analyze(ctx: AnalysisContext): void;
  toResult(): TsDsl<T>;
  toAst(): T;
}
//#endregion
export { LazyThunk, LazyTsDsl };