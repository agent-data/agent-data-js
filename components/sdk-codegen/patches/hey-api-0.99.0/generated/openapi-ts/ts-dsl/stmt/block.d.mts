import { MixinCtor } from "../mixins/types.mjs";
import { DoExpr, DoMethods } from "../mixins/do.mjs";
import { TsDsl } from "../base.mjs";
import { LayoutMethods } from "../mixins/layout.mjs";
import { AnalysisContext } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/stmt/block.d.ts
declare const Mixed: MixinCtor<MixinCtor<abstract new () => TsDsl<ts.Block, "typescript">, LayoutMethods>, DoMethods>;
declare class BlockTsDsl extends Mixed {
  readonly '~dsl' = "BlockTsDsl";
  constructor(...items: Array<DoExpr>);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.Block;
}
//#endregion
export { BlockTsDsl };