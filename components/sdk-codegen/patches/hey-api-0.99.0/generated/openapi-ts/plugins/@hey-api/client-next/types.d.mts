import { Client } from "../client-core/types.mjs";
import { DefinePlugin, Plugin } from "@hey-api/shared";

//#region src/plugins/@hey-api/client-next/types.d.ts
type UserConfig = Plugin.Name<'@hey-api/client-next'> & Client.Config & {
  /**
   * Throw an error instead of returning it in the response?
   *
   * @default false
   */
  throwOnError?: boolean;
};
type HeyApiClientNextPlugin = DefinePlugin<UserConfig, UserConfig>;
//#endregion
export { HeyApiClientNextPlugin, UserConfig };