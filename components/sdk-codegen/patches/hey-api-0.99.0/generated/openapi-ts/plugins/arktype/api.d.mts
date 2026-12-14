import { $ } from "../../ts-dsl/index.mjs";
import { ValidatorArgs } from "./shared/types.mjs";
import { ArktypePlugin } from "./types.mjs";
import { RequestSchemaContext } from "@hey-api/shared";

//#region src/plugins/arktype/api.d.ts
type ArrowFunc = Extract<ReturnType<typeof $.func>, {
  '~mode': 'arrow';
}>;
type IApi = {
  createRequestValidator: (args: RequestSchemaContext<ArktypePlugin['Instance']>) => ArrowFunc | undefined;
  createResponseValidator: (args: ValidatorArgs) => ArrowFunc | undefined;
};
//#endregion
export { IApi };