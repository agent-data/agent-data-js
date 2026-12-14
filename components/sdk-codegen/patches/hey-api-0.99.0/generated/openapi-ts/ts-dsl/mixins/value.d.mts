import { MaybeTsDsl } from "../base.mjs";
import { Node } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/mixins/value.d.ts
type ValueExpr = string | MaybeTsDsl<ts.Expression>;
interface ValueMethods extends Node {
  $value(): ts.Expression | undefined;
  /** Sets the initializer expression (e.g., `= expr`). */
  assign(expr: ValueExpr): this;
}
//#endregion
export { ValueMethods };