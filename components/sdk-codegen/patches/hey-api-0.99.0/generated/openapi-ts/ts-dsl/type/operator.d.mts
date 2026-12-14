import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeScope } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/operator.d.ts
type Op = ts.SyntaxKind.KeyOfKeyword | ts.SyntaxKind.ReadonlyKeyword | ts.SyntaxKind.UniqueKeyword;
type Type = string | MaybeTsDsl<ts.TypeNode>;
type TypeOperatorCtor = () => TypeOperatorTsDsl;
declare const Mixed: abstract new () => TsDsl<ts.TypeOperatorNode, "typescript">;
/**
 * Builds a TypeScript `TypeOperatorNode`, such as:
 *
 * - `keyof T`
 * - `readonly U`
 * - `unique V`
 *
 * This DSL provides both a generic `.operator()` API and convenient
 * shorthand methods (`.keyof()`, `.readonly()`, `.unique()`).
 *
 * The node will throw during render if required fields are missing.
 */
declare class TypeOperatorTsDsl extends Mixed {
  readonly '~dsl' = "TypeOperatorTsDsl";
  scope: NodeScope;
  protected _op?: Op;
  protected _type?: Type;
  analyze(ctx: AnalysisContext): void;
  /** Shorthand: builds `keyof T`. */
  keyof(type: Type): this;
  /** Sets the operator explicitly. */
  operator(op: Op): this;
  /** Shorthand: builds `readonly T`. */
  readonly(type: Type): this;
  /** Sets the target type of the operator. */
  type(type: Type): this;
  /** Shorthand: builds `unique T`. */
  unique(type: Type): this;
  toAst(): ts.TypeOperatorNode;
  /** Throws if required fields are not set. */
  $validate(): asserts this is this & {
    _op: Op;
    _type: Type;
  };
  private missingRequiredCalls;
}
//#endregion
export { TypeOperatorCtor, TypeOperatorTsDsl };