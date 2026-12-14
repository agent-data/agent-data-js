import { MixinCtor } from "../mixins/types.mjs";
import { AsMethods } from "../mixins/as.mjs";
import { TsDsl } from "../base.mjs";
import { ts as ts$1 } from "../../ts-compiler/index.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/literal.d.ts
declare const Mixed: MixinCtor<abstract new () => TsDsl<ts.BigIntLiteral | ts.BooleanLiteral | ts.NullLiteral | ts.NumericLiteral | ts.PrefixUnaryExpression | ts.StringLiteral, "typescript">, AsMethods>;
declare class LiteralTsDsl extends Mixed {
  readonly '~dsl' = "LiteralTsDsl";
  protected value: ts$1.LiteralValue;
  constructor(value: ts$1.LiteralValue);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.BigIntLiteral | ts.TrueLiteral | ts.FalseLiteral | ts.NullLiteral | ts.NumericLiteral | ts.PrefixUnaryExpression | ts.StringLiteral;
}
//#endregion
export { LiteralTsDsl };