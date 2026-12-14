import { DropFirst } from "./types.mjs";
import { f } from "../utils/factories.mjs";
import { Node } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/mixins/as.d.ts
interface AsMethods extends Node {
  /** Creates an `as` type assertion expression (e.g., `value as Type`). */
  as(...args: DropFirst<Parameters<typeof f.as>>): ReturnType<typeof f.as>;
}
//#endregion
export { AsMethods };