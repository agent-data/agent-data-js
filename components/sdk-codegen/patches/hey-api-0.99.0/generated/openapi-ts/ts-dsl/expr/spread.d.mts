import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/spread.d.ts
type SpreadExpr = NodeName | MaybeTsDsl<ts.Expression>;
type SpreadCtor = (expr: SpreadExpr) => SpreadTsDsl;
declare const Mixed: abstract new () => TsDsl<ts.SpreadElement, "typescript">;
declare class SpreadTsDsl extends Mixed {
  readonly '~dsl' = "SpreadTsDsl";
  protected _expr: Ref<SpreadExpr>;
  constructor(expr: SpreadExpr);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.SpreadElement;
}
//#endregion
export { SpreadCtor, SpreadExpr, SpreadTsDsl };