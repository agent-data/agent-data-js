import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/stmt/return.d.ts
type ReturnExpr = NodeName | MaybeTsDsl<ts.Expression>;
type ReturnCtor = (expr?: ReturnExpr) => ReturnTsDsl;
declare const Mixed: abstract new () => TsDsl<ts.ReturnStatement, "typescript">;
declare class ReturnTsDsl extends Mixed {
  readonly '~dsl' = "ReturnTsDsl";
  protected _returnExpr?: Ref<ReturnExpr>;
  constructor(expr?: ReturnExpr);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.ReturnStatement;
}
//#endregion
export { ReturnCtor, ReturnExpr, ReturnTsDsl };