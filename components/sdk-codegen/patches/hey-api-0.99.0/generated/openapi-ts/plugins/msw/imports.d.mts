import { TsDsl } from "../../ts-dsl/base.mjs";
import { PluginInstance } from "@hey-api/shared";

//#region src/plugins/msw/imports.d.ts
declare function mswImports(plugin: PluginInstance): {
  DefaultBodyType: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  HttpHandler: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  HttpResponse: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  HttpResponseResolver: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  RequestHandlerOptions: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  http: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
};
type MswImports = ReturnType<typeof mswImports>;
//#endregion
export { MswImports };