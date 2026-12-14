import { MixinCtor } from "../mixins/types.mjs";
import { TypeParamsMethods } from "../mixins/type-params.mjs";
import { ExportMethods } from "../mixins/modifiers.mjs";
import { DocMethods } from "../mixins/doc.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, NodeScope } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/alias.d.ts
type Value = MaybeTsDsl<ts.TypeNode>;
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.TypeAliasDeclaration, "typescript">, TypeParamsMethods>, ExportMethods>, DocMethods>;
declare class TypeAliasTsDsl extends Mixed {
  readonly '~dsl' = "TypeAliasTsDsl";
  readonly nameSanitizer: (name: string) => string;
  scope: NodeScope;
  protected value?: Value;
  constructor(name: NodeName, fn?: (t: TypeAliasTsDsl) => void);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  /** Sets the type expression on the right-hand side of `= ...`. */
  type(node: Value): this;
  toAst(): ts.TypeAliasDeclaration;
  $validate(): asserts this is this & {
    value: Value;
  };
  private missingRequiredCalls;
}
//#endregion
export { TypeAliasTsDsl };