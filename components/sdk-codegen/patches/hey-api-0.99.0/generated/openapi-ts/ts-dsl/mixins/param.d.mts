import { ParamCtor } from "../decl/param.mjs";
import { MaybeTsDsl } from "../base.mjs";
import { Node } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/mixins/param.d.ts
interface ParamMethods extends Node {
  /** Renders the parameters into an array of `ParameterDeclaration`s. */
  $params(): ReadonlyArray<ts.ParameterDeclaration>;
  /** Adds a parameter. */
  param(...args: Parameters<ParamCtor>): this;
  /** Adds multiple parameters. */
  params(...params: ReadonlyArray<MaybeTsDsl<ts.ParameterDeclaration>>): this;
}
//#endregion
export { ParamMethods };