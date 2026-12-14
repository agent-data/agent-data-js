import { TsDsl, TypeTsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, NodeScope, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/or.d.ts
type Type = NodeName | ts.TypeNode | TypeTsDsl;
declare const Mixed: abstract new () => TsDsl<ts.UnionTypeNode, "typescript">;
declare class TypeOrTsDsl extends Mixed {
  readonly '~dsl' = "TypeOrTsDsl";
  scope: NodeScope;
  protected _types: Array<Ref<Type>>;
  constructor(...nodes: Array<Type>);
  analyze(ctx: AnalysisContext): void;
  types(...nodes: Array<Type>): this;
  toAst(): ts.UnionTypeNode;
}
//#endregion
export { TypeOrTsDsl };