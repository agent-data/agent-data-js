import { MixinCtor } from "../mixins/types.mjs";
import { TypeReturnsMethods } from "../mixins/type-returns.mjs";
import { TypeParamsMethods } from "../mixins/type-params.mjs";
import { AbstractMethods, AsyncMethods, ExportMethods, PrivateMethods, ProtectedMethods, PublicMethods, StaticMethods } from "../mixins/modifiers.mjs";
import { DecoratorMethods } from "../mixins/decorator.mjs";
import { ParamMethods } from "../mixins/param.mjs";
import { DocMethods } from "../mixins/doc.mjs";
import { DoMethods } from "../mixins/do.mjs";
import { AsTsDsl, AsType } from "../expr/as.mjs";
import { TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/decl/func.d.ts
type FuncMode = 'arrow' | 'decl' | 'expr';
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.ArrowFunction | ts.FunctionDeclaration | ts.FunctionExpression, "typescript">, TypeReturnsMethods>, TypeParamsMethods>, StaticMethods>, PublicMethods>, ProtectedMethods>, PrivateMethods>, ParamMethods>, ExportMethods>, DocMethods>, DoMethods>, DecoratorMethods>, AsyncMethods>, AbstractMethods>;
declare class ImplFuncTsDsl<M extends FuncMode = 'arrow'> extends Mixed {
  readonly '~dsl' = "FuncTsDsl";
  readonly '~mode': M;
  readonly nameSanitizer: (name: string) => string;
  protected mode?: FuncMode;
  constructor();
  constructor(fn: (f: ImplFuncTsDsl<'arrow'>) => void);
  constructor(name: NodeName);
  constructor(name: NodeName, fn: (f: ImplFuncTsDsl<'decl'>) => void);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  /** Creates a type assertion for an arrow or function expression. */
  as(this: FuncTsDsl<'arrow' | 'expr'>, type: AsType): AsTsDsl;
  /** Switches the function to an arrow function form. */
  arrow(): FuncTsDsl<'arrow'>;
  /** Switches the function to a function declaration form. */
  decl(): FuncTsDsl<'decl'>;
  /** Switches the function to a function expression form. */
  expr(): FuncTsDsl<'expr'>;
  toAst(): M extends 'decl' ? ts.FunctionDeclaration : M extends 'expr' ? ts.FunctionExpression : ts.ArrowFunction;
  $validate(): asserts this;
  private missingRequiredCalls;
}
declare const FuncTsDsl: {
  new (): FuncTsDsl<"arrow">;
  new (fn: (f: FuncTsDsl<"arrow">) => void): FuncTsDsl<"arrow">;
  new (name: NodeName): FuncTsDsl<"decl">;
  new (name: NodeName, fn: (f: FuncTsDsl<"decl">) => void): FuncTsDsl<"decl">;
} & typeof ImplFuncTsDsl;
type FuncTsDsl<M extends FuncMode = 'arrow'> = ImplFuncTsDsl<M>;
//#endregion
export { FuncTsDsl };