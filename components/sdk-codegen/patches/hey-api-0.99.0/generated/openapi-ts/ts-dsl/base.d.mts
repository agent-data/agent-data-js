import { AccessOptions } from "./utils/context.mjs";
import { AnalysisContext, File, FromRef, Language, Node, NodeName, NodeNameSanitizer, NodeRelationship, NodeScope, ProjectMeta, Ref, Symbol } from "@hey-api/codegen-core";
import { AnyString } from "@hey-api/types";
import ts from "typescript";

//#region src/ts-dsl/base.d.ts
declare abstract class TsDsl<T extends ts.Node = ts.Node, L extends Language = 'typescript'> implements Node<T> {
  analyze(_: AnalysisContext): void;
  clone(): this;
  exported?: boolean;
  file?: File;
  get name(): Node['name'];
  readonly nameSanitizer?: NodeNameSanitizer;
  language: L;
  meta: Required<ProjectMeta>[L];
  parent?: Node;
  root: boolean;
  scope?: NodeScope;
  structuralChildren?: Map<TsDsl, NodeRelationship>;
  structuralParents?: Map<TsDsl, NodeRelationship>;
  symbol?: Symbol;
  toAst(): T;
  readonly '~brand' = "heyapi.node";
  /** Branding property to identify the DSL class at runtime. */
  abstract readonly '~dsl': AnyString;
  /** Conditionally applies a callback to this builder. */
  $if<T extends TsDsl, V, R extends TsDsl = T>(this: T, value: V, ifTrue: (self: T, v: Exclude<V, false | null | undefined>) => R | void, ifFalse?: (self: T, v: Extract<V, false | null | undefined>) => R | void): R | T;
  $if<T extends TsDsl, V, R extends TsDsl = T>(this: T, value: V, ifTrue: (v: Exclude<V, false | null | undefined>) => R | void, ifFalse?: (v: Extract<V, false | null | undefined>) => R | void): R | T;
  $if<T extends TsDsl, V, R extends TsDsl = T>(this: T, value: V, ifTrue: () => R | void, ifFalse?: () => R | void): R | T;
  /** Access patterns for this node. */
  toAccessNode?(node: this, options: AccessOptions, ctx: {
    /** The full chain. */chain: ReadonlyArray<TsDsl>; /** Position in the chain (0 = root). */
    index: number; /** Is this the leaf node? */
    isLeaf: boolean; /** Is this the root node? */
    isRoot: boolean; /** Total length of the chain. */
    length: number;
  }): TsDsl | undefined;
  protected $maybeId<T extends string | ts.Expression>(expr: T): T extends string ? ts.Identifier : T;
  protected $name(name: Ref<NodeName>): string;
  protected $node<I>(value: I): NodeOfMaybe<I>;
  protected $type<I>(value: I, args?: ReadonlyArray<ts.TypeNode>): TypeOfMaybe<I>;
  private _name?;
  /** Unwraps nested nodes into raw TypeScript AST. */
  private unwrap;
}
type NodeOfMaybe<I> = undefined extends I ? NodeOf<NonNullable<FromRef<I>>> | undefined : NodeOf<FromRef<I>>;
type NodeOf<I> = I extends ReadonlyArray<infer U> ? ReadonlyArray<U extends TsDsl<infer N> ? N : U> : I extends string ? ts.Expression : I extends TsDsl<infer N> ? N : I extends ts.Node ? I : never;
type MaybeTsDsl<T> = T extends TsDsl<infer U> ? U | TsDsl<U> : T extends ts.Node ? T | TsDsl<T> : never;
declare abstract class TypeTsDsl<T extends ts.LiteralTypeNode | ts.QualifiedName | ts.TypeElement | ts.TypeNode | ts.TypeParameterDeclaration = ts.TypeNode> extends TsDsl<T> {}
type TypeOfMaybe<I> = undefined extends I ? TypeOf<NonNullable<FromRef<I>>> | undefined : TypeOf<FromRef<I>>;
type TypeOf<I> = I extends ReadonlyArray<infer U> ? ReadonlyArray<TypeOf<U>> : I extends string ? ts.TypeNode : I extends boolean ? ts.LiteralTypeNode : I extends TsDsl<infer N> ? N : I extends ts.TypeNode ? I : never;
//#endregion
export { MaybeTsDsl, TsDsl, TypeTsDsl };