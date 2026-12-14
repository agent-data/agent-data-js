import { TsDsl } from "../base.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/stmt/stmt.d.ts
declare const Mixed: abstract new () => TsDsl<ts.Statement, "typescript">;
declare class StmtTsDsl extends Mixed {
  readonly '~dsl' = "StmtTsDsl";
  protected _inner: ts.Expression | ts.Statement | TsDsl<any>;
  constructor(inner: ts.Expression | ts.Statement | TsDsl<any>);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.Statement;
}
//#endregion
export { StmtTsDsl };