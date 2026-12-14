import { MixinCtor } from "../mixins/types.mjs";
import { ReadonlyMethods } from "../mixins/modifiers.mjs";
import { OptionalMethods } from "../mixins/optional.mjs";
import { DocMethods } from "../mixins/doc.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, NodeScope, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/prop.d.ts
type TypePropType = NodeName | MaybeTsDsl<ts.TypeNode>;
type TypePropKind = 'prop';
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.TypeElement, "typescript">, ReadonlyMethods>, OptionalMethods>, DocMethods>;
declare class TypePropTsDsl extends Mixed {
  readonly '~dsl' = "TypePropTsDsl";
  scope: NodeScope;
  protected _type?: Ref<TypePropType>;
  constructor(name: NodeName, fn: (p: TypePropTsDsl) => void);
  /** Element kind. */
  get kind(): TypePropKind;
  /** Property name. */
  get propName(): string;
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  /** Sets the property type. */
  type(type: TypePropType): this;
  toAst(): ts.PropertySignature;
  $validate(): asserts this is this & {
    _type: Ref<TypePropType>;
  };
  private missingRequiredCalls;
}
//#endregion
export { TypePropTsDsl };