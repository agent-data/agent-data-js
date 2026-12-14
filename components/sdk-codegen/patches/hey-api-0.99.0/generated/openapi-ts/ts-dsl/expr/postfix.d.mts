import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/postfix.d.ts
type PostfixExpr = string | MaybeTsDsl<ts.Expression>;
type PostfixOp = ts.PostfixUnaryOperator;
declare const Mixed: abstract new () => TsDsl<ts.PostfixUnaryExpression, "typescript">;
declare class PostfixTsDsl extends Mixed {
  readonly '~dsl' = "PostfixTsDsl";
  protected _expr?: PostfixExpr;
  protected _op?: PostfixOp;
  constructor(expr?: PostfixExpr, op?: PostfixOp);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  /** Sets the operator to MinusMinusToken for decrement (`--`). */
  dec(): this;
  /** Sets the operand (the expression being postfixed). */
  expr(expr: PostfixExpr): this;
  /** Sets the operator to PlusPlusToken for increment (`++`). */
  inc(): this;
  /** Sets the operator (e.g., `ts.SyntaxKind.PlusPlusToken` for `++`). */
  op(op: PostfixOp): this;
  toAst(): ts.PostfixUnaryExpression;
  $validate(): asserts this is this & {
    _expr: PostfixExpr;
    _op: PostfixOp;
  };
  private missingRequiredCalls;
}
//#endregion
export { PostfixExpr, PostfixTsDsl };