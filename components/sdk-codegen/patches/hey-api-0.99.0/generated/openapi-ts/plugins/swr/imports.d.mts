import { TsDsl } from "../../ts-dsl/base.mjs";
import { PluginInstance } from "@hey-api/shared";

//#region src/plugins/swr/imports.d.ts
declare function swrImports(plugin: PluginInstance): {
  useSWR: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
};
type SwrImports = ReturnType<typeof swrImports>;
//#endregion
export { SwrImports };