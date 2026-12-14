import { MixinCtor } from "../mixins/types.mjs";
import { TypeArgsMethods } from "../mixins/type-args.mjs";
import { TypeExprMethods } from "../mixins/type-expr.mjs";
import { TypeAttrTsDsl } from "./attr.mjs";
import { TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, NodeScope, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/expr.d.ts
type TypeExprExpr = NodeName | TypeAttrTsDsl;
type TypeExprFn = (t: TypeExprTsDsl) => void;
type TypeExprCtor = (nameOrFn?: NodeName | TypeExprFn, fn?: TypeExprFn) => TypeExprTsDsl;
declare const Mixed: MixinCtor<MixinCtor<abstract new () => TsDsl<ts.TypeReferenceNode, "typescript">, TypeExprMethods>, TypeArgsMethods>;
declare class TypeExprTsDsl extends Mixed {
  readonly '~dsl' = "TypeExprTsDsl";
  scope: NodeScope;
  protected _exprInput?: Ref<TypeExprExpr>;
  constructor();
  constructor(fn: TypeExprFn);
  constructor(name: NodeName);
  constructor(name: NodeName, fn?: TypeExprFn);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  /** Accesses a nested type (e.g., `Foo.Bar`). */
  attr(right: string | ts.Identifier | TypeAttrTsDsl): this;
  toAst(): ts.TypeReferenceNode;
  $validate(): asserts this is this & {
    _exprInput: Ref<TypeExprExpr>;
  };
  private missingRequiredCalls;
}
//#endregion
export { TypeExprCtor, TypeExprFn, TypeExprTsDsl };