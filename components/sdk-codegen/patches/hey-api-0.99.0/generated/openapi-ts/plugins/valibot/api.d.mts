import { $ } from "../../ts-dsl/index.mjs";
import { Pipe } from "./shared/pipes.mjs";
import { ValidatorArgs } from "./shared/types.mjs";
import { ValibotPlugin } from "./types.mjs";
import { Symbol } from "@hey-api/codegen-core";
import { RequestSchemaContext } from "@hey-api/shared";

//#region src/plugins/valibot/api.d.ts
type ArrowFunc = Extract<ReturnType<typeof $.func>, {
  '~mode': 'arrow';
}>;
type IApi = {
  createRequestSchema: (ctx: RequestSchemaContext<ValibotPlugin['Instance']>) => Symbol | Pipe | undefined;
  createRequestValidator: (ctx: RequestSchemaContext<ValibotPlugin['Instance']>) => ArrowFunc | undefined;
  createResponseHandlers: (ctx: ValidatorArgs) => {
    transformer: ArrowFunc | undefined;
    validator: ArrowFunc | undefined;
  };
  createResponseTransformer: (ctx: ValidatorArgs) => ArrowFunc | undefined;
  createResponseValidator: (ctx: ValidatorArgs) => ArrowFunc | undefined;
};
//#endregion
export { IApi };