import { TypeParamTsDsl } from "../type/param.mjs";
import { MaybeTsDsl } from "../base.mjs";
import { Node, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/mixins/type-params.d.ts
interface TypeParamsMethods extends Node {
  /** Returns the type parameters as an array of ts.TypeParameterDeclaration nodes. */
  $generics(): ReadonlyArray<ts.TypeParameterDeclaration> | undefined;
  /** Adds a single type parameter (e.g., `T` in `Array<T>`). */
  generic(...args: ConstructorParameters<typeof TypeParamTsDsl>): this;
  /** Adds type parameters (e.g., `Map<string, T>`). */
  generics(...args: ReadonlyArray<NodeName | MaybeTsDsl<TypeParamTsDsl>>): this;
}
//#endregion
export { TypeParamsMethods };