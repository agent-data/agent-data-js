import { FastifyImports } from "./imports.mjs";
import { DefinePlugin, Plugin } from "@hey-api/shared";

//#region src/plugins/fastify/types.d.ts
type UserConfig = Plugin.Name<'fastify'> & Plugin.Hooks & Plugin.UserExports;
type FastifyPlugin = DefinePlugin<UserConfig, UserConfig, never, FastifyImports>;
//#endregion
export { FastifyPlugin, UserConfig };