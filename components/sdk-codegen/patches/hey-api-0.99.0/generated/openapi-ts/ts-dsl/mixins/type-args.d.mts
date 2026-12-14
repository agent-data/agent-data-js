import { MaybeTsDsl, TypeTsDsl } from "../base.mjs";
import { Node, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/mixins/type-args.d.ts
type Arg = NodeName | MaybeTsDsl<TypeTsDsl>;
interface TypeArgsMethods extends Node {
  /** Returns the type arguments as an array of ts.TypeNode nodes. */
  $generics(): ReadonlyArray<ts.TypeNode> | undefined;
  /** Adds a single type argument (e.g., `string` in `Foo<string>`). */
  generic(arg: Arg): this;
  /** Adds type arguments (e.g., `Map<string, number>`). */
  generics(...args: ReadonlyArray<Arg>): this;
}
//#endregion
export { TypeArgsMethods };