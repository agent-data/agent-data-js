import { MixinCtor } from "../mixins/types.mjs";
import { AbstractMethods, AsyncMethods, PrivateMethods, ProtectedMethods, PublicMethods, StaticMethods } from "../mixins/modifiers.mjs";
import { DecoratorMethods } from "../mixins/decorator.mjs";
import { ParamMethods } from "../mixins/param.mjs";
import { DocMethods } from "../mixins/doc.mjs";
import { DoMethods } from "../mixins/do.mjs";
import { TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/decl/setter.d.ts
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.SetAccessorDeclaration, "typescript">, StaticMethods>, PublicMethods>, ProtectedMethods>, PrivateMethods>, ParamMethods>, DocMethods>, DoMethods>, DecoratorMethods>, AsyncMethods>, AbstractMethods>;
declare class SetterTsDsl extends Mixed {
  readonly '~dsl' = "SetterTsDsl";
  readonly nameSanitizer: (name: string) => string;
  constructor(name: NodeName, fn?: (s: SetterTsDsl) => void);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.SetAccessorDeclaration;
}
//#endregion
export { SetterTsDsl };