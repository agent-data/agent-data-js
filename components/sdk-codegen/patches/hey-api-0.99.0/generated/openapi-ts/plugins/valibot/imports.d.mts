import { TsDsl } from "../../ts-dsl/base.mjs";
import { PluginInstance } from "@hey-api/shared";

//#region src/plugins/valibot/imports.d.ts
declare function valibotImports(plugin: PluginInstance): {
  v: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
};
type ValibotImports = ReturnType<typeof valibotImports>;
//#endregion
export { ValibotImports };