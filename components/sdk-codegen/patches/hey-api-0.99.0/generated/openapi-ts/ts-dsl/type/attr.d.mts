import { MixinCtor } from "../mixins/types.mjs";
import { TypeExprMethods } from "../mixins/type-expr.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, NodeScope, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/attr.d.ts
type Base = NodeName | MaybeTsDsl<ts.EntityName>;
type Right = NodeName | ts.Identifier;
declare const Mixed: MixinCtor<abstract new () => TsDsl<ts.QualifiedName, "typescript">, TypeExprMethods>;
declare class TypeAttrTsDsl extends Mixed {
  readonly '~dsl' = "TypeAttrTsDsl";
  scope: NodeScope;
  protected _base?: Ref<Base>;
  protected _right: Ref<Right>;
  constructor(base: Base | Ref<Base>, right: string | ts.Identifier);
  constructor(right: Right);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  base(base?: Base | Ref<Base>): this;
  right(right: Right): this;
  toAst(): ts.QualifiedName;
  $validate(): asserts this is this & {
    _base: Ref<Base>;
    _right: Ref<Right>;
  };
  private missingRequiredCalls;
}
//#endregion
export { TypeAttrTsDsl };