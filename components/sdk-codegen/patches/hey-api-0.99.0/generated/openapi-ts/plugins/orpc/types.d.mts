import { PluginValidatorNames } from "../types.mjs";
import { ContractsConfig, UserContractsConfig } from "./contracts/types.mjs";
import { OrpcImports } from "./imports.mjs";
import { DefinePlugin, OperationsStrategy, Plugin } from "@hey-api/shared";

//#region src/plugins/orpc/types.d.ts
type UserConfig = Plugin.Name<'orpc'> & Plugin.Hooks & Plugin.UserExports & {
  /**
   * Define the structure of generated oRPC contracts.
   *
   * String shorthand:
   * - `'byTags'` – one container per operation tag
   * - `'flat'` – standalone functions, no container
   * - `'single'` – all operations in a single container
   * - custom function for full control
   *
   * Use the object form for advanced configuration.
   *
   * @default 'single'
   */
  contracts?: OperationsStrategy | UserContractsConfig;
  /**
   * Validate input/output schemas.
   *
   * @default true
   */
  validator?: PluginValidatorNames | boolean | {
    /**
     * The validator plugin to use for input schemas.
     *
     * Can be a validator plugin name or boolean (true to auto-select, false
     * to disable).
     *
     * @default true
     */
    input?: PluginValidatorNames | boolean;
    /**
     * The validator plugin to use for output schemas.
     *
     * Can be a validator plugin name or boolean (true to auto-select, false
     * to disable).
     *
     * @default true
     */
    output?: PluginValidatorNames | boolean;
  };
};
type Config = Plugin.Name<'orpc'> & Plugin.Hooks & Plugin.Exports & {
  /** Define the structure of generated oRPC contracts. */contracts: ContractsConfig; /** Validate input/output schemas. */
  validator: {
    /** The validator plugin to use for input schemas. */input: PluginValidatorNames | false; /** The validator plugin to use for output schemas. */
    output: PluginValidatorNames | false;
  };
};
type OrpcPlugin = DefinePlugin<UserConfig, Config, never, OrpcImports>;
//#endregion
export { OrpcPlugin, UserConfig };