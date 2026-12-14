import { MixinCtor } from "../mixins/types.mjs";
import { TypeReturnsMethods } from "../mixins/type-returns.mjs";
import { TypeParamsMethods } from "../mixins/type-params.mjs";
import { AbstractMethods, AsyncMethods, PrivateMethods, ProtectedMethods, PublicMethods, StaticMethods } from "../mixins/modifiers.mjs";
import { OptionalMethods } from "../mixins/optional.mjs";
import { DecoratorMethods } from "../mixins/decorator.mjs";
import { ParamMethods } from "../mixins/param.mjs";
import { DocMethods } from "../mixins/doc.mjs";
import { DoMethods } from "../mixins/do.mjs";
import { TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/decl/method.d.ts
type MethodCtor = (name: NodeName, fn?: (m: MethodTsDsl) => void) => MethodTsDsl;
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.MethodDeclaration, "typescript">, TypeReturnsMethods>, TypeParamsMethods>, StaticMethods>, PublicMethods>, ProtectedMethods>, PrivateMethods>, ParamMethods>, OptionalMethods>, DocMethods>, DoMethods>, DecoratorMethods>, AsyncMethods>, AbstractMethods>;
declare class MethodTsDsl extends Mixed {
  readonly '~dsl' = "MethodTsDsl";
  readonly nameSanitizer: (name: string) => string;
  constructor(name: NodeName, fn?: (m: MethodTsDsl) => void);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.MethodDeclaration;
}
//#endregion
export { MethodCtor, MethodTsDsl };