import { TsDsl } from "../../../ts-dsl/base.mjs";
import { PluginInstance } from "@hey-api/shared";

//#region src/plugins/@hey-api/typescript/imports.d.ts
declare function typescriptImports(plugin: PluginInstance): {
  temporalPolyfill: {
    Temporal: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  };
};
type TypeScriptImports = ReturnType<typeof typescriptImports>;
//#endregion
export { TypeScriptImports };