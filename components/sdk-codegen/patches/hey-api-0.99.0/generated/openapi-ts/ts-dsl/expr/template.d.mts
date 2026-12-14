import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/template.d.ts
type TemplatePart = NodeName | MaybeTsDsl<ts.Expression>;
declare const Mixed: abstract new () => TsDsl<ts.TemplateExpression | ts.NoSubstitutionTemplateLiteral, "typescript">;
declare class TemplateTsDsl extends Mixed {
  readonly '~dsl' = "TemplateTsDsl";
  protected parts: Array<Ref<TemplatePart>>;
  constructor(value?: TemplatePart);
  analyze(ctx: AnalysisContext): void;
  add(value: TemplatePart): this;
  toAst(): ts.TemplateExpression | ts.NoSubstitutionTemplateLiteral;
}
//#endregion
export { TemplatePart, TemplateTsDsl };