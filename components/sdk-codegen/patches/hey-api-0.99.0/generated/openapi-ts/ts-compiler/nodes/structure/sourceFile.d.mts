import { TsNodeKind } from "../kinds.mjs";
import { TsNode, TsNodeBase } from "../base.mjs";

//#region src/ts-compiler/nodes/structure/sourceFile.d.ts
interface TsSourceFile extends TsNodeBase {
  kind: TsNodeKind.SourceFile;
  statements: ReadonlyArray<TsNode>;
}
declare function createSourceFile(statements: ReadonlyArray<TsNode>, leadingComments?: ReadonlyArray<string>, trailingComments?: ReadonlyArray<string>): TsSourceFile;
//#endregion
export { TsSourceFile, createSourceFile };