import { UserConfig } from "./types.mjs";
import { ResolvedJob } from "./resolve.mjs";
import { Logger } from "@hey-api/codegen-core";

//#region src/config/init.d.ts
type Configs = {
  dependencies: Record<string, string>;
  jobs: ReadonlyArray<ResolvedJob>;
  /**
   * @deprecated Use `jobs` instead.
   */
  results: ReadonlyArray<ResolvedJob>;
};
/**
 * @internal
 */
declare function resolveJobs({
  logger,
  userConfigs
}: {
  logger: Logger;
  userConfigs: ReadonlyArray<UserConfig>;
}): Promise<Configs>;
//#endregion
export { resolveJobs };