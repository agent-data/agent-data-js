import { MixinCtor } from "../mixins/types.mjs";
import { ValueMethods } from "../mixins/value.mjs";
import { PatternMethods } from "../mixins/pattern.mjs";
import { OptionalMethods } from "../mixins/optional.mjs";
import { DecoratorMethods } from "../mixins/decorator.mjs";
import { TsDsl, TypeTsDsl } from "../base.mjs";
import { AnalysisContext, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/decl/param.d.ts
type ParamName = NodeName | ParamFn;
type ParamFn = (p: ParamTsDsl) => void;
type ParamCtor = (name: ParamName, fn?: ParamFn) => ParamTsDsl;
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.ParameterDeclaration, "typescript">, ValueMethods>, PatternMethods>, OptionalMethods>, DecoratorMethods>;
declare class ParamTsDsl extends Mixed {
  readonly '~dsl' = "ParamTsDsl";
  protected _type?: TypeTsDsl;
  constructor(name: ParamName, fn?: ParamFn);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  /** Sets the parameter type. */
  type(node: NodeName | TypeTsDsl): this;
  toAst(): ts.ParameterDeclaration;
  $validate(): asserts this;
  private missingRequiredCalls;
}
//#endregion
export { ParamCtor, ParamFn, ParamName, ParamTsDsl };