import { UserConfig } from "./config/types.mjs";
import { CallArgs } from "./ts-dsl/expr/call.mjs";
import { ExampleOptions, TsDslContext, ctx } from "./ts-dsl/utils/context.mjs";
import { MaybeTsDsl, TsDsl, TypeTsDsl } from "./ts-dsl/base.mjs";
import { keywords } from "./ts-dsl/utils/keywords.mjs";
import { regexp } from "./ts-dsl/utils/regexp.mjs";
import { TypeScriptRenderer } from "./ts-dsl/utils/render.mjs";
import { reserved } from "./ts-dsl/utils/reserved.mjs";
import { $, DollarTsDsl } from "./ts-dsl/index.mjs";
import { FakerJsFakerPlugin } from "./plugins/@faker-js/faker/types.mjs";
import { FakerJsFakerResolvers } from "./plugins/@faker-js/faker/resolvers/types.mjs";
import { Client as Client$1 } from "./plugins/@hey-api/client-angular/bundle/types.mjs";
import { Client as Client$2 } from "./plugins/@hey-api/client-axios/bundle/types.mjs";
import { HeyApiClientAxiosPlugin } from "./plugins/@hey-api/client-axios/types.mjs";
import { Client as Client$3 } from "./plugins/@hey-api/client-fetch/bundle/types.mjs";
import { HeyApiClientFetchPlugin } from "./plugins/@hey-api/client-fetch/types.mjs";
import { Client as Client$4 } from "./plugins/@hey-api/client-next/bundle/types.mjs";
import { HeyApiClientNextPlugin } from "./plugins/@hey-api/client-next/types.mjs";
import { Client as Client$5 } from "./plugins/@hey-api/client-nuxt/bundle/types.mjs";
import { HeyApiClientNuxtPlugin } from "./plugins/@hey-api/client-nuxt/types.mjs";
import { Client as Client$6 } from "./plugins/@hey-api/client-ofetch/bundle/types.mjs";
import { HeyApiClientOfetchPlugin } from "./plugins/@hey-api/client-ofetch/types.mjs";
import { Client } from "./plugins/@hey-api/client-core/types.mjs";
import { HeyApiClientAngularPlugin } from "./plugins/@hey-api/client-angular/types.mjs";
import { Client as Client$7 } from "./plugins/@hey-api/client-ky/bundle/types.mjs";
import { HeyApiClientKyPlugin } from "./plugins/@hey-api/client-ky/types.mjs";
import { HeyApiExamplesPlugin } from "./plugins/@hey-api/examples/types.mjs";
import { HeyApiSchemasPlugin } from "./plugins/@hey-api/schemas/types.mjs";
import { HeyApiSdkPlugin } from "./plugins/@hey-api/sdk/types.mjs";
import { ExpressionTransformer, HeyApiTransformersPlugin, TypeTransformer } from "./plugins/@hey-api/transformers/types.mjs";
import { HeyApiTypeScriptResolvers } from "./plugins/@hey-api/typescript/resolvers.mjs";
import { HeyApiTypeScriptPlugin } from "./plugins/@hey-api/typescript/types.mjs";
import { PiniaColadaPlugin } from "./plugins/@pinia/colada/types.mjs";
import { TanStackAngularQueryPlugin } from "./plugins/@tanstack/angular-query-experimental/types.mjs";
import { TanStackPreactQueryPlugin } from "./plugins/@tanstack/preact-query/types.mjs";
import { TanStackReactQueryPlugin } from "./plugins/@tanstack/react-query/types.mjs";
import { TanStackSolidQueryPlugin } from "./plugins/@tanstack/solid-query/types.mjs";
import { TanStackSvelteQueryPlugin } from "./plugins/@tanstack/svelte-query/types.mjs";
import { TanStackVueQueryPlugin } from "./plugins/@tanstack/vue-query/types.mjs";
import { ArktypePlugin } from "./plugins/arktype/types.mjs";
import { FastifyPlugin } from "./plugins/fastify/types.mjs";
import { MswPlugin } from "./plugins/msw/types.mjs";
import { NestJsPlugin } from "./plugins/nestjs/types.mjs";
import { OrpcPlugin } from "./plugins/orpc/types.mjs";
import { SwrPlugin } from "./plugins/swr/types.mjs";
import { ValibotResolvers } from "./plugins/valibot/resolvers.mjs";
import { ValibotPlugin } from "./plugins/valibot/types.mjs";
import { ZodResolvers } from "./plugins/zod/resolvers.mjs";
import { ZodPlugin } from "./plugins/zod/types.mjs";
import { createClient } from "./generate.mjs";
import { plugins_d_exports } from "./plugins.mjs";
import { clientDefaultConfig, clientDefaultMeta } from "./plugins/@hey-api/client-core/config.mjs";
import { clientPluginHandler } from "./plugins/@hey-api/client-core/plugin.mjs";
import { defaultPlugins } from "./plugins/config.mjs";
import { AngularCommonPlugin } from "./plugins/@angular/common/types.mjs";
import { defineConfig } from "./config.mjs";
import { Logger } from "@hey-api/codegen-core";
import { AnyPluginName, Coercer, CoercerMap, ConfigTable, DefinePlugin, IR, OpenApi, OpenApiMetaObject, OpenApiOperationObject, OpenApiParameterObject, OpenApiRequestBodyObject, OpenApiResponseObject, OpenApiSchemaObject, OperationPath, OperationStrategy, Plugin, PluginContext, PluginInstance, TableDirectives, applyNaming, coerce, defaultPaginationKeywords, defineConfig as defineConfigTable, definePluginConfig, toCase, utils } from "@hey-api/shared";

//#region src/index.d.ts
declare namespace Plugins {
  namespace AngularCommon {
    type Types = AngularCommonPlugin;
  }
  namespace Arktype {
    type Types = ArktypePlugin;
  }
  namespace FakerJsFaker {
    type Resolvers = Required<FakerJsFakerResolvers>['$resolvers'];
    type Types = FakerJsFakerPlugin;
  }
  namespace Fastify {
    type Types = FastifyPlugin;
  }
  namespace HeyApiClientAngular {
    type Client = Client$1;
    type Types = HeyApiClientAngularPlugin;
  }
  namespace HeyApiClientAxios {
    type Client = Client$2;
    type Types = HeyApiClientAxiosPlugin;
  }
  namespace HeyApiClientFetch {
    type Client = Client$3;
    type Types = HeyApiClientFetchPlugin;
  }
  namespace HeyApiClientKy {
    type Client = Client$7;
    type Types = HeyApiClientKyPlugin;
  }
  namespace HeyApiClientNext {
    type Client = Client$4;
    type Types = HeyApiClientNextPlugin;
  }
  namespace HeyApiClientNuxt {
    type Client = Client$5;
    type Types = HeyApiClientNuxtPlugin;
  }
  namespace HeyApiClientOfetch {
    type Client = Client$6;
    type Types = HeyApiClientOfetchPlugin;
  }
  namespace HeyApiExamples {
    type Types = HeyApiExamplesPlugin;
  }
  namespace HeyApiSchemas {
    type Types = HeyApiSchemasPlugin;
  }
  namespace HeyApiSdk {
    type Types = HeyApiSdkPlugin;
  }
  namespace HeyApiTransformers {
    type Types = HeyApiTransformersPlugin;
  }
  namespace HeyApiTypeScript {
    type Resolvers = Required<HeyApiTypeScriptResolvers>['$resolvers'];
    type Types = HeyApiTypeScriptPlugin;
  }
  namespace Msw {
    type Types = MswPlugin;
  }
  namespace NestJs {
    type Types = NestJsPlugin;
  }
  namespace Orpc {
    type Types = OrpcPlugin;
  }
  namespace PiniaColada {
    type Types = PiniaColadaPlugin;
  }
  namespace Swr {
    type Types = SwrPlugin;
  }
  namespace TanStackAngularQuery {
    type Types = TanStackAngularQueryPlugin;
  }
  namespace TanStackPreactQuery {
    type Types = TanStackPreactQueryPlugin;
  }
  namespace TanStackReactQuery {
    type Types = TanStackReactQueryPlugin;
  }
  namespace TanStackSolidQuery {
    type Types = TanStackSolidQueryPlugin;
  }
  namespace TanStackSvelteQuery {
    type Types = TanStackSvelteQueryPlugin;
  }
  namespace TanStackVueQuery {
    type Types = TanStackVueQueryPlugin;
  }
  namespace Valibot {
    type Resolvers = Required<ValibotResolvers>['$resolvers'];
    type Types = ValibotPlugin;
  }
  namespace Zod {
    type Resolvers = Required<ZodResolvers>['$resolvers'];
    type Types = ZodPlugin;
  }
}
/** @deprecated Use `Plugins.HeyApiClientAngular.Client` instead. */
type AngularClient = Client$1;
/** @deprecated Use `Plugins.HeyApiClientAxios.Client` instead. */
type AxiosClient = Client$2;
/** @deprecated Use `Plugins.HeyApiClientFetch.Client` instead. */
type FetchClient = Client$3;
/** @deprecated Use `Plugins.HeyApiClientKy.Client` instead. */
type KyClient = Client$7;
/** @deprecated Use `Plugins.HeyApiClientNext.Client` instead. */
type NextClient = Client$4;
/** @deprecated Use `Plugins.HeyApiClientNuxt.Client` instead. */
type NuxtClient = Client$5;
/** @deprecated Use `Plugins.HeyApiClientOfetch.Client` instead. */
type OfetchClient = Client$6;
//#endregion
export { $, AngularClient, type AnyPluginName, AxiosClient, type CallArgs, type Client, type Coercer, type CoercerMap, type ConfigTable, type DefinePlugin, DollarTsDsl, type ExampleOptions, type ExpressionTransformer, FetchClient, type IR, KyClient, Logger, type MaybeTsDsl, NextClient, NuxtClient, OfetchClient, type OpenApi, type OpenApiMetaObject, type OpenApiOperationObject, type OpenApiParameterObject, type OpenApiRequestBodyObject, type OpenApiResponseObject, type OpenApiSchemaObject, OperationPath, OperationStrategy, type Plugin, type PluginContext, type PluginInstance, Plugins, type TableDirectives, TsDsl, TsDslContext, TypeScriptRenderer, type TypeTransformer, type TypeTsDsl, type UserConfig, applyNaming, clientDefaultConfig, clientDefaultMeta, clientPluginHandler, coerce, createClient, ctx, defaultPaginationKeywords, defaultPlugins, defineConfig, defineConfigTable, definePluginConfig, keywords, plugins_d_exports as plugins, regexp, reserved, toCase, utils };