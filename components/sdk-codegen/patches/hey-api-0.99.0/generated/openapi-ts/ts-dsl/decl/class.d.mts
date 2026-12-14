import { MixinCtor } from "../mixins/types.mjs";
import { TypeParamsMethods } from "../mixins/type-params.mjs";
import { AbstractMethods, DefaultMethods, ExportMethods } from "../mixins/modifiers.mjs";
import { DecoratorMethods } from "../mixins/decorator.mjs";
import { DocMethods } from "../mixins/doc.mjs";
import { MethodTsDsl } from "./method.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { FieldTsDsl } from "./field.mjs";
import { InitTsDsl } from "./init.mjs";
import { AnalysisContext, NodeName, Ref } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/decl/class.d.ts
type Body = Array<MaybeTsDsl<ts.ClassElement | ts.Node>>;
declare const Mixed: MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<MixinCtor<abstract new () => TsDsl<ts.ClassDeclaration, "typescript">, TypeParamsMethods>, ExportMethods>, DocMethods>, DefaultMethods>, DecoratorMethods>, AbstractMethods>;
declare class ClassTsDsl extends Mixed {
  readonly '~dsl' = "ClassTsDsl";
  readonly nameSanitizer: (name: string) => string;
  protected baseClass?: Ref<NodeName>;
  protected body: Body;
  constructor(name: NodeName);
  analyze(ctx: AnalysisContext): void;
  /** Returns true if the class has any members. */
  get hasBody(): boolean;
  /** Adds one or more class members (fields, methods, etc.). */
  do(...items: Body): this;
  /** Records a base class to extend from. */
  extends(base?: NodeName): this;
  /** Adds a class field. */
  field(name: NodeName, fn?: (f: FieldTsDsl) => void): this;
  /** Adds a class constructor. */
  init(fn?: InitTsDsl | ((i: InitTsDsl) => void)): this;
  /** Adds a class method. */
  method(name: NodeName, fn?: (m: MethodTsDsl) => void): this;
  /** Inserts an empty line between members for formatting. */
  newline(): this;
  toAst(): ts.ClassDeclaration;
  /** Builds heritage clauses (extends). */
  private _heritage;
}
//#endregion
export { ClassTsDsl };