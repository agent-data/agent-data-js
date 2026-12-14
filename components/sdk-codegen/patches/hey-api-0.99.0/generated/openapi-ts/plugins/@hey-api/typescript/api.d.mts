import { Type } from "./shared/types.mjs";
import { HeyApiTypeScriptPlugin } from "./types.mjs";
import { IR } from "@hey-api/shared";

//#region src/plugins/@hey-api/typescript/api.d.ts
type IApi = {
  schemaToType: (plugin: HeyApiTypeScriptPlugin['Instance'], schema: IR.SchemaObject) => Type;
};
//#endregion
export { IApi };