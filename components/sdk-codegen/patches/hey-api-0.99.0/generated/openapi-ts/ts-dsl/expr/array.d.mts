import { MixinCtor } from "../mixins/types.mjs";
import { ExprMethods } from "../mixins/expr.mjs";
import { AsMethods } from "../mixins/as.mjs";
import { SpreadMethods } from "../mixins/spread.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { LayoutMethods } from "../mixins/layout.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/array.d.ts
type ArrayExpr = string | number | boolean | MaybeTsDsl<ts.Expression>;
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.ArrayLiteralExpression, "typescript">, SpreadMethods>, LayoutMethods>, ExprMethods>, AsMethods>;
declare class ArrayTsDsl extends Mixed {
  readonly '~dsl' = "ArrayTsDsl";
  protected _elements: Array<MaybeTsDsl<ts.Expression>>;
  constructor(...exprs: Array<ArrayExpr>);
  analyze(ctx: AnalysisContext): void;
  /** Adds a single array element. */
  element(expr: ArrayExpr): this;
  /** Adds multiple array elements. */
  elements(...exprs: ReadonlyArray<ArrayExpr>): this;
  toAst(): ts.ArrayLiteralExpression;
}
//#endregion
export { ArrayTsDsl };