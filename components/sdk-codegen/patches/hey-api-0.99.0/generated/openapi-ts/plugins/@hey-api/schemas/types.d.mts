import { DefinePlugin, Plugin } from "@hey-api/shared";

//#region src/plugins/@hey-api/schemas/types.d.ts
type UserConfig = Plugin.Name<'@hey-api/schemas'> & Plugin.Hooks & Plugin.UserExports & {
  /**
   * Customise the schema name. By default, `{{name}}Schema` is used. `name` is a
   * valid JavaScript/TypeScript identifier, e.g., if your schema name is
   * "Foo-Bar", `name` value would be "FooBar".
   *
   * @default '{{name}}Schema'
   */
  nameBuilder?: string | ((name: string, schema: unknown) => string);
  /**
   * Choose schema type to generate. Select 'form' if you don't want
   * descriptions to reduce bundle size and you plan to use schemas
   * for form validation
   *
   * @default 'json'
   */
  type?: 'form' | 'json';
};
type HeyApiSchemasPlugin = DefinePlugin<UserConfig, UserConfig>;
//#endregion
export { HeyApiSchemasPlugin, UserConfig };