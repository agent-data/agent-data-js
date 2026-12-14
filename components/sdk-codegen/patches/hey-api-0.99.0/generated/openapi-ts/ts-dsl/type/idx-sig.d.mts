import { MixinCtor } from "../mixins/types.mjs";
import { ReadonlyMethods } from "../mixins/modifiers.mjs";
import { DocMethods } from "../mixins/doc.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, NodeScope } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/idx-sig.d.ts
type TypeIdxSigType = string | MaybeTsDsl<ts.TypeNode>;
type TypeIdxSigKind = 'idxSig';
declare const Mixed: MixinCtor<MixinCtor<abstract new () => TsDsl<ts.IndexSignatureDeclaration, "typescript">, ReadonlyMethods>, DocMethods>;
declare class TypeIdxSigTsDsl extends Mixed {
  readonly '~dsl' = "TypeIdxSigTsDsl";
  scope: NodeScope;
  protected _key?: TypeIdxSigType;
  protected _type?: TypeIdxSigType;
  constructor(name: NodeName, fn?: (i: TypeIdxSigTsDsl) => void);
  /** Element kind. */
  get kind(): TypeIdxSigKind;
  /** Index signature parameter name. */
  get propName(): string;
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  /** Sets the key type: `[name: T]` */
  key(type: TypeIdxSigType): this;
  /** Sets the property type. */
  type(type: TypeIdxSigType): this;
  toAst(): ts.IndexSignatureDeclaration;
  $validate(): asserts this is this & {
    _key: TypeIdxSigType;
    _type: TypeIdxSigType;
  };
  private missingRequiredCalls;
}
//#endregion
export { TypeIdxSigTsDsl };