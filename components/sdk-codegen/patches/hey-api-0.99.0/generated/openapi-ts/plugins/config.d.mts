import { Plugin, PluginConfigMap, PluginNames } from "@hey-api/shared";

//#region src/plugins/config.d.ts
/**
 * Default plugins used to generate artifacts if plugins aren't specified.
 */
declare const defaultPlugins: readonly ["@hey-api/typescript", "@hey-api/sdk"];
//#endregion
export { defaultPlugins };