import { TsDsl } from "../../../ts-dsl/base.mjs";
import { PluginInstance } from "@hey-api/shared";

//#region src/plugins/@hey-api/transformers/imports.d.ts
declare function transformersImports(plugin: PluginInstance): {
  temporalPolyfill: {
    Temporal: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  };
};
type TransformersImports = ReturnType<typeof transformersImports>;
//#endregion
export { TransformersImports };