import { MixinCtor } from "../mixins/types.mjs";
import { TypeExprMethods } from "../mixins/type-expr.mjs";
import { MaybeTsDsl, TsDsl, TypeTsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, NodeScope, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/query.d.ts
type TypeQueryExpr = NodeName | MaybeTsDsl<TypeTsDsl | ts.Expression>;
type TypeQueryCtor = (expr: TypeQueryExpr) => TypeQueryTsDsl;
declare const Mixed: MixinCtor<abstract new () => TsDsl<ts.TypeQueryNode, "typescript">, TypeExprMethods>;
declare class TypeQueryTsDsl extends Mixed {
  readonly '~dsl' = "TypeQueryTsDsl";
  scope: NodeScope;
  protected _expr: Ref<TypeQueryExpr>;
  constructor(expr: TypeQueryExpr);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.TypeQueryNode;
}
//#endregion
export { TypeQueryCtor, TypeQueryExpr, TypeQueryTsDsl };