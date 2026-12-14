import { MixinCtor } from "../mixins/types.mjs";
import { ExprMethods } from "../mixins/expr.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/await.d.ts
type AwaitExpr = NodeName | MaybeTsDsl<ts.Expression>;
type AwaitCtor = (expr: AwaitExpr) => AwaitTsDsl;
declare const Mixed: MixinCtor<abstract new () => TsDsl<ts.AwaitExpression, "typescript">, ExprMethods>;
declare class AwaitTsDsl extends Mixed {
  readonly '~dsl' = "AwaitTsDsl";
  protected _awaitExpr: Ref<AwaitExpr>;
  constructor(expr: AwaitExpr);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.AwaitExpression;
}
//#endregion
export { AwaitCtor, AwaitExpr, AwaitTsDsl };