import { MixinCtor } from "../mixins/types.mjs";
import { ExprMethods } from "../mixins/expr.mjs";
import { AsMethods } from "../mixins/as.mjs";
import { OperatorMethods } from "../mixins/operator.mjs";
import { TypeExprMethods } from "../mixins/type-expr.mjs";
import { SpreadMethods } from "../mixins/spread.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/expr.d.ts
type Id = NodeName | MaybeTsDsl<ts.Expression>;
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.Expression, "typescript">, TypeExprMethods>, SpreadMethods>, OperatorMethods>, ExprMethods>, AsMethods>;
declare class ExprTsDsl extends Mixed {
  readonly '~dsl' = "ExprTsDsl";
  protected _exprInput: Ref<Id>;
  constructor(id: Id);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.Expression;
}
//#endregion
export { ExprTsDsl };