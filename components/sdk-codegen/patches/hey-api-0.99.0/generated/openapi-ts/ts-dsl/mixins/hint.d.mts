import { HintFn, HintLines } from "../layout/hint.mjs";
import { Node } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/mixins/hint.d.ts
interface HintMethods extends Node {
  $hint<T extends ts.Node>(node: T): T;
  hint(lines?: HintLines, fn?: HintFn): this;
}
//#endregion
export { HintMethods };