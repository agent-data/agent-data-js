import { MixinCtor } from "../mixins/types.mjs";
import { PrivateMethods, ProtectedMethods, PublicMethods } from "../mixins/modifiers.mjs";
import { DecoratorMethods } from "../mixins/decorator.mjs";
import { ParamMethods } from "../mixins/param.mjs";
import { DocMethods } from "../mixins/doc.mjs";
import { DoMethods } from "../mixins/do.mjs";
import { TsDsl } from "../base.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/decl/init.d.ts
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.ConstructorDeclaration, "typescript">, PublicMethods>, ProtectedMethods>, PrivateMethods>, ParamMethods>, DocMethods>, DoMethods>, DecoratorMethods>;
declare class InitTsDsl extends Mixed {
  readonly '~dsl' = "InitTsDsl";
  constructor(fn?: (i: InitTsDsl) => void);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.ConstructorDeclaration;
}
//#endregion
export { InitTsDsl };