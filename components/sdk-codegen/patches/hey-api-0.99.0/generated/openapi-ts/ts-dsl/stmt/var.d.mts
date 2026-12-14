import { MixinCtor } from "../mixins/types.mjs";
import { DefaultMethods, ExportMethods } from "../mixins/modifiers.mjs";
import { ValueMethods } from "../mixins/value.mjs";
import { PatternMethods } from "../mixins/pattern.mjs";
import { DocMethods } from "../mixins/doc.mjs";
import { TsDsl, TypeTsDsl } from "../base.mjs";
import { HintMethods } from "../mixins/hint.mjs";
import { AnalysisContext, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/stmt/var.d.ts
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.VariableStatement, "typescript">, ValueMethods>, PatternMethods>, HintMethods>, ExportMethods>, DocMethods>, DefaultMethods>;
declare class VarTsDsl extends Mixed {
  readonly '~dsl' = "VarTsDsl";
  readonly nameSanitizer: (name: string) => string;
  protected kind: ts.NodeFlags;
  protected _type?: TypeTsDsl;
  constructor(name?: NodeName);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  const(): this;
  let(): this;
  /** Sets the variable type. */
  type(node: NodeName | TypeTsDsl): this;
  var(): this;
  toAst(): ts.VariableStatement;
  $validate(): asserts this;
  private missingRequiredCalls;
}
//#endregion
export { VarTsDsl };