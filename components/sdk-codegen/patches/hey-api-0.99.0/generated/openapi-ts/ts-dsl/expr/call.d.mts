import { MixinCtor } from "../mixins/types.mjs";
import { TypeArgsMethods } from "../mixins/type-args.mjs";
import { ExprMethods } from "../mixins/expr.mjs";
import { AsMethods } from "../mixins/as.mjs";
import { ArgsMethods } from "../mixins/args.mjs";
import { SpreadMethods } from "../mixins/spread.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/call.d.ts
type CallArgs = ReadonlyArray<CallCallee | undefined>;
type CallCallee = NodeName | MaybeTsDsl<ts.Expression>;
type CallCtor = (callee: CallCallee, ...args: CallArgs) => CallTsDsl;
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.CallExpression, "typescript">, TypeArgsMethods>, SpreadMethods>, ExprMethods>, AsMethods>, ArgsMethods>;
declare class CallTsDsl extends Mixed {
  readonly '~dsl' = "CallTsDsl";
  protected _callee: Ref<CallCallee>;
  constructor(callee: CallCallee, ...args: CallArgs);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.CallExpression;
}
//#endregion
export { CallArgs, CallCallee, CallCtor, CallTsDsl };