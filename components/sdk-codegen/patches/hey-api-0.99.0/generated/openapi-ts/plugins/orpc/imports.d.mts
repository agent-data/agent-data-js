import { TsDsl } from "../../ts-dsl/base.mjs";
import { PluginInstance } from "@hey-api/shared";

//#region src/plugins/orpc/imports.d.ts
declare function orpcImports(plugin: PluginInstance): {
  contract: {
    oc: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  };
};
type OrpcImports = ReturnType<typeof orpcImports>;
//#endregion
export { OrpcImports };