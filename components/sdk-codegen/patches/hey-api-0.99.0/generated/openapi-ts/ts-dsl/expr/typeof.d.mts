import { MixinCtor } from "../mixins/types.mjs";
import { OperatorMethods } from "../mixins/operator.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/typeof.d.ts
type TypeOfExpr = NodeName | MaybeTsDsl<ts.Expression>;
type TypeOfExprCtor = (expr: TypeOfExpr) => TypeOfExprTsDsl;
declare const Mixed: MixinCtor<abstract new () => TsDsl<ts.TypeOfExpression, "typescript">, OperatorMethods>;
declare class TypeOfExprTsDsl extends Mixed {
  readonly '~dsl' = "TypeOfExprTsDsl";
  protected _expr: TypeOfExpr;
  constructor(expr: TypeOfExpr);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.TypeOfExpression;
}
//#endregion
export { TypeOfExpr, TypeOfExprCtor, TypeOfExprTsDsl };