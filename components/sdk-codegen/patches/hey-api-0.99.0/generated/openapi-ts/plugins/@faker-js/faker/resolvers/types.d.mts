import { $, DollarTsDsl } from "../../../../ts-dsl/index.mjs";
import { FakerJsFakerPlugin } from "../types.mjs";
import { Symbol } from "@hey-api/codegen-core";
import { Plugin, SchemaWithType } from "@hey-api/shared";

//#region src/plugins/@faker-js/faker/resolvers/types.d.ts
type Expression = ReturnType<typeof $.expr>;
type FakerJsFakerResolvers = Plugin.Resolvers<{
  array?: (ctx: ArrayResolverContext) => Expression | undefined;
  number?: (ctx: NumberResolverContext) => Expression | undefined;
  object?: (ctx: ObjectResolverContext) => Expression | undefined;
  string?: (ctx: StringResolverContext) => Expression | undefined;
}>;
interface BaseContext extends DollarTsDsl {
  plugin: FakerJsFakerPlugin['Instance'];
  symbols: {
    faker: Symbol;
  };
}
interface ArrayResolverContext extends BaseContext, Plugin.ResolverNodes<{
  items: (ctx: ArrayResolverContext) => Expression;
  length: (ctx: ArrayResolverContext) => Expression | undefined;
}> {
  schema: SchemaWithType<'array'>;
}
interface NumberResolverContext extends BaseContext, Plugin.ResolverNodes<{
  base: (ctx: NumberResolverContext) => Expression;
  max: (ctx: NumberResolverContext) => Expression | undefined;
  min: (ctx: NumberResolverContext) => Expression | undefined;
}> {
  schema: SchemaWithType<'integer' | 'number'>;
}
interface ObjectResolverContext extends BaseContext, Plugin.ResolverNodes<{
  properties: (ctx: ObjectResolverContext) => Expression;
}> {
  schema: SchemaWithType<'object'>;
}
interface StringResolverContext extends BaseContext, Plugin.ResolverNodes<{
  base: (ctx: StringResolverContext) => Expression;
  format: (ctx: StringResolverContext) => Expression | undefined;
  pattern: (ctx: StringResolverContext) => Expression | undefined;
}> {
  schema: SchemaWithType<'string'>;
}
//#endregion
export { FakerJsFakerResolvers };