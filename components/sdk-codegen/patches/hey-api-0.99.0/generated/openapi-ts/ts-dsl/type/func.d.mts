import { MixinCtor } from "../mixins/types.mjs";
import { TypeReturnsMethods } from "../mixins/type-returns.mjs";
import { TypeParamsMethods } from "../mixins/type-params.mjs";
import { ParamMethods } from "../mixins/param.mjs";
import { DocMethods } from "../mixins/doc.mjs";
import { TsDsl } from "../base.mjs";
import { AnalysisContext, NodeScope } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/func.d.ts
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.FunctionTypeNode, "typescript">, TypeReturnsMethods>, TypeParamsMethods>, ParamMethods>, DocMethods>;
declare class TypeFuncTsDsl extends Mixed {
  readonly '~dsl' = "TypeFuncTsDsl";
  scope: NodeScope;
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  toAst(): ts.FunctionTypeNode;
  $validate(): asserts this;
  private missingRequiredCalls;
}
//#endregion
export { TypeFuncTsDsl };