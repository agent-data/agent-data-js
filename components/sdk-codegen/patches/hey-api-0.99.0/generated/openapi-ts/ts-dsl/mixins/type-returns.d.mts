import { TypeTsDsl } from "../base.mjs";
import { Node, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/mixins/type-returns.d.ts
interface TypeReturnsMethods extends Node {
  /** Returns the return type node. */
  $returns(): ts.TypeNode | undefined;
  /** Sets the return type. */
  returns(type: NodeName | TypeTsDsl): this;
}
//#endregion
export { TypeReturnsMethods };