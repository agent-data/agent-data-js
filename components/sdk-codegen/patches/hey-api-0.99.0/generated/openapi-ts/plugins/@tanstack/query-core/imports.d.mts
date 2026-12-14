import { TsDsl } from "../../../ts-dsl/base.mjs";
import { PluginInstance } from "@hey-api/shared";

//#region src/plugins/@tanstack/query-core/imports.d.ts
declare function tanStackQueryImports(plugin: PluginInstance): {
  axios: {
    AxiosError: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  };
  DefaultError: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  InfiniteData: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  MutationOptions: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  QueryClient: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  infiniteQueryOptions: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  queryOptions: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  useMutation: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  useQuery: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
  useQueryClient: import("@hey-api/codegen-core").Symbol<TsDsl<import("typescript").Node, "typescript">>;
};
type TanStackQueryImports = ReturnType<typeof tanStackQueryImports>;
//#endregion
export { TanStackQueryImports };