import { TsDsl } from "../../../ts-dsl/base.mjs";
import { PluginInstance } from "@hey-api/shared";

//#region src/plugins/@pinia/colada/imports.d.ts
declare function piniaColadaImports(plugin: PluginInstance): {
  axios: {
    AxiosError: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  };
  UseMutationOptions: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  UseQueryOptions: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  _JSONValue: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  defineQueryOptions: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
};
type PiniaColadaImports = ReturnType<typeof piniaColadaImports>;
//#endregion
export { PiniaColadaImports };