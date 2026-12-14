import { DropFirst } from "./types.mjs";
import { f } from "../utils/factories.mjs";
import { Node } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/mixins/expr.d.ts
interface ExprMethods extends Node {
  /** Accesses a property on the current expression (e.g., `this.foo`). */
  attr(...args: DropFirst<Parameters<typeof f.attr>>): ReturnType<typeof f.attr>;
  /** Awaits the current expression (e.g., `await expr`). */
  await(): ReturnType<typeof f.await>;
  /** Calls the current expression (e.g., `fn(arg1, arg2)`). */
  call(...args: DropFirst<Parameters<typeof f.call>>): ReturnType<typeof f.call>;
  /** Produces a `return` statement returning the current expression. */
  return(): ReturnType<typeof f.return>;
}
//#endregion
export { ExprMethods };