import { MixinCtor } from "../mixins/types.mjs";
import { OptionalMethods } from "../mixins/optional.mjs";
import { TsDsl, TypeTsDsl } from "../base.mjs";
import { AnalysisContext, NodeName, NodeScope, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/type/tuple-member.d.ts
type TypeTupleMemberCtor = (name: NodeName) => TypeTupleMemberTsDsl;
declare const Mixed: MixinCtor<abstract new () => TsDsl<ts.NamedTupleMember, "typescript">, OptionalMethods>;
declare class TypeTupleMemberTsDsl extends Mixed {
  readonly '~dsl' = "TypeTupleMemberTsDsl";
  scope: NodeScope;
  protected _type?: Ref<NodeName | TypeTsDsl>;
  constructor(name: NodeName);
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  type(node: NodeName | TypeTsDsl): this;
  toAst(): ts.NamedTupleMember;
  $validate(): asserts this;
  private missingRequiredCalls;
}
//#endregion
export { TypeTupleMemberCtor, TypeTupleMemberTsDsl };