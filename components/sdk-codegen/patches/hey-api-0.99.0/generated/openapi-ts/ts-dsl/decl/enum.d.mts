import { MixinCtor } from "../mixins/types.mjs";
import { ConstMethods, ExportMethods } from "../mixins/modifiers.mjs";
import { DocMethods } from "../mixins/doc.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { EnumMemberTsDsl } from "./member.mjs";
import { AnalysisContext, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/decl/enum.d.ts
type Value = string | number | MaybeTsDsl<ts.Expression>;
type ValueFn = Value | ((m: EnumMemberTsDsl) => void);
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.EnumDeclaration, "typescript">, ExportMethods>, DocMethods>, ConstMethods>;
declare class EnumTsDsl extends Mixed {
  readonly '~dsl' = "EnumTsDsl";
  readonly nameSanitizer: (name: string) => string;
  private _members;
  constructor(name: NodeName, fn?: (e: EnumTsDsl) => void);
  analyze(ctx: AnalysisContext): void;
  /** Adds an enum member. */
  member(name: string, value?: ValueFn): this;
  /** Adds multiple enum members. */
  members(...members: ReadonlyArray<EnumMemberTsDsl>): this;
  toAst(): ts.EnumDeclaration;
}
//#endregion
export { EnumTsDsl };