import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/prefix.d.ts
type PrefixExpr = string | MaybeTsDsl<ts.Expression>;
type PrefixOp = ts.PrefixUnaryOperator;
declare const Mixed: abstract new () => TsDsl<ts.PrefixUnaryExpression, "typescript">;
declare class PrefixTsDsl extends Mixed {
  readonly '~dsl' = "PrefixTsDsl";
  protected _expr?: PrefixExpr;
  protected _op?: PrefixOp;
  constructor(expr?: PrefixExpr, op?: PrefixOp);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  /** Sets the operand (the expression being prefixed). */
  expr(expr: PrefixExpr): this;
  /** Sets the operator to MinusToken for negation (`-`). */
  neg(): this;
  /** Sets the operator to ExclamationToken for logical NOT (`!`). */
  not(): this;
  /** Sets the operator (e.g., `ts.SyntaxKind.ExclamationToken` for `!`). */
  op(op: PrefixOp): this;
  toAst(): ts.PrefixUnaryExpression;
  $validate(): asserts this is this & {
    _expr: PrefixExpr;
    _op: PrefixOp;
  };
  private missingRequiredCalls;
}
//#endregion
export { PrefixExpr, PrefixTsDsl };