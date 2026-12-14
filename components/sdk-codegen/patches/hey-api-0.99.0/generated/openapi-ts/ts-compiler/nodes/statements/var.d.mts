import { TsNodeKind } from "../kinds.mjs";
import { TsExpression } from "../expression.mjs";
import { TsType } from "../type.mjs";
import { TsNodeBase } from "../base.mjs";

//#region src/ts-compiler/nodes/statements/var.d.ts
type TsVariableKeyword = 'var' | 'let' | 'const';
interface TsVariableStatement extends TsNodeBase {
  initializer?: TsExpression;
  keyword: TsVariableKeyword;
  kind: TsNodeKind.VariableStatement;
  name: string;
  typeAnnotation?: TsType;
}
declare function createVariableStatement(keyword: TsVariableKeyword, name: string, initializer?: TsExpression, typeAnnotation?: TsType, leadingComments?: ReadonlyArray<string>, trailingComments?: ReadonlyArray<string>): TsVariableStatement;
//#endregion
export { TsVariableStatement, createVariableStatement };