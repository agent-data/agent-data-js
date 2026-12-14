import { TsDsl } from "../../ts-dsl/base.mjs";
import { PluginInstance } from "@hey-api/shared";

//#region src/plugins/fastify/imports.d.ts
declare function fastifyImports(plugin: PluginInstance): {
  RouteHandler: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
};
type FastifyImports = ReturnType<typeof fastifyImports>;
//#endregion
export { FastifyImports };