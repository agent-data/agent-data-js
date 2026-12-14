import { TsNodeKind } from "./kinds.mjs";
import { TsExpression } from "./expression.mjs";
import { TsStatement } from "./statement.mjs";
import { TsSourceFile } from "./structure/sourceFile.mjs";

//#region src/ts-compiler/nodes/base.d.ts
interface TsNodeBase {
  kind: TsNodeKind;
  leadingComments?: ReadonlyArray<string>;
  trailingComments?: ReadonlyArray<string>;
}
type TsNode = TsExpression | TsSourceFile | TsStatement;
//#endregion
export { TsNode, TsNodeBase };