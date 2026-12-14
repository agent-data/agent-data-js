import { Client } from "../client-core/types.mjs";
import { DefinePlugin, Plugin } from "@hey-api/shared";

//#region src/plugins/@hey-api/client-ky/types.d.ts
type UserConfig = Plugin.Name<'@hey-api/client-ky'> & Client.Config & {
  /**
   * Throw an error instead of returning it in the response?
   *
   * @default false
   */
  throwOnError?: boolean;
};
type HeyApiClientKyPlugin = DefinePlugin<UserConfig, UserConfig>;
//#endregion
export { HeyApiClientKyPlugin, UserConfig };