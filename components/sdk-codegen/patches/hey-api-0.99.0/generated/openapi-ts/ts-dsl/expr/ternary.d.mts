import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/ternary.d.ts
declare const Mixed: abstract new () => TsDsl<ts.ConditionalExpression, "typescript">;
declare class TernaryTsDsl extends Mixed {
  readonly '~dsl' = "TernaryTsDsl";
  protected _condition?: string | MaybeTsDsl<ts.Expression>;
  protected _then?: string | MaybeTsDsl<ts.Expression>;
  protected _else?: string | MaybeTsDsl<ts.Expression>;
  constructor(condition?: string | MaybeTsDsl<ts.Expression>);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  condition(condition: string | MaybeTsDsl<ts.Expression>): this;
  do(expr: string | MaybeTsDsl<ts.Expression>): this;
  otherwise(expr: string | MaybeTsDsl<ts.Expression>): this;
  toAst(): ts.ConditionalExpression;
  $validate(): asserts this is this & {
    _condition: string | MaybeTsDsl<ts.Expression>;
    _else: string | MaybeTsDsl<ts.Expression>;
    _then: string | MaybeTsDsl<ts.Expression>;
  };
  private missingRequiredCalls;
}
//#endregion
export { TernaryTsDsl };