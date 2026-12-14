import { TsAssignment } from "./statements/assignment.mjs";
import { TsVariableStatement } from "./statements/var.mjs";

//#region src/ts-compiler/nodes/statement.d.ts
type TsStatement = TsAssignment | TsVariableStatement;
//#endregion
export { TsStatement };