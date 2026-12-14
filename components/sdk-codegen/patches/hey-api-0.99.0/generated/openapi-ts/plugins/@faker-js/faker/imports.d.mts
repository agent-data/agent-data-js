import { TsDsl } from "../../../ts-dsl/base.mjs";
import { PluginInstance } from "@hey-api/shared";

//#region src/plugins/@faker-js/faker/imports.d.ts
declare function fakerImports(plugin: PluginInstance): {
  Faker: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  faker: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
};
type FakerImports = ReturnType<typeof fakerImports>;
//#endregion
export { FakerImports };