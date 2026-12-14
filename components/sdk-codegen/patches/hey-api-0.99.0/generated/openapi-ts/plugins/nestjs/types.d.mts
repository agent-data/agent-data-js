import { DefinePlugin, Plugin } from "@hey-api/shared";

//#region src/plugins/nestjs/types.d.ts
type UserConfig = Plugin.Name<'nestjs'> & Plugin.Hooks & Plugin.UserExports;
type NestJsPlugin = DefinePlugin<UserConfig, UserConfig>;
//#endregion
export { NestJsPlugin, UserConfig };