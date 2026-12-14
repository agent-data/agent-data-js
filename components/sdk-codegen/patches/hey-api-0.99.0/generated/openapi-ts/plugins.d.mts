import { UserHttpRequestsConfig } from "./plugins/@angular/common/http-requests/types.mjs";
import { UserHttpResourcesConfig } from "./plugins/@angular/common/http-resources/types.mjs";
import { ObjectTsDsl } from "./ts-dsl/expr/object.mjs";
import { DollarTsDsl } from "./ts-dsl/index.mjs";
import { NameRulesOverrides } from "./plugins/@faker-js/faker/shared/types.mjs";
import { FakerCompatibilityVersion, UserConfig } from "./plugins/@faker-js/faker/types.mjs";
import { UserConfig as UserConfig$1 } from "./plugins/@hey-api/client-axios/types.mjs";
import { UserConfig as UserConfig$2 } from "./plugins/@hey-api/client-fetch/types.mjs";
import { UserConfig as UserConfig$3 } from "./plugins/@hey-api/client-next/types.mjs";
import { UserConfig as UserConfig$4 } from "./plugins/@hey-api/client-nuxt/types.mjs";
import { UserConfig as UserConfig$5 } from "./plugins/@hey-api/client-ofetch/types.mjs";
import { UserConfig as UserConfig$6 } from "./plugins/@hey-api/client-angular/types.mjs";
import { UserConfig as UserConfig$7 } from "./plugins/@hey-api/client-ky/types.mjs";
import { UserConfig as UserConfig$8 } from "./plugins/@hey-api/schemas/types.mjs";
import { PluginClientNames, PluginSourceNames, PluginTransformerNames, PluginValidatorNames } from "./plugins/types.mjs";
import { UserExamplesConfig } from "./plugins/@hey-api/sdk/examples.mjs";
import { UserOperationsConfig } from "./plugins/@hey-api/sdk/operations/types.mjs";
import { UserConfig as UserConfig$9 } from "./plugins/@hey-api/sdk/types.mjs";
import { ExpressionTransformer, TypeTransformer, UserConfig as UserConfig$10 } from "./plugins/@hey-api/transformers/types.mjs";
import { HeyApiTypeScriptResolvers } from "./plugins/@hey-api/typescript/resolvers.mjs";
import { EnumsType, UserConfig as UserConfig$11 } from "./plugins/@hey-api/typescript/types.mjs";
import { UserConfig as UserConfig$12 } from "./plugins/@pinia/colada/types.mjs";
import { UserConfig as UserConfig$13 } from "./plugins/@tanstack/angular-query-experimental/types.mjs";
import { UserConfig as UserConfig$14 } from "./plugins/@tanstack/preact-query/types.mjs";
import { UserConfig as UserConfig$15 } from "./plugins/@tanstack/react-query/types.mjs";
import { UserConfig as UserConfig$16 } from "./plugins/@tanstack/solid-query/types.mjs";
import { UserConfig as UserConfig$17 } from "./plugins/@tanstack/svelte-query/types.mjs";
import { UserConfig as UserConfig$18 } from "./plugins/@tanstack/vue-query/types.mjs";
import { UserConfig as UserConfig$19 } from "./plugins/arktype/types.mjs";
import { UserConfig as UserConfig$20 } from "./plugins/fastify/types.mjs";
import { UserConfig as UserConfig$21 } from "./plugins/msw/types.mjs";
import { UserConfig as UserConfig$22 } from "./plugins/nestjs/types.mjs";
import { UserContractsConfig } from "./plugins/orpc/contracts/types.mjs";
import { UserConfig as UserConfig$23 } from "./plugins/orpc/types.mjs";
import { UserConfig as UserConfig$24 } from "./plugins/swr/types.mjs";
import { ValibotResolvers } from "./plugins/valibot/resolvers.mjs";
import { UserConfig as UserConfig$25 } from "./plugins/valibot/types.mjs";
import { ZodResolvers } from "./plugins/zod/resolvers.mjs";
import { UserConfig as UserConfig$26, ZodCompatibilityVersion } from "./plugins/zod/types.mjs";
import { UserConfig as UserConfig$27 } from "./plugins/@angular/common/types.mjs";

//#region src/plugins.d.ts
declare namespace plugins_d_exports {
  export { angularCommon, arktype, clientAngular, clientAxios, clientFetch, clientKy, clientNext, clientNuxt, clientOfetch, faker, fastify, msw, nestjs, orpc, piniaColada, schemas, sdk, swr, tanstackAngularQuery, tanstackPreactQuery, tanstackReactQuery, tanstackSolidQuery, tanstackSvelteQuery, tanstackVueQuery, transformers, typescript, valibot, zod };
}
declare const clientAngular: (config?: Omit<UserConfig$6, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@hey-api/client-angular"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserIndexExportOption & {
  baseUrl?: string | number | boolean;
  bundle?: boolean;
  runtimeConfigPath?: string;
  strictBaseUrl?: boolean;
} & {
  throwOnError?: boolean;
} & {
  name: "@hey-api/client-angular";
};
declare const clientAxios: (config?: Omit<UserConfig$1, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@hey-api/client-axios"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserIndexExportOption & {
  baseUrl?: string | number | boolean;
  bundle?: boolean;
  runtimeConfigPath?: string;
  strictBaseUrl?: boolean;
} & {
  throwOnError?: boolean;
} & {
  name: "@hey-api/client-axios";
};
declare const clientFetch: (config?: Omit<UserConfig$2, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@hey-api/client-fetch"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserIndexExportOption & {
  baseUrl?: string | number | boolean;
  bundle?: boolean;
  runtimeConfigPath?: string;
  strictBaseUrl?: boolean;
} & {
  throwOnError?: boolean;
} & {
  name: "@hey-api/client-fetch";
};
declare const clientKy: (config?: Omit<UserConfig$7, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@hey-api/client-ky"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserIndexExportOption & {
  baseUrl?: string | number | boolean;
  bundle?: boolean;
  runtimeConfigPath?: string;
  strictBaseUrl?: boolean;
} & {
  throwOnError?: boolean;
} & {
  name: "@hey-api/client-ky";
};
declare const clientNext: (config?: Omit<UserConfig$3, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@hey-api/client-next"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserIndexExportOption & {
  baseUrl?: string | number | boolean;
  bundle?: boolean;
  runtimeConfigPath?: string;
  strictBaseUrl?: boolean;
} & {
  throwOnError?: boolean;
} & {
  name: "@hey-api/client-next";
};
declare const clientNuxt: (config?: Omit<UserConfig$4, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@hey-api/client-nuxt"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserIndexExportOption & {
  baseUrl?: string | number | boolean;
  bundle?: boolean;
  runtimeConfigPath?: string;
  strictBaseUrl?: boolean;
} & {
  name: "@hey-api/client-nuxt";
};
declare const clientOfetch: (config?: Omit<UserConfig$5, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@hey-api/client-ofetch"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserIndexExportOption & {
  baseUrl?: string | number | boolean;
  bundle?: boolean;
  runtimeConfigPath?: string;
  strictBaseUrl?: boolean;
} & {
  throwOnError?: boolean;
} & {
  name: "@hey-api/client-ofetch";
};
declare const schemas: (config?: Omit<UserConfig$8, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@hey-api/schemas"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserIndexExportOption & {
  nameBuilder?: string | ((name: string, schema: unknown) => string);
  type?: "form" | "json";
} & {
  name: "@hey-api/schemas";
};
declare const sdk: (config?: Omit<UserConfig$9, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@hey-api/sdk"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserCommentsOption & import("@hey-api/shared").UserIndexExportOption & {
  auth?: boolean;
  client?: PluginClientNames | boolean;
  examples?: boolean | UserExamplesConfig;
  operations?: import("@hey-api/shared").OperationsStrategy | UserOperationsConfig;
  paramsStructure?: "flat" | "grouped";
  responseStyle?: "data" | "fields";
  transformer?: PluginTransformerNames | boolean | {
    response?: PluginTransformerNames | boolean;
  };
  validator?: PluginValidatorNames | boolean | {
    request?: PluginValidatorNames | boolean;
    response?: PluginValidatorNames | boolean;
  };
  asClass?: boolean;
  classNameBuilder?: import("@hey-api/shared").NameTransformer;
  classStructure?: "auto" | "off";
  instance?: string | boolean;
  methodNameBuilder?: import("@hey-api/shared").NameTransformer;
  operationId?: boolean;
  response?: "body" | "response";
} & {
  name: "@hey-api/sdk";
};
declare const transformers: (config?: Omit<UserConfig$10, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@hey-api/transformers"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserIndexExportOption & {
  bigInt?: boolean;
  dates?: boolean | "date" | "temporal";
  transformers?: ReadonlyArray<ExpressionTransformer>;
  typeTransformers?: ReadonlyArray<TypeTransformer>;
} & {
  name: "@hey-api/transformers";
};
declare const typescript: (config?: Omit<UserConfig$11, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@hey-api/typescript"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserCommentsOption & import("@hey-api/shared").UserIndexExportOption & HeyApiTypeScriptResolvers & {
  case?: Exclude<import("@hey-api/shared").Casing, "SCREAMING_SNAKE_CASE">;
  definitions?: import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    name?: import("@hey-api/shared").NameTransformer;
  };
  enums?: boolean | EnumsType | {
    case?: import("@hey-api/shared").Casing;
    constantsIgnoreNull?: boolean;
    enabled?: boolean;
    mode?: EnumsType;
  };
  errors?: import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    error?: import("@hey-api/shared").NameTransformer;
    name?: import("@hey-api/shared").NameTransformer;
  };
  requests?: import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    name?: import("@hey-api/shared").NameTransformer;
  };
  responses?: import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    name?: import("@hey-api/shared").NameTransformer;
    response?: import("@hey-api/shared").NameTransformer;
  };
  topType?: "any" | "unknown";
  webhooks?: import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    name?: import("@hey-api/shared").NameTransformer;
    payload?: import("@hey-api/shared").NameTransformer;
  };
} & {
  name: "@hey-api/typescript";
};
declare const angularCommon: (config?: Omit<UserConfig$27, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@angular/common"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserCommentsOption & import("@hey-api/shared").UserIndexExportOption & {
  httpRequests?: boolean | import("@hey-api/shared").OperationsStrategy | UserHttpRequestsConfig;
  httpResources?: boolean | import("@hey-api/shared").OperationsStrategy | UserHttpResourcesConfig;
} & {
  name: "@angular/common";
};
declare const faker: (config?: Omit<UserConfig, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@faker-js/faker"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserIndexExportOption & {
  case?: import("@hey-api/shared").Casing;
  compatibilityVersion?: FakerCompatibilityVersion;
  definitions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  locale?: string;
  maxCallDepth?: number;
  nameRules?: {
    number?: NameRulesOverrides;
    string?: NameRulesOverrides;
  };
  requests?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  responses?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
} & {
  name: "@faker-js/faker";
};
declare const piniaColada: (config?: Omit<UserConfig$12, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@pinia/colada"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserCommentsOption & import("@hey-api/shared").UserIndexExportOption & {
  case?: import("@hey-api/shared").Casing;
  mutationOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  queryKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  queryOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
} & {
  name: "@pinia/colada";
};
declare const tanstackAngularQuery: (config?: Omit<UserConfig$13, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@tanstack/angular-query-experimental"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserCommentsOption & import("@hey-api/shared").UserIndexExportOption & {
  case?: import("@hey-api/shared").Casing;
  getQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  infiniteQueryKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  infiniteQueryOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  mutationKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  mutationOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    exported?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  queryKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  queryOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    exported?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  setQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
} & {
  name: "@tanstack/angular-query-experimental";
};
declare const tanstackPreactQuery: (config?: Omit<UserConfig$14, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@tanstack/preact-query"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserCommentsOption & import("@hey-api/shared").UserIndexExportOption & {
  case?: import("@hey-api/shared").Casing;
  getQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  infiniteQueryKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  infiniteQueryOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  mutationKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  mutationOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    exported?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  queryKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  queryOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    exported?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  setQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  useGetQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  useMutation?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  useQuery?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  useSetQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
} & {
  name: "@tanstack/preact-query";
};
declare const tanstackReactQuery: (config?: Omit<UserConfig$15, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@tanstack/react-query"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserCommentsOption & import("@hey-api/shared").UserIndexExportOption & {
  case?: import("@hey-api/shared").Casing;
  getQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  infiniteQueryKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  infiniteQueryOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  mutationKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  mutationOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    exported?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  queryKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  queryOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    exported?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  setQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  useGetQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  useMutation?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  useQuery?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  useSetQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
} & {
  name: "@tanstack/react-query";
};
declare const tanstackSolidQuery: (config?: Omit<UserConfig$16, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@tanstack/solid-query"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserCommentsOption & import("@hey-api/shared").UserIndexExportOption & {
  case?: import("@hey-api/shared").Casing;
  getQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  infiniteQueryKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  infiniteQueryOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  mutationKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  mutationOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    exported?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  queryKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  queryOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    exported?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  setQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
} & {
  name: "@tanstack/solid-query";
};
declare const tanstackSvelteQuery: (config?: Omit<UserConfig$17, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@tanstack/svelte-query"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserCommentsOption & import("@hey-api/shared").UserIndexExportOption & {
  case?: import("@hey-api/shared").Casing;
  getQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  infiniteQueryKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  infiniteQueryOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  mutationKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  mutationOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    exported?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  queryKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  queryOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    exported?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  setQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
} & {
  name: "@tanstack/svelte-query";
};
declare const tanstackVueQuery: (config?: Omit<UserConfig$18, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"@tanstack/vue-query"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserCommentsOption & import("@hey-api/shared").UserIndexExportOption & {
  case?: import("@hey-api/shared").Casing;
  getQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  infiniteQueryKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  infiniteQueryOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  mutationKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  mutationOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    exported?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  queryKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  queryOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    exported?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  setQueryData?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
} & {
  name: "@tanstack/vue-query";
};
declare const arktype: (config?: Omit<UserConfig$19, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"arktype"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserCommentsOption & import("@hey-api/shared").UserIndexExportOption & {
  case?: import("@hey-api/shared").Casing;
  definitions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    types?: {
      infer?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
    };
  };
  metadata?: boolean;
  requests?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    types?: {
      infer?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
    };
  };
  responses?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    types?: {
      infer?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
    };
  };
  types?: {
    infer?: boolean | import("@hey-api/shared").NameTransformer | {
      case?: import("@hey-api/shared").Casing;
      enabled?: boolean;
    };
  };
  webhooks?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    types?: {
      infer?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
    };
  };
} & {
  name: "arktype";
};
declare const fastify: (config?: Omit<UserConfig$20, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"fastify"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserIndexExportOption & {
  name: "fastify";
};
declare const msw: (config?: Omit<UserConfig$21, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"msw"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserCommentsOption & import("@hey-api/shared").UserIndexExportOption & {
  baseUrl?: string | number | boolean;
  responseFallback?: "error" | "passthrough";
  source?: import("@hey-api/types").MaybeArray<PluginSourceNames>;
} & {
  name: "msw";
};
declare const nestjs: (config?: Omit<UserConfig$22, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"nestjs"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserIndexExportOption & {
  name: "nestjs";
};
declare const orpc: (config?: Omit<UserConfig$23, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"orpc"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserIndexExportOption & {
  contracts?: import("@hey-api/shared").OperationsStrategy | UserContractsConfig;
  validator?: PluginValidatorNames | boolean | {
    input?: PluginValidatorNames | boolean;
    output?: PluginValidatorNames | boolean;
  };
} & {
  name: "orpc";
};
declare const swr: (config?: Omit<UserConfig$24, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"swr"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserCommentsOption & import("@hey-api/shared").UserIndexExportOption & {
  case?: import("@hey-api/shared").Casing;
  infiniteQueryKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  infiniteQueryOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  mutationOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  queryKeys?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    tags?: boolean;
  };
  queryOptions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    exported?: boolean;
    meta?: (operation: import("@hey-api/shared").IR.OperationObject) => Record<string, unknown>;
    name?: import("@hey-api/shared").NameTransformer;
  };
  useSwr?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
} & {
  name: "swr";
};
declare const valibot: (config?: Omit<UserConfig$25, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"valibot"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserCommentsOption & import("@hey-api/shared").UserIndexExportOption & ValibotResolvers & {
  case?: import("@hey-api/shared").Casing;
  definitions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  metadata?: boolean | ((ctx: DollarTsDsl & {
    node: ReturnType<(...args: ConstructorParameters<typeof ObjectTsDsl>) => ObjectTsDsl>;
    schema: import("@hey-api/shared").IR.SchemaObject;
  }) => void);
  requests?: boolean | import("@hey-api/shared").NameTransformer | {
    body?: boolean | import("@hey-api/shared").NameTransformer | {
      case?: import("@hey-api/shared").Casing;
      enabled?: boolean;
      name?: import("@hey-api/shared").NameTransformer;
    };
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    headers?: boolean | import("@hey-api/shared").NameTransformer | {
      case?: import("@hey-api/shared").Casing;
      enabled?: boolean;
      name?: import("@hey-api/shared").NameTransformer;
    };
    name?: import("@hey-api/shared").NameTransformer;
    path?: boolean | import("@hey-api/shared").NameTransformer | {
      case?: import("@hey-api/shared").Casing;
      enabled?: boolean;
      name?: import("@hey-api/shared").NameTransformer;
    };
    query?: boolean | import("@hey-api/shared").NameTransformer | {
      case?: import("@hey-api/shared").Casing;
      enabled?: boolean;
      name?: import("@hey-api/shared").NameTransformer;
    };
    shouldExtract?: import("@hey-api/types").MaybeFunc<(ctx: {
      operation: import("@hey-api/shared").IR.OperationObject;
    }) => boolean>;
  };
  responses?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
  webhooks?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
  };
} & {
  name: "valibot";
};
declare const zod: (config?: Omit<UserConfig$26, "name"> | undefined) => import("@hey-api/shared").Plugin.Name<"zod"> & import("@hey-api/shared").Plugin.Hooks & import("@hey-api/shared").UserCommentsOption & import("@hey-api/shared").UserIndexExportOption & ZodResolvers & {
  case?: import("@hey-api/shared").Casing;
  compatibilityVersion?: ZodCompatibilityVersion;
  dates?: {
    local?: boolean;
    offset?: boolean;
  };
  definitions?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    types?: {
      infer?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
      input?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
      output?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
    };
  };
  metadata?: boolean | ((ctx: DollarTsDsl & {
    node: ReturnType<(...args: ConstructorParameters<typeof ObjectTsDsl>) => ObjectTsDsl>;
    schema: import("@hey-api/shared").IR.SchemaObject;
  }) => void);
  requests?: boolean | import("@hey-api/shared").NameTransformer | {
    body?: boolean | import("@hey-api/shared").NameTransformer | {
      case?: import("@hey-api/shared").Casing;
      enabled?: boolean;
      name?: import("@hey-api/shared").NameTransformer;
      types?: {
        infer?: boolean | import("@hey-api/shared").NameTransformer | {
          case?: import("@hey-api/shared").Casing;
          enabled?: boolean;
          name?: import("@hey-api/shared").NameTransformer;
        };
        input?: boolean | import("@hey-api/shared").NameTransformer | {
          case?: import("@hey-api/shared").Casing;
          enabled?: boolean;
          name?: import("@hey-api/shared").NameTransformer;
        };
        output?: boolean | import("@hey-api/shared").NameTransformer | {
          case?: import("@hey-api/shared").Casing;
          enabled?: boolean;
          name?: import("@hey-api/shared").NameTransformer;
        };
      };
    };
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    headers?: boolean | import("@hey-api/shared").NameTransformer | {
      case?: import("@hey-api/shared").Casing;
      enabled?: boolean;
      name?: import("@hey-api/shared").NameTransformer;
      types?: {
        infer?: boolean | import("@hey-api/shared").NameTransformer | {
          case?: import("@hey-api/shared").Casing;
          enabled?: boolean;
          name?: import("@hey-api/shared").NameTransformer;
        };
        input?: boolean | import("@hey-api/shared").NameTransformer | {
          case?: import("@hey-api/shared").Casing;
          enabled?: boolean;
          name?: import("@hey-api/shared").NameTransformer;
        };
        output?: boolean | import("@hey-api/shared").NameTransformer | {
          case?: import("@hey-api/shared").Casing;
          enabled?: boolean;
          name?: import("@hey-api/shared").NameTransformer;
        };
      };
    };
    name?: import("@hey-api/shared").NameTransformer;
    path?: boolean | import("@hey-api/shared").NameTransformer | {
      case?: import("@hey-api/shared").Casing;
      enabled?: boolean;
      name?: import("@hey-api/shared").NameTransformer;
      types?: {
        infer?: boolean | import("@hey-api/shared").NameTransformer | {
          case?: import("@hey-api/shared").Casing;
          enabled?: boolean;
          name?: import("@hey-api/shared").NameTransformer;
        };
        input?: boolean | import("@hey-api/shared").NameTransformer | {
          case?: import("@hey-api/shared").Casing;
          enabled?: boolean;
          name?: import("@hey-api/shared").NameTransformer;
        };
        output?: boolean | import("@hey-api/shared").NameTransformer | {
          case?: import("@hey-api/shared").Casing;
          enabled?: boolean;
          name?: import("@hey-api/shared").NameTransformer;
        };
      };
    };
    query?: boolean | import("@hey-api/shared").NameTransformer | {
      case?: import("@hey-api/shared").Casing;
      enabled?: boolean;
      name?: import("@hey-api/shared").NameTransformer;
      types?: {
        infer?: boolean | import("@hey-api/shared").NameTransformer | {
          case?: import("@hey-api/shared").Casing;
          enabled?: boolean;
          name?: import("@hey-api/shared").NameTransformer;
        };
        input?: boolean | import("@hey-api/shared").NameTransformer | {
          case?: import("@hey-api/shared").Casing;
          enabled?: boolean;
          name?: import("@hey-api/shared").NameTransformer;
        };
        output?: boolean | import("@hey-api/shared").NameTransformer | {
          case?: import("@hey-api/shared").Casing;
          enabled?: boolean;
          name?: import("@hey-api/shared").NameTransformer;
        };
      };
    };
    shouldExtract?: import("@hey-api/types").MaybeFunc<(ctx: {
      operation: import("@hey-api/shared").IR.OperationObject;
    }) => boolean>;
    types?: {
      infer?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
      input?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
      output?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
    };
  };
  responses?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    types?: {
      infer?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
      input?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
      output?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
    };
  };
  types?: {
    infer?: boolean | {
      case?: import("@hey-api/shared").Casing;
      enabled?: boolean;
    };
    input?: boolean | {
      case?: import("@hey-api/shared").Casing;
      enabled?: boolean;
    };
    output?: boolean | {
      case?: import("@hey-api/shared").Casing;
      enabled?: boolean;
    };
  };
  webhooks?: boolean | import("@hey-api/shared").NameTransformer | {
    case?: import("@hey-api/shared").Casing;
    enabled?: boolean;
    name?: import("@hey-api/shared").NameTransformer;
    types?: {
      infer?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
      input?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
      output?: boolean | import("@hey-api/shared").NameTransformer | {
        case?: import("@hey-api/shared").Casing;
        enabled?: boolean;
        name?: import("@hey-api/shared").NameTransformer;
      };
    };
  };
} & {
  name: "zod";
};
//#endregion
export { angularCommon, arktype, clientAngular, clientAxios, clientFetch, clientKy, clientNext, clientNuxt, clientOfetch, faker, fastify, msw, nestjs, orpc, piniaColada, plugins_d_exports, schemas, sdk, swr, tanstackAngularQuery, tanstackPreactQuery, tanstackReactQuery, tanstackSolidQuery, tanstackSvelteQuery, tanstackVueQuery, transformers, typescript, valibot, zod };