import { Output, UserOutput } from "./output/types.mjs";
import { BaseConfig, BaseUserConfig, Plugin, PluginConfigMap, PluginNames } from "@hey-api/shared";

//#region src/config/types.d.ts
type UserConfig = BaseUserConfig<UserOutput> & {
  /**
   * Plugins generate artifacts from `input`. By default, we generate SDK
   * functions and TypeScript interfaces. If you manually define `plugins`,
   * you need to include the default plugins if you wish to use them.
   *
   * @default ['@hey-api/typescript', '@hey-api/sdk']
   */
  plugins?: ReadonlyArray<PluginNames | { [K in PluginNames]: PluginConfigMap[K]['config'] & {
    name: K;
  } }[PluginNames]>;
};
type Config = BaseConfig<UserConfig, Output> & {
  pluginOrder: ReadonlyArray<keyof PluginConfigMap>;
  plugins: { [K in PluginNames]?: Plugin.Stored<PluginConfigMap[K]> };
};
//#endregion
export { Config, UserConfig };