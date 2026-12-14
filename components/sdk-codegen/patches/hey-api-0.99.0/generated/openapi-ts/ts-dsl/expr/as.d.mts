import { MixinCtor } from "../mixins/types.mjs";
import { ExprMethods } from "../mixins/expr.mjs";
import { AsMethods } from "../mixins/as.mjs";
import { MaybeTsDsl, TsDsl, TypeTsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/as.d.ts
type AsExpr = NodeName | MaybeTsDsl<ts.Expression>;
type AsType = NodeName | TypeTsDsl;
type AsCtor = (expr: AsExpr, type: AsType) => AsTsDsl;
declare const Mixed: MixinCtor<MixinCtor<abstract new () => TsDsl<ts.AsExpression, "typescript">, ExprMethods>, AsMethods>;
declare class AsTsDsl extends Mixed {
  readonly '~dsl' = "AsTsDsl";
  protected expr: Ref<AsExpr>;
  protected type: Ref<AsType>;
  constructor(expr: AsExpr, type: AsType);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.AsExpression;
}
//#endregion
export { AsCtor, AsExpr, AsTsDsl, AsType };