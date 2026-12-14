import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/stmt/throw.d.ts
declare const Mixed: abstract new () => TsDsl<ts.ThrowStatement, "typescript">;
declare class ThrowTsDsl extends Mixed {
  readonly '~dsl' = "ThrowTsDsl";
  protected error: string | MaybeTsDsl<ts.Expression>;
  protected msg?: string | MaybeTsDsl<ts.Expression>;
  protected useNew: boolean;
  constructor(error: string | MaybeTsDsl<ts.Expression>, useNew?: boolean);
  analyze(ctx: AnalysisContext): void;
  message(value: string | MaybeTsDsl<ts.Expression>): this;
  toAst(): ts.ThrowStatement;
}
//#endregion
export { ThrowTsDsl };