import { MixinCtor } from "../mixins/types.mjs";
import { ArgsMethods } from "../mixins/args.mjs";
import { MaybeTsDsl, TsDsl } from "../base.mjs";
import { AnalysisContext, NodeName } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/decl/decorator.d.ts
declare const Mixed: MixinCtor<abstract new () => TsDsl<ts.Decorator, "typescript">, ArgsMethods>;
declare class DecoratorTsDsl extends Mixed {
  readonly '~dsl' = "DecoratorTsDsl";
  readonly nameSanitizer: (name: string) => string;
  constructor(name: NodeName, ...args: ReadonlyArray<string | MaybeTsDsl<ts.Expression>>);
  analyze(ctx: AnalysisContext): void;
  toAst(): ts.Decorator;
}
//#endregion
export { DecoratorTsDsl };