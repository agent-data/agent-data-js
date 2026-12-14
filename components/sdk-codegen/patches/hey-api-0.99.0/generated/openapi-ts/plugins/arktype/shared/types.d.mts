import { ArktypePlugin } from "../types.mjs";
import { IR } from "@hey-api/shared";
import ts from "typescript";

//#region src/plugins/arktype/shared/types.d.ts
type ValidatorArgs = {
  operation: IR.OperationObject; /** The plugin instance. */
  plugin: ArktypePlugin['Instance'];
};
//#endregion
export { ValidatorArgs };