import { TsDsl } from "../../../ts-dsl/base.mjs";
import { PluginInstance } from "@hey-api/shared";

//#region src/plugins/@angular/common/imports.d.ts
declare function angularImports(plugin: PluginInstance): {
  HttpRequest: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  Injectable: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  httpResource: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  inject: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
};
type AngularImports = ReturnType<typeof angularImports>;
//#endregion
export { AngularImports };