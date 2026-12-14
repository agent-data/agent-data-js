import { PluginHandler } from "./types.mjs";

//#region src/plugins/@hey-api/client-core/plugin.d.ts
declare function clientPluginHandler({
  plugin
}: Parameters<PluginHandler>[0]): void;
//#endregion
export { clientPluginHandler };