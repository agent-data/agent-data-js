import { TsDsl } from "../base.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/expr/regexp.d.ts
type RegexFlag = 'g' | 'i' | 'm' | 's' | 'u' | 'y';
type RegexFlags<Avail extends string = RegexFlag> = '' | { [K in Avail]: `${K}${RegexFlags<Exclude<Avail, K>>}` }[Avail];
declare const Mixed: abstract new () => TsDsl<ts.RegularExpressionLiteral, "typescript">;
declare class RegExpTsDsl extends Mixed {
  readonly '~dsl' = "RegExpTsDsl";
  protected pattern: string;
  protected flags?: RegexFlags;
  constructor(pattern: string, flags?: RegexFlags);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.RegularExpressionLiteral;
}
//#endregion
export { RegExpTsDsl };