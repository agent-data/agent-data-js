import { MixinCtor } from "../mixins/types.mjs";
import { DocMethods } from "../mixins/doc.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/decl/member.d.ts
type Value = string | number | MaybeTsDsl<ts.Expression>;
type ValueFn = Value | ((m: EnumMemberTsDsl) => void);
declare const Mixed: MixinCtor<abstract new () => TsDsl<ts.EnumMember, "typescript">, DocMethods>;
declare class EnumMemberTsDsl extends Mixed {
  readonly '~dsl' = "EnumMemberTsDsl";
  private _value?;
  constructor(name: NodeName, value?: ValueFn);
  analyze(ctx: AnalysisContext): void;
  /** Sets the enum member value. */
  value(value?: Value): this;
  toAst(): ts.EnumMember;
}
//#endregion
export { EnumMemberTsDsl };