import { TsIdentifier } from "./expressions/identifier.mjs";
import { TsLiteral } from "./expressions/literal.mjs";

//#region src/ts-compiler/nodes/expression.d.ts
type TsExpression = TsIdentifier | TsLiteral;
//#endregion
export { TsExpression };