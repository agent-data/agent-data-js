import { MixinCtor } from "../mixins/types.mjs";
import { OptionalMethods } from "../mixins/optional.mjs";
import { ExprMethods } from "../mixins/expr.mjs";
import { AsMethods } from "../mixins/as.mjs";
import { OperatorMethods } from "../mixins/operator.mjs";
import { SpreadMethods } from "../mixins/spread.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/attr.d.ts
type AttrLeft = NodeName | MaybeTsDsl<ts.Expression>;
type AttrCtor = (left: AttrLeft, right: NodeName) => AttrTsDsl;
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.PropertyAccessExpression | ts.ElementAccessExpression, "typescript">, SpreadMethods>, OptionalMethods>, OperatorMethods>, ExprMethods>, AsMethods>;
declare class AttrTsDsl extends Mixed {
  readonly '~dsl' = "AttrTsDsl";
  protected _computed: boolean;
  protected _left: Ref<AttrLeft>;
  constructor(left: AttrLeft, right: NodeName);
  analyze(ctx: AnalysisContext): void;
  /** Use computed property access (e.g., `obj[expr]`)? */
  computed(condition?: boolean): this;
  toAst(): ts.PropertyAccessExpression | ts.ElementAccessExpression;
}
//#endregion
export { AttrCtor, AttrLeft, AttrTsDsl };