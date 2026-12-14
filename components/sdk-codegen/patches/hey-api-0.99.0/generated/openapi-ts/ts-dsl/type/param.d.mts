import { MaybeTsDsl, TsDsl, TypeTsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, NodeScope, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/param.d.ts
type TypeParamExpr = NodeName | boolean | MaybeTsDsl<TypeTsDsl>;
declare const Mixed: abstract new () => TsDsl<ts.TypeParameterDeclaration, "typescript">;
declare class TypeParamTsDsl extends Mixed {
  readonly '~dsl' = "TypeParamTsDsl";
  scope: NodeScope;
  protected constraint?: Ref<TypeParamExpr>;
  protected defaultValue?: Ref<TypeParamExpr>;
  constructor(name?: NodeName, fn?: (name: TypeParamTsDsl) => void);
  analyze(ctx: AnalysisContext): void;
  /** Sets the parameter default value. */
  default(value: TypeParamExpr): this;
  extends(constraint: TypeParamExpr): this;
  toAst(): ts.TypeParameterDeclaration;
}
//#endregion
export { TypeParamTsDsl };