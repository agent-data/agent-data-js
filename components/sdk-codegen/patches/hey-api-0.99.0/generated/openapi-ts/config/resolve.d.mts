import { Config } from "./types.mjs";
//#region src/config/resolve.d.ts
type ResolvedJob = {
  config: Config;
  errors: Array<Error>;
  index: number;
};
//#endregion
export { ResolvedJob };