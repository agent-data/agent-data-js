import { TsDsl, TypeTsDsl } from "../base.mjs";
import { AnalysisContext, NodeScope } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/tuple.d.ts
type TupleElement = string | ts.TypeNode | TypeTsDsl;
declare const Mixed: abstract new () => TsDsl<ts.TupleTypeNode, "typescript">;
declare class TypeTupleTsDsl extends Mixed {
  readonly '~dsl' = "TypeTupleTsDsl";
  scope: NodeScope;
  protected _elements: Array<TupleElement>;
  constructor(...nodes: Array<TupleElement>);
  analyze(ctx: AnalysisContext): void;
  elements(...types: Array<TupleElement>): this;
  toAst(): ts.TupleTypeNode;
}
//#endregion
export { TypeTupleTsDsl };