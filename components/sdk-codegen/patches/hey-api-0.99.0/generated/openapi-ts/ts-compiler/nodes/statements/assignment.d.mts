import { TsNodeKind } from "../kinds.mjs";
import { TsExpression } from "../expression.mjs";
import { TsNodeBase } from "../base.mjs";

//#region src/ts-compiler/nodes/statements/assignment.d.ts
interface TsAssignment extends TsNodeBase {
  kind: TsNodeKind.Assignment;
  target: TsExpression;
  type?: TsExpression;
  value?: TsExpression;
}
declare function createAssignment(target: TsExpression, type?: TsExpression, value?: TsExpression, leadingComments?: ReadonlyArray<string>, trailingComments?: ReadonlyArray<string>): TsAssignment;
//#endregion
export { TsAssignment, createAssignment };