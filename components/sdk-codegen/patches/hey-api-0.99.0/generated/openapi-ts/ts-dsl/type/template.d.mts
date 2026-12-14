import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeScope } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/template.d.ts
declare const Mixed: abstract new () => TsDsl<ts.TemplateLiteralTypeNode, "typescript">;
declare class TypeTemplateTsDsl extends Mixed {
  readonly '~dsl' = "TypeTemplateTsDsl";
  scope: NodeScope;
  protected parts: Array<string | MaybeTsDsl<ts.TypeNode>>;
  constructor(value?: string | MaybeTsDsl<ts.TypeNode>);
  analyze(ctx: AnalysisContext): void;
  /** Adds a raw string segment or embedded type expression. */
  add(part: string | MaybeTsDsl<ts.TypeNode>): this;
  toAst(): ts.TemplateLiteralTypeNode;
}
//#endregion
export { TypeTemplateTsDsl };