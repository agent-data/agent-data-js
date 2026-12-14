import { MixinCtor } from "../mixins/types.mjs";
import { ExprMethods } from "../mixins/expr.mjs";
import { AsMethods } from "../mixins/as.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/binary.d.ts
type Expr = NodeName | MaybeTsDsl<ts.Expression>;
type Op = Operator | ts.BinaryOperator;
type Operator = '!=' | '!==' | '&&' | '*' | '+' | '-' | '/' | '<' | '<=' | '=' | '==' | '===' | '>' | '>=' | '??' | '??=' | '||';
declare const Mixed: MixinCtor<MixinCtor<abstract new () => TsDsl<ts.BinaryExpression, "typescript">, ExprMethods>, AsMethods>;
declare class BinaryTsDsl extends Mixed {
  readonly '~dsl' = "BinaryTsDsl";
  protected _base: Ref<Expr>;
  protected _expr?: Ref<Expr>;
  protected _op?: Op;
  constructor(base: Expr, op?: Op, expr?: Expr);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  /** Logical AND — `this && expr` */
  and(expr: Expr): this;
  /** Creates an assignment expression (e.g., `this = expr`). */
  assign(expr: Expr): this;
  /** Nullish coalescing — `this ?? expr` */
  coalesce(expr: Expr): this;
  /** Division — `this / expr` */
  div(expr: Expr): this;
  /** Strict equality — `this === expr` */
  eq(expr: Expr): this;
  /** Greater than — `this > expr` */
  gt(expr: Expr): this;
  /** Greater than or equal — `this >= expr` */
  gte(expr: Expr): this;
  /** Loose equality — `this == expr` */
  looseEq(expr: Expr): this;
  /** Loose inequality — `this != expr` */
  looseNeq(expr: Expr): this;
  /** Less than — `this < expr` */
  lt(expr: Expr): this;
  /** Less than or equal — `this <= expr` */
  lte(expr: Expr): this;
  /** Subtraction — `this - expr` */
  minus(expr: Expr): this;
  /** Strict inequality — `this !== expr` */
  neq(expr: Expr): this;
  /** Nullish assignment — `this ??= expr` */
  nullishAssign(expr: Expr): this;
  /** Logical OR — `this || expr` */
  or(expr: Expr): this;
  /** Addition — `this + expr` */
  plus(expr: Expr): this;
  /** Multiplication — `this * expr` */
  times(expr: Expr): this;
  toAst(): ts.BinaryExpression;
  $validate(): asserts this is this & {
    _expr: Ref<Expr>;
    _op: Op;
  };
  private missingRequiredCalls;
  /** Sets the binary operator and right-hand operand for this expression. */
  private opAndExpr;
  private opToToken;
}
//#endregion
export { BinaryTsDsl };