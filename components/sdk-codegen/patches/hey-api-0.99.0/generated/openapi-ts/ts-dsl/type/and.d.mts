import { TsDsl, TypeTsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, NodeScope, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/and.d.ts
type Type = NodeName | ts.TypeNode | TypeTsDsl;
declare const Mixed: abstract new () => TsDsl<ts.IntersectionTypeNode, "typescript">;
declare class TypeAndTsDsl extends Mixed {
  readonly '~dsl' = "TypeAndTsDsl";
  scope: NodeScope;
  protected _types: Array<Ref<Type>>;
  constructor(...nodes: Array<Type>);
  analyze(ctx: AnalysisContext): void;
  types(...nodes: Array<Type>): this;
  toAst(): ts.IntersectionTypeNode;
}
//#endregion
export { TypeAndTsDsl };