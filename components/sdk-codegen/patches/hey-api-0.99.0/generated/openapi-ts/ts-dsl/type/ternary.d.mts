import { TsDsl, TypeTsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, NodeScope } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/ternary.d.ts
type Type = NodeName | ts.TypeNode | TypeTsDsl;
declare const Mixed: abstract new () => TsDsl<ts.ConditionalTypeNode, "typescript">;
declare class TypeTernaryTsDsl extends Mixed {
  readonly '~dsl' = "TypeTernaryTsDsl";
  scope: NodeScope;
  protected _check?: Type;
  protected _extends?: Type;
  protected _true?: Type;
  protected _false?: Type;
  constructor(check?: Type);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  /** Sets the checked type: `Check extends ...` */
  check(type: Type): this;
  /** Sets the constraint: `Check extends Extends ? ...` */
  extends(type: Type): this;
  /** Sets the true branch: `... ? Do : ...` */
  do(type: Type): this;
  /** Sets the false branch: `... : Otherwise` */
  otherwise(type: Type): this;
  toAst(): ts.ConditionalTypeNode;
  $validate(): asserts this is this & {
    _check: Type;
    _extends: Type;
    _false: Type;
    _true: Type;
  };
  private missingRequiredCalls;
  private resolveType;
}
//#endregion
export { TypeTernaryTsDsl };