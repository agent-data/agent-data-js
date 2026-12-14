import { TsDsl } from "../../../ts-dsl/base.mjs";
import { PluginInstance } from "@hey-api/shared";

//#region src/plugins/@hey-api/sdk/imports.d.ts
declare function sdkImports(plugin: PluginInstance): {
  Client: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  ClientMeta: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  Composable: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  Options: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  RequestResult: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  ServerSentEventsResult: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  TDataShape: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  angular: {
    HttpRequest: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
    Injectable: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
    httpResource: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
    inject: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  };
  buildClientParams: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  formDataBodySerializer: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  urlSearchParamsBodySerializer: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
};
type SdkImports = ReturnType<typeof sdkImports>;
//#endregion
export { SdkImports };