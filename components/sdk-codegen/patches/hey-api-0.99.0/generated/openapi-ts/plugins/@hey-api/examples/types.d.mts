import { Casing, DefinePlugin, Plugin } from "@hey-api/shared";

//#region src/plugins/@hey-api/examples/types.d.ts
type UserConfig = Plugin.Name<'@hey-api/examples'> & Plugin.Hooks & Plugin.UserExports & {
  /**
   * Casing convention for generated names.
   *
   * @default 'camelCase'
   */
  case?: Casing;
};
type Config = Plugin.Name<'@hey-api/examples'> & Plugin.Hooks & Plugin.Exports & {
  /** Casing convention for generated names. */case: Casing;
};
type HeyApiExamplesPlugin = DefinePlugin<UserConfig, Config>;
//#endregion
export { HeyApiExamplesPlugin };