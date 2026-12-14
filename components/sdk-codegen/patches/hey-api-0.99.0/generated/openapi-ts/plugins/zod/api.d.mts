import { $ } from "../../ts-dsl/index.mjs";
import { Chain } from "./shared/chain.mjs";
import { ValidatorArgs } from "./shared/types.mjs";
import { ZodPlugin } from "./types.mjs";
import { Symbol } from "@hey-api/codegen-core";
import { RequestSchemaContext } from "@hey-api/shared";

//#region src/plugins/zod/api.d.ts
type ArrowFunc = Extract<ReturnType<typeof $.func>, {
  '~mode': 'arrow';
}>;
type IApi = {
  createRequestSchema: (ctx: RequestSchemaContext<ZodPlugin['Instance']>) => Symbol | Chain | undefined;
  createRequestValidator: (ctx: RequestSchemaContext<ZodPlugin['Instance']>) => ArrowFunc | undefined;
  createResponseHandlers: (ctx: ValidatorArgs) => {
    transformer: ArrowFunc | undefined;
    validator: ArrowFunc | undefined;
  };
  createResponseTransformer: (ctx: ValidatorArgs) => ArrowFunc | undefined;
  createResponseValidator: (ctx: ValidatorArgs) => ArrowFunc | undefined;
};
//#endregion
export { IApi };