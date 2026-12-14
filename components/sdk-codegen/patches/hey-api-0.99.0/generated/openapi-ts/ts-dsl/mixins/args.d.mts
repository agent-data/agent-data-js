import { MaybeTsDsl } from "../base.mjs";
import { Node, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/mixins/args.d.ts
type Arg = NodeName | MaybeTsDsl<ts.Expression | ts.SpreadElement>;
interface ArgsMethods extends Node {
  /** Renders the arguments into an array of `Expression`s or `SpreadElement`s. */
  $args(): ReadonlyArray<ts.Expression | ts.SpreadElement>;
  /** Adds a single expression argument. */
  arg(arg: Arg | undefined): this;
  /** Adds one or more expression arguments. */
  args(...args: ReadonlyArray<Arg | undefined>): this;
}
//#endregion
export { ArgsMethods };