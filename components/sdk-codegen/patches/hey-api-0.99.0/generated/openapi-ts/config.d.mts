import { UserConfig } from "./config/types.mjs";
import { TsDsl } from "./ts-dsl/base.mjs";
import { FakerJsFakerPlugin } from "./plugins/@faker-js/faker/types.mjs";
import { HeyApiClientAxiosPlugin } from "./plugins/@hey-api/client-axios/types.mjs";
import { HeyApiClientFetchPlugin } from "./plugins/@hey-api/client-fetch/types.mjs";
import { HeyApiClientNextPlugin } from "./plugins/@hey-api/client-next/types.mjs";
import { HeyApiClientNuxtPlugin } from "./plugins/@hey-api/client-nuxt/types.mjs";
import { HeyApiClientOfetchPlugin } from "./plugins/@hey-api/client-ofetch/types.mjs";
import { HeyApiClientAngularPlugin } from "./plugins/@hey-api/client-angular/types.mjs";
import { HeyApiClientKyPlugin } from "./plugins/@hey-api/client-ky/types.mjs";
import { HeyApiExamplesPlugin } from "./plugins/@hey-api/examples/types.mjs";
import { HeyApiSchemasPlugin } from "./plugins/@hey-api/schemas/types.mjs";
import { HeyApiSdkPlugin } from "./plugins/@hey-api/sdk/types.mjs";
import { HeyApiTransformersPlugin } from "./plugins/@hey-api/transformers/types.mjs";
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
import { ValibotPlugin } from "./plugins/valibot/types.mjs";
import { ZodPlugin } from "./plugins/zod/types.mjs";
import { AngularCommonPlugin } from "./plugins/@angular/common/types.mjs";
import { AnyString, LazyOrAsync } from "@hey-api/types";

//#region src/config.d.ts
declare module '@hey-api/codegen-core' {
  interface ProjectMeta {
    /**
     * If specified, this will be the file extension used when importing
     * other modules. By default, we don't add a file extension and let the
     * runtime resolve it.
     *
     * @default null
     */
    importFileExtension?: AnyString | null;
  }
  interface SymbolMeta {
    artifact?: 'angular' | 'arktype' | 'fastify' | 'json-schema' | 'msw' | 'sdk' | 'typescript' | 'valibot' | 'zod' | AnyString;
    category?: 'client' | 'external' | 'hook' | 'schema' | 'sdk' | 'transform' | 'type' | 'utility' | AnyString;
    /** Path to the resource this symbol represents. */
    path?: ReadonlyArray<string | number>;
    /** Name of the plugin that registered this symbol. */
    plugin?: string;
    resource?: 'client' | 'definition' | 'operation' | 'webhook' | AnyString;
    resourceId?: string;
    role?: 'data' | 'error' | 'errors' | 'options' | 'response' | 'responses' | AnyString;
    /** Tags associated with this symbol. */
    tags?: ReadonlyArray<string>;
    variant?: 'container' | AnyString;
  }
}
declare module '@hey-api/shared' {
  interface PluginConfigMap {
    '@angular/common': AngularCommonPlugin['Types'];
    '@faker-js/faker': FakerJsFakerPlugin['Types'];
    '@hey-api/client-angular': HeyApiClientAngularPlugin['Types'];
    '@hey-api/client-axios': HeyApiClientAxiosPlugin['Types'];
    '@hey-api/client-fetch': HeyApiClientFetchPlugin['Types'];
    '@hey-api/client-ky': HeyApiClientKyPlugin['Types'];
    '@hey-api/client-next': HeyApiClientNextPlugin['Types'];
    '@hey-api/client-nuxt': HeyApiClientNuxtPlugin['Types'];
    '@hey-api/client-ofetch': HeyApiClientOfetchPlugin['Types'];
    '@hey-api/examples': HeyApiExamplesPlugin['Types'];
    '@hey-api/schemas': HeyApiSchemasPlugin['Types'];
    '@hey-api/sdk': HeyApiSdkPlugin['Types'];
    '@hey-api/transformers': HeyApiTransformersPlugin['Types'];
    '@hey-api/typescript': HeyApiTypeScriptPlugin['Types'];
    '@pinia/colada': PiniaColadaPlugin['Types'];
    '@tanstack/angular-query-experimental': TanStackAngularQueryPlugin['Types'];
    '@tanstack/preact-query': TanStackPreactQueryPlugin['Types'];
    '@tanstack/react-query': TanStackReactQueryPlugin['Types'];
    '@tanstack/solid-query': TanStackSolidQueryPlugin['Types'];
    '@tanstack/svelte-query': TanStackSvelteQueryPlugin['Types'];
    '@tanstack/vue-query': TanStackVueQueryPlugin['Types'];
    arktype: ArktypePlugin['Types'];
    fastify: FastifyPlugin['Types'];
    msw: MswPlugin['Types'];
    nestjs: NestJsPlugin['Types'];
    orpc: OrpcPlugin['Types'];
    swr: SwrPlugin['Types'];
    valibot: ValibotPlugin['Types'];
    zod: ZodPlugin['Types'];
  }
  interface PluginInstanceTypes {
    Node: TsDsl;
  }
}
/**
 * Type helper for configuration object, returns {@link MaybeArray<UserConfig>} object(s)
 */
declare function defineConfig(config: LazyOrAsync<ReadonlyArray<UserConfig>>): Promise<ReadonlyArray<UserConfig>>;
declare function defineConfig(config: LazyOrAsync<UserConfig>): Promise<UserConfig>;
//#endregion
export { type UserConfig, defineConfig };