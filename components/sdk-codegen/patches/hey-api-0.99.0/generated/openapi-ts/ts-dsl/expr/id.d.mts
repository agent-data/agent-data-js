import { TsDsl } from "../base.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/id.d.ts
declare const Mixed: abstract new () => TsDsl<ts.Identifier, "typescript">;
declare class IdTsDsl extends Mixed {
  readonly '~dsl' = "IdTsDsl";
  constructor(name: string);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.Identifier;
}
//#endregion
export { IdTsDsl };