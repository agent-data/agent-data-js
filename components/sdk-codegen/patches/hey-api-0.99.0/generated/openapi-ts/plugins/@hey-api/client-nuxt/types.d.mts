import { Client } from "../client-core/types.mjs";
import { DefinePlugin, Plugin } from "@hey-api/shared";

//#region src/plugins/@hey-api/client-nuxt/types.d.ts
type UserConfig = Plugin.Name<'@hey-api/client-nuxt'> & Client.Config;
type HeyApiClientNuxtPlugin = DefinePlugin<UserConfig, UserConfig>;
//#endregion
export { HeyApiClientNuxtPlugin, UserConfig };