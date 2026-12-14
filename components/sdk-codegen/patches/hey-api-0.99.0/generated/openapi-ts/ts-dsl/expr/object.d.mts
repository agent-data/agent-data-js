import { MixinCtor } from "../mixins/types.mjs";
import { MethodTsDsl } from "../decl/method.mjs";
import { ExprMethods } from "../mixins/expr.mjs";
import { AsMethods } from "../mixins/as.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { LayoutMethods } from "../mixins/layout.mjs";
import { HintMethods } from "../mixins/hint.mjs";
import { ObjectPropTsDsl } from "./prop.mjs";
import { AnalysisContext, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/object.d.ts
type Expr = NodeName | MaybeTsDsl<ts.Expression>;
type Stmt = NodeName | MaybeTsDsl<ts.Statement>;
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.ObjectLiteralExpression, "typescript">, LayoutMethods>, HintMethods>, ExprMethods>, AsMethods>;
declare class ObjectTsDsl extends Mixed {
  readonly '~dsl' = "ObjectTsDsl";
  protected _props: Map<string, ObjectPropTsDsl>;
  protected _spreadCounter: number;
  constructor(...props: Array<ObjectPropTsDsl> | [(o: ObjectTsDsl) => void]);
  analyze(ctx: AnalysisContext): void;
  /** Returns composite key for the property. */
  private _propKey;
  /** Adds a computed property (e.g., `{ [expr]: value }`), or removes if null. */
  computed(name: string, expr: Expr | null): this;
  /** Adds a getter property (e.g., `{ get foo() { ... } }`), or removes if null. */
  getter(name: string, stmt: Stmt | null): this;
  /** Returns true if object has at least one property or spread. */
  hasProps(): boolean;
  /** Returns true if object has no properties or spreads. */
  get isEmpty(): boolean;
  /** Adds a method property (e.g., `{ foo() { ... } }`), or removes if null. */
  method(name: string, fn: ((m: MethodTsDsl) => void) | null): this;
  /** Adds a property assignment, or removes if null. */
  prop(name: string, expr: Expr | null): this;
  /** Adds multiple properties. */
  props(...props: ReadonlyArray<ObjectPropTsDsl>): this;
  /** Adds a setter property (e.g., `{ set foo(v) { ... } }`), or removes if null. */
  setter(name: string, stmt: Stmt | null): this;
  /** Adds a spread property (e.g., `{ ...options }`). */
  spread(expr: Expr): this;
  toAst(): ts.ObjectLiteralExpression;
}
//#endregion
export { ObjectTsDsl };