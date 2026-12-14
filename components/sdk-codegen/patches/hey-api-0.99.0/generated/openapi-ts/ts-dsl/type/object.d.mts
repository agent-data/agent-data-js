import { TsDsl } from "../base.mjs";
import { TypeIdxSigTsDsl } from "./idx-sig.mjs";
import { TypePropTsDsl } from "./prop.mjs";
import { AnalysisContext, NodeScope } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/object.d.ts
declare const Mixed: abstract new () => TsDsl<ts.TypeNode, "typescript">;
declare class TypeObjectTsDsl extends Mixed {
  readonly '~dsl' = "TypeObjectTsDsl";
  scope: NodeScope;
  protected _props: Map<string, TypePropTsDsl | TypeIdxSigTsDsl>;
  analyze(ctx: AnalysisContext): void;
  /** Returns true if object has at least one property or index signature. */
  hasProps(): boolean;
  /** Adds an index signature to the object type, or removes if fn is null. */
  idxSig(name: string, fn: ((i: TypeIdxSigTsDsl) => void) | null): this;
  /** Returns true if object has no properties or index signatures. */
  get isEmpty(): boolean;
  /** Adds a property signature, or removes if fn is null. */
  prop(name: string, fn: ((p: TypePropTsDsl) => void) | null): this;
  /** Adds multiple properties/index signatures. */
  props(...members: ReadonlyArray<TypePropTsDsl | TypeIdxSigTsDsl>): this;
  toAst(): ts.TypeLiteralNode;
}
//#endregion
export { TypeObjectTsDsl };