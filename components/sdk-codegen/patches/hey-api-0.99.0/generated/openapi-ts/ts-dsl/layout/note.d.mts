import { TsDslContext } from "../utils/context.mjs";
import { TsDsl } from "../base.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import { MaybeArray } from "@hey-api/types";
import ts from "typescript";

//#region src/ts-dsl/layout/note.d.ts
type NoteMaybeLazy<T> = ((ctx: TsDslContext) => T) | T;
type NoteFn = (d: NoteTsDsl) => void;
type NoteLines = NoteMaybeLazy<MaybeArray<string>>;
declare class NoteTsDsl extends TsDsl<ts.Node> {
  readonly '~dsl' = "NoteTsDsl";
  protected _lines: Array<NoteLines>;
  constructor(lines?: NoteLines, fn?: NoteFn);
  analyze(ctx: AnalysisContext): void;
  add(lines: NoteLines): this;
  apply<T extends ts.Node>(node: T): T;
  toAst(): ts.Identifier;
}
//#endregion
export { NoteFn, NoteLines, NoteTsDsl };