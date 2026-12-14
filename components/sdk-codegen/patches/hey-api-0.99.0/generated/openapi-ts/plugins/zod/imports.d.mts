import { TsDsl } from "../../ts-dsl/base.mjs";
import { PluginInstance } from "@hey-api/shared";

//#region src/plugins/zod/imports.d.ts
declare function zodImports(plugin: PluginInstance): {
  z: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
};
type ZodImports = ReturnType<typeof zodImports>;
//#endregion
export { ZodImports };