import { MixinCtor } from "../mixins/types.mjs";
import { DoMethods } from "../mixins/do.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { LayoutMethods } from "../mixins/layout.mjs";
import { VarTsDsl } from "./var.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/stmt/for.d.ts
type ForMode = 'for' | 'in' | 'of';
type ForCondition = MaybeTsDsl<ts.Expression>;
type ForIterable = MaybeTsDsl<ts.Expression>;
declare const Mixed: MixinCtor<MixinCtor<abstract new () => TsDsl<ts.ForInStatement | ts.ForOfStatement | ts.ForStatement, "typescript">, LayoutMethods>, DoMethods>;
declare class ImplForTsDsl<M extends ForMode = 'for'> extends Mixed {
  readonly '~dsl' = "ForTsDsl";
  protected _await?: boolean;
  protected _condition?: ForCondition;
  protected _iterableOrUpdate?: ForIterable;
  protected _mode: ForMode;
  protected _variableOrInit?: VarTsDsl;
  constructor();
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  /** Enables async iteration (`for await...of`). Can only be called on for...of. */
  await(): ForTsDsl<'of'>;
  /** Sets the condition (e.g., `i < n`). */
  condition(condition: ForCondition): this;
  /** Sets the iteration variable (e.g., `$.const('item')`). */
  each(variable: VarTsDsl): this;
  /** Sets the object to iterate over and switches to for...in. */
  in(iterable?: ForIterable): ForTsDsl<'in'>;
  /** Sets the initialization (e.g., `let i = 0`). */
  init(init: VarTsDsl): this;
  /** Sets the iterable to iterate over. */
  iterable(iterable: ForIterable): this;
  /** Sets the iterable to iterate over and switches to for...of. */
  of(iterable?: ForIterable): ForTsDsl<'of'>;
  /** Sets the update expression (e.g., `i++`). */
  update(update: ForIterable): this;
  toAst(): M extends 'for' ? ts.ForStatement : M extends 'of' ? ts.ForOfStatement : ts.ForInStatement;
  $validate(): asserts this is this & {
    _iterableOrUpdate: ForIterable;
    _variableOrInit: VarTsDsl;
  };
  private missingRequiredCalls;
}
declare const ForTsDsl: {
  new (variableOrInit?: VarTsDsl): ForTsDsl<ForMode>;
  new (variableOrInit: VarTsDsl, condition: ForCondition, iterableOrUpdate?: ForIterable): ForTsDsl<"for">;
  new <T extends ForMode>(variableOrInit: VarTsDsl, mode: T, iterableOrUpdate?: ForIterable): ForTsDsl<T>;
} & typeof ImplForTsDsl;
type ForTsDsl<M extends ForMode = 'for'> = ImplForTsDsl<M>;
//#endregion
export { ForCondition, ForIterable, ForMode, ForTsDsl };