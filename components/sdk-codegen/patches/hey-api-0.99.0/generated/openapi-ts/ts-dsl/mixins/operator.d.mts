import { BinaryTsDsl } from "../expr/binary.mjs";
import { MaybeTsDsl } from "../base.mjs";
import { Node, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/mixins/operator.d.ts
type Expr = NodeName | MaybeTsDsl<ts.Expression>;
interface OperatorMethods extends Node {
  /** Logical AND — `this && expr` */
  and(expr: Expr): BinaryTsDsl;
  /** Creates an assignment expression (e.g., `this = expr`). */
  assign(expr: Expr): BinaryTsDsl;
  /** Nullish coalescing — `this ?? expr` */
  coalesce(expr: Expr): BinaryTsDsl;
  /** Division — `this / expr` */
  div(expr: Expr): BinaryTsDsl;
  /** Strict equality — `this === expr` */
  eq(expr: Expr): BinaryTsDsl;
  /** Greater than — `this > expr` */
  gt(expr: Expr): BinaryTsDsl;
  /** Greater than or equal — `this >= expr` */
  gte(expr: Expr): BinaryTsDsl;
  /** Loose equality — `this == expr` */
  looseEq(expr: Expr): BinaryTsDsl;
  /** Loose inequality — `this != expr` */
  looseNeq(expr: Expr): BinaryTsDsl;
  /** Less than — `this < expr` */
  lt(expr: Expr): BinaryTsDsl;
  /** Less than or equal — `this <= expr` */
  lte(expr: Expr): BinaryTsDsl;
  /** Subtraction — `this - expr` */
  minus(expr: Expr): BinaryTsDsl;
  /** Strict inequality — `this !== expr` */
  neq(expr: Expr): BinaryTsDsl;
  /** Nullish assignment — `this ??= expr` */
  nullishAssign(expr: Expr): BinaryTsDsl;
  /** Logical OR — `this || expr` */
  or(expr: Expr): BinaryTsDsl;
  /** Addition — `this + expr` */
  plus(expr: Expr): BinaryTsDsl;
  /** Multiplication — `this * expr` */
  times(expr: Expr): BinaryTsDsl;
}
//#endregion
export { OperatorMethods };