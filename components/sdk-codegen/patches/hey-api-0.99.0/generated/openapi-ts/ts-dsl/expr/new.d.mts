import { MixinCtor } from "../mixins/types.mjs";
import { TypeArgsMethods } from "../mixins/type-args.mjs";
import { ExprMethods } from "../mixins/expr.mjs";
import { AsMethods } from "../mixins/as.mjs";
import { ArgsMethods } from "../mixins/args.mjs";
import { SpreadMethods } from "../mixins/spread.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/new.d.ts
type NewArgs = ReadonlyArray<NewExpr | undefined>;
type NewExpr = NodeName | MaybeTsDsl<ts.Expression>;
type NewCtor = (expr: NewExpr, ...args: NewArgs) => NewTsDsl;
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.NewExpression, "typescript">, TypeArgsMethods>, SpreadMethods>, ExprMethods>, AsMethods>, ArgsMethods>;
declare class NewTsDsl extends Mixed {
  readonly '~dsl' = "NewTsDsl";
  protected _newExpr: Ref<NewExpr>;
  constructor(expr: NewExpr, ...args: NewArgs);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.NewExpression;
}
//#endregion
export { NewCtor, NewExpr, NewTsDsl };