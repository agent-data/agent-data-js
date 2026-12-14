import { DoExpr } from "../mixins/do.mjs";
import { TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/stmt/try.d.ts
declare const Mixed: abstract new () => TsDsl<ts.TryStatement, "typescript">;
declare class TryTsDsl extends Mixed {
  readonly '~dsl' = "TryTsDsl";
  protected _catch?: Array<DoExpr>;
  protected _catchArg?: NodeName;
  protected _finally?: Array<DoExpr>;
  protected _try?: Array<DoExpr>;
  constructor(...tryBlock: Array<DoExpr>);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  catch(...items: Array<DoExpr>): this;
  catchArg(arg: NodeName): this;
  finally(...items: Array<DoExpr>): this;
  try(...items: Array<DoExpr>): this;
  toAst(): ts.TryStatement;
  $validate(): asserts this is this & {
    _try: Array<DoExpr>;
  };
  private missingRequiredCalls;
}
//#endregion
export { TryTsDsl };