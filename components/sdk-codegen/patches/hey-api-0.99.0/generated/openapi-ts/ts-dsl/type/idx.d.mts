import { MixinCtor } from "../mixins/types.mjs";
import { TypeExprMethods } from "../mixins/type-expr.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeScope } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/idx.d.ts
type Base = string | MaybeTsDsl<ts.TypeNode>;
type Index = string | number | MaybeTsDsl<ts.TypeNode>;
type TypeIdxCtor = (base: Base, index: Index) => TypeIdxTsDsl;
declare const Mixed: MixinCtor<abstract new () => TsDsl<ts.IndexedAccessTypeNode, "typescript">, TypeExprMethods>;
declare class TypeIdxTsDsl extends Mixed {
  readonly '~dsl' = "TypeIdxTsDsl";
  scope: NodeScope;
  protected _base: Base;
  protected _index: Index;
  constructor(base: Base, index: Index);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  base(base: Base): this;
  index(index: Index): this;
  toAst(): ts.IndexedAccessTypeNode;
  $validate(): asserts this is this & {
    _base: Base;
    _index: Index;
  };
  private missingRequiredCalls;
}
//#endregion
export { TypeIdxCtor, TypeIdxTsDsl };