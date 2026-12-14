import { Node } from "@hey-api/codegen-core";
import { MaybeArray } from "@hey-api/types";
import ts from "typescript";

//#region src/ts-dsl/mixins/pattern.d.ts
interface PatternMethods extends Node {
  /** Renders the pattern into a `BindingName`. */
  $pattern(): ts.BindingName | undefined;
  /** Defines an array binding pattern. */
  array(...props: ReadonlyArray<string> | [ReadonlyArray<string>]): this;
  /** Defines an object binding pattern. */
  object(...props: ReadonlyArray<MaybeArray<string> | Record<string, string>>): this;
  /** Adds a spread element (e.g., `...args`, `...options`) to the pattern. */
  spread(name: string): this;
}
//#endregion
export { PatternMethods };