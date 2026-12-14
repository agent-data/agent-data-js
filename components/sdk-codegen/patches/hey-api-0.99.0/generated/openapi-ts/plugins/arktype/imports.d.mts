import { TsDsl } from "../../ts-dsl/base.mjs";
import { PluginInstance } from "@hey-api/shared";

//#region src/plugins/arktype/imports.d.ts
declare function arktypeImports(plugin: PluginInstance): {
  type: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
};
type ArktypeImports = ReturnType<typeof arktypeImports>;
//#endregion
export { ArktypeImports };