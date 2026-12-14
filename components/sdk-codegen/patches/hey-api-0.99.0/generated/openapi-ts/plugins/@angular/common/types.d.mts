import { HttpRequestsConfig, UserHttpRequestsConfig } from "./http-requests/types.mjs";
import { HttpResourcesConfig, UserHttpResourcesConfig } from "./http-resources/types.mjs";
import { AngularImports } from "./imports.mjs";
import { DefinePlugin, OperationsStrategy, Plugin } from "@hey-api/shared";

//#region src/plugins/@angular/common/types.d.ts
type UserConfig = Plugin.Name<'@angular/common'> & Plugin.Hooks & Plugin.UserComments & Plugin.UserExports & {
  /**
   * Options for generating HTTP Request instances.
   *
   * @default 'flat'
   */
  httpRequests?: boolean | OperationsStrategy | UserHttpRequestsConfig;
  /**
   * Options for generating HTTP resource APIs.
   *
   * @default 'flat'
   */
  httpResources?: boolean | OperationsStrategy | UserHttpResourcesConfig;
};
type Config = Plugin.Name<'@angular/common'> & Plugin.Hooks & Plugin.Comments & Plugin.Exports & {
  /**
   * Options for generating HTTP Request instances.
   */
  httpRequests: HttpRequestsConfig;
  /**
   * Options for generating HTTP resource APIs.
   */
  httpResources: HttpResourcesConfig;
};
type AngularCommonPlugin = DefinePlugin<UserConfig, Config, never, AngularImports>;
//#endregion
export { AngularCommonPlugin, UserConfig };