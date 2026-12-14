import { MixinCtor } from "../mixins/types.mjs";
import { DoExpr, DoMethods } from "../mixins/do.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/stmt/if.d.ts
type IfCondition = NodeName | MaybeTsDsl<ts.Expression>;
declare const Mixed: MixinCtor<abstract new () => TsDsl<ts.IfStatement, "typescript">, DoMethods>;
declare class IfTsDsl extends Mixed {
  readonly '~dsl' = "IfTsDsl";
  protected _condition?: IfCondition;
  protected _else?: Array<DoExpr>;
  constructor(condition?: IfCondition);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  condition(condition: IfCondition): this;
  otherwise(...items: Array<DoExpr>): this;
  toAst(): ts.IfStatement;
  $validate(): asserts this is this & {
    _condition: IfCondition;
  };
  private missingRequiredCalls;
}
//#endregion
export { IfCondition, IfTsDsl };