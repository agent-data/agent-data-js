import { MixinCtor } from "../mixins/types.mjs";
import { TypeReturnsMethods } from "../mixins/type-returns.mjs";
import { AbstractMethods, AsyncMethods, PrivateMethods, ProtectedMethods, PublicMethods, StaticMethods } from "../mixins/modifiers.mjs";
import { DecoratorMethods } from "../mixins/decorator.mjs";
import { ParamMethods } from "../mixins/param.mjs";
import { DocMethods } from "../mixins/doc.mjs";
import { DoMethods } from "../mixins/do.mjs";
import { TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/decl/getter.d.ts
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.GetAccessorDeclaration, "typescript">, TypeReturnsMethods>, StaticMethods>, PublicMethods>, ProtectedMethods>, PrivateMethods>, ParamMethods>, DocMethods>, DoMethods>, DecoratorMethods>, AsyncMethods>, AbstractMethods>;
declare class GetterTsDsl extends Mixed {
  readonly '~dsl' = "GetterTsDsl";
  readonly nameSanitizer: (name: string) => string;
  constructor(name: NodeName, fn?: (g: GetterTsDsl) => void);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.GetAccessorDeclaration;
}
//#endregion
export { GetterTsDsl };