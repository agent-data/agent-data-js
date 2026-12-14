import { $ } from "../../../ts-dsl/index.mjs";

//#region src/plugins/zod/shared/chain.d.ts
type Chain = ReturnType<typeof $.call | typeof $.expr>;
type ChainResult = Chain | undefined;
//#endregion
export { Chain, ChainResult };