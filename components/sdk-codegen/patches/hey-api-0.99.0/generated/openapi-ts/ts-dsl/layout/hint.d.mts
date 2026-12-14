import { TsDslContext } from "../utils/context.mjs";
import { TsDsl } from "../base.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import { MaybeArray } from "@hey-api/types";
import ts from "typescript";

//#region src/ts-dsl/layout/hint.d.ts
type HintMaybeLazy<T> = ((ctx: TsDslContext) => T) | T;
type HintFn = (d: HintTsDsl) => void;
type HintLines = HintMaybeLazy<MaybeArray<string>>;
declare class HintTsDsl extends TsDsl<ts.Node> {
  readonly '~dsl' = "HintTsDsl";
  protected _lines: Array<HintLines>;
  constructor(lines?: HintLines, fn?: HintFn);
  analyze(ctx: AnalysisContext): void;
  add(lines: HintLines): this;
  apply<T extends ts.Node>(node: T): T;
  toAst(): ts.Identifier;
}
//#endregion
export { HintFn, HintLines, HintTsDsl };