import { $ } from "../../../ts-dsl/index.mjs";

//#region src/plugins/shared/utils/coerce.d.ts
type MaybeBigInt = (value: unknown, format: string | undefined) => ReturnType<typeof $.fromValue>;
type ShouldCoerceToBigInt = (format: string | undefined) => boolean;
//#endregion
export { MaybeBigInt, ShouldCoerceToBigInt };