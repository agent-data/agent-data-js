import { f } from "../utils/factories.mjs";
import { Node } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/mixins/spread.d.ts
interface SpreadMethods extends Node {
  /** Produces a spread element from the current expression (e.g., `...expr`). */
  spread(): ReturnType<typeof f.spread>;
}
//#endregion
export { SpreadMethods };