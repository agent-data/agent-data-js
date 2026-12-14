import { UserConfig } from "./config/types.mjs";
import { Logger } from "@hey-api/codegen-core";
import { Context } from "@hey-api/shared";
import { LazyOrAsync, MaybeArray } from "@hey-api/types";

//#region src/generate.d.ts
/**
 * Generate a client from the provided configuration.
 *
 * @param userConfig User provided {@link UserConfig} configuration(s).
 */
declare function createClient(userConfig?: LazyOrAsync<MaybeArray<UserConfig>>, logger?: Logger): Promise<ReadonlyArray<Context>>;
//#endregion
export { createClient };