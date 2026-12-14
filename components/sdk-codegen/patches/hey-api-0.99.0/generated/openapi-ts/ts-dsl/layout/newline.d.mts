import { TsDsl } from "../base.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/layout/newline.d.ts
declare class NewlineTsDsl extends TsDsl<ts.Identifier> {
  readonly '~dsl' = "NewlineTsDsl";
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.Identifier;
}
//#endregion
export { NewlineTsDsl };