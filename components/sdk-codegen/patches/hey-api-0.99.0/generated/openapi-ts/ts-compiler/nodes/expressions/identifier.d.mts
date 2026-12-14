import { TsNodeKind } from "../kinds.mjs";
import { TsNodeBase } from "../base.mjs";

//#region src/ts-compiler/nodes/expressions/identifier.d.ts
interface TsIdentifier extends TsNodeBase {
  kind: TsNodeKind.Identifier;
  text: string;
}
declare function createIdentifier(text: string, leadingComments?: ReadonlyArray<string>, trailingComments?: ReadonlyArray<string>): TsIdentifier;
//#endregion
export { TsIdentifier, createIdentifier };