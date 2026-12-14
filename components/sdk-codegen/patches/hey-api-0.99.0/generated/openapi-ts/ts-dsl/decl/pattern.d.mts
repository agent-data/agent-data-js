import { TsDsl } from "../base.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import { MaybeArray } from "@hey-api/types";
import ts from "typescript";

//#region src/ts-dsl/decl/pattern.d.ts
declare const Mixed: abstract new () => TsDsl<ts.BindingName, "typescript">;
/**
 * Builds binding patterns (e.g., `{ foo, bar }`, `[a, b, ...rest]`).
 */
declare class PatternTsDsl extends Mixed {
  readonly '~dsl' = "PatternTsDsl";
  protected pattern?: {
    kind: 'array';
    values: ReadonlyArray<string>;
  } | {
    kind: 'object';
    values: Record<string, string>;
  };
  protected _spread?: string;
  analyze(ctx: AnalysisContext): void;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
  /** Defines an array pattern (e.g., `[a, b, c]`). */
  array(...props: ReadonlyArray<string> | [ReadonlyArray<string>]): this;
  /** Defines an object pattern (e.g., `{ a, b: alias }`). */
  object(...props: ReadonlyArray<MaybeArray<string> | Record<string, string>>): this;
  /** Adds a spread element (e.g., `...rest`, `...options`, `...args`). */
  spread(name: string): this;
  toAst(): ts.ObjectBindingPattern | ts.ArrayBindingPattern;
  $validate(): asserts this is this & {
    pattern: {
      kind: 'array';
      values: ReadonlyArray<string>;
    } | {
      kind: 'object';
      values: Record<string, string>;
    };
  };
  private missingRequiredCalls;
  private createSpread;
}
//#endregion
export { PatternTsDsl };