import { TsDsl } from "../base.mjs";
import { ts as ts$1 } from "../../ts-compiler/index.mjs";
import { AnalysisContext, NodeScope } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/literal.d.ts
declare const Mixed: abstract new () => TsDsl<ts.LiteralTypeNode, "typescript">;
declare class TypeLiteralTsDsl extends Mixed {
  readonly '~dsl' = "TypeLiteralTsDsl";
  scope: NodeScope;
  protected value: ts$1.LiteralValue;
  constructor(value: ts$1.LiteralValue);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.LiteralTypeNode;
}
//#endregion
export { TypeLiteralTsDsl };