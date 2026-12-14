import { MixinCtor } from "../mixins/types.mjs";
import { PrivateMethods, ProtectedMethods, PublicMethods, ReadonlyMethods, StaticMethods } from "../mixins/modifiers.mjs";
import { ValueMethods } from "../mixins/value.mjs";
import { OptionalMethods } from "../mixins/optional.mjs";
import { DecoratorMethods } from "../mixins/decorator.mjs";
import { DocMethods } from "../mixins/doc.mjs";
import { TsDsl, TypeTsDsl } from "../base.mjs";
import { AnalysisContext, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/decl/field.d.ts
type FieldType = NodeName | TypeTsDsl;
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.PropertyDeclaration, "typescript">, ValueMethods>, StaticMethods>, ReadonlyMethods>, PublicMethods>, ProtectedMethods>, PrivateMethods>, OptionalMethods>, DocMethods>, DecoratorMethods>;
declare class FieldTsDsl extends Mixed {
  readonly '~dsl' = "FieldTsDsl";
  readonly nameSanitizer: (name: string) => string;
  protected _type?: TypeTsDsl;
  constructor(name: NodeName, fn?: (f: FieldTsDsl) => void);
  analyze(ctx: AnalysisContext): void;
  /** Sets the field type. */
  type(type: FieldType): this;
  toAst(): ts.PropertyDeclaration;
}
//#endregion
export { FieldTsDsl };