import { MixinCtor } from "../mixins/types.mjs";
import { DocMethods } from "../mixins/doc.mjs";
import { f } from "../utils/factories.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/prop.d.ts
type ObjectPropKind = 'computed' | 'getter' | 'method' | 'prop' | 'setter' | 'spread';
type ObjectPropValue = NodeName | MaybeTsDsl<ts.Expression | ts.Statement> | ReturnType<typeof f.method>;
type Meta = {
  kind: 'computed';
  name: string;
} | {
  kind: 'getter';
  name: string;
} | {
  kind: 'method';
  name: string;
} | {
  kind: 'prop';
  name: string;
} | {
  kind: 'setter';
  name: string;
} | {
  kind: 'spread';
  name?: undefined;
};
declare const Mixed: MixinCtor<abstract new () => TsDsl<ts.ObjectLiteralElementLike, "typescript">, DocMethods>;
declare class ObjectPropTsDsl extends Mixed {
  readonly '~dsl' = "ObjectPropTsDsl";
  protected _value?: Ref<ObjectPropValue>;
  protected _meta: Meta;
  constructor(meta: Meta);
  analyze(ctx: AnalysisContext): void;
  get isValid(): boolean;
  get kind(): ObjectPropKind;
  get propName(): string | undefined;
  value(value: ObjectPropValue): this;
  toAst(): ts.MethodDeclaration | ts.GetAccessorDeclaration | ts.SetAccessorDeclaration | ts.PropertyAssignment | ts.ShorthandPropertyAssignment | ts.SpreadAssignment;
  $validate(): asserts this is this & {
    _value: ObjectPropValue;
    kind: ObjectPropKind;
  };
  private missingRequiredCalls;
}
//#endregion
export { ObjectPropTsDsl };