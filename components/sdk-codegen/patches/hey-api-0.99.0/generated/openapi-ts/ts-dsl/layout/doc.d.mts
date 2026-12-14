import { TsDslContext } from "../utils/context.mjs";
import { TsDsl } from "../base.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import { MaybeArray } from "@hey-api/types";
import ts from "typescript";

//#region src/ts-dsl/layout/doc.d.ts
type DocMaybeLazy<T> = ((ctx: TsDslContext) => T) | T;
type DocFn = (d: DocTsDsl) => void;
type DocLines = DocMaybeLazy<MaybeArray<string>>;
declare class DocTsDsl extends TsDsl<ts.Node> {
  readonly '~dsl' = "DocTsDsl";
  protected _lines: Array<DocLines>;
  constructor(lines?: DocLines, fn?: DocFn);
  analyze(ctx: AnalysisContext): void;
  add(lines: DocLines): this;
  apply<T extends ts.Node>(node: T): T;
  toAst(): ts.Identifier;
}
//#endregion
export { DocFn, DocLines, DocTsDsl };