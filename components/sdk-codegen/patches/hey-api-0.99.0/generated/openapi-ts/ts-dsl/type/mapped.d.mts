import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { TokenTsDsl } from "../token.mjs";
import { AnalysisContext, NodeName, NodeScope } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/mapped.d.ts
declare const Mixed: abstract new () => TsDsl<ts.MappedTypeNode, "typescript">;
declare class TypeMappedTsDsl extends Mixed {
  readonly '~dsl' = "TypeMappedTsDsl";
  scope: NodeScope;
  protected questionToken?: TokenTsDsl<ts.SyntaxKind.QuestionToken | ts.SyntaxKind.PlusToken | ts.SyntaxKind.MinusToken>;
  protected readonlyToken?: TokenTsDsl<ts.SyntaxKind.ReadonlyKeyword | ts.SyntaxKind.MinusToken | ts.SyntaxKind.PlusToken>;
  protected _key?: string | MaybeTsDsl<ts.TypeNode>;
  protected _type?: string | MaybeTsDsl<ts.TypeNode>;
  constructor(name?: NodeName);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  /** Sets the key constraint: `[K in Constraint]` */
  key(type: string | MaybeTsDsl<ts.TypeNode>): this;
  /** Removes `readonly` from the mapped members (`[K in X]-readonly`). */
  mutable(): this;
  /** Makes `[K in X]?:` optional. */
  optional(): this;
  /** Makes `[K in X]` readonly */
  readonly(): this;
  /** Removes `?` from the mapped members (`[K in X]-?:`). */
  required(): this;
  /** Sets the mapped value type: `[K in X]: ValueType` */
  type(type: string | MaybeTsDsl<ts.TypeNode>): this;
  toAst(): ts.MappedTypeNode;
  $validate(): asserts this is this & {
    _key: string | MaybeTsDsl<ts.TypeNode>;
    _type: string | MaybeTsDsl<ts.TypeNode>;
  };
  private missingRequiredCalls;
}
//#endregion
export { TypeMappedTsDsl };