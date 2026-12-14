import { MaybeTsDsl } from "../base.mjs";
import { Node, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/mixins/decorator.d.ts
interface DecoratorMethods extends Node {
  /** Renders the decorators into an array of `ts.Decorator`s. */
  $decorators(): ReadonlyArray<ts.Decorator>;
  /** Adds a decorator (e.g., `@sealed({ in: 'root' })`). */
  decorator(name: NodeName | MaybeTsDsl<ts.Expression>, ...args: ReadonlyArray<string | MaybeTsDsl<ts.Expression>>): this;
}
//#endregion
export { DecoratorMethods };