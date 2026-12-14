import { TsNodeKind } from "../kinds.mjs";
import { TsNodeBase } from "../base.mjs";

//#region src/ts-compiler/nodes/expressions/literal.d.ts
type TsLiteralValue = string | number | boolean | bigint | null;
interface TsLiteral extends TsNodeBase {
  kind: TsNodeKind.Literal;
  value: TsLiteralValue;
}
declare function createLiteral(value: TsLiteralValue, leadingComments?: ReadonlyArray<string>, trailingComments?: ReadonlyArray<string>): TsLiteral;
//#endregion
export { TsLiteral, TsLiteralValue, createLiteral };