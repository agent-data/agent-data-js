//#region src/plugins/types.d.ts
type PluginClientNames = '@hey-api/client-angular' | '@hey-api/client-axios' | '@hey-api/client-fetch' | '@hey-api/client-ky' | '@hey-api/client-next' | '@hey-api/client-nuxt' | '@hey-api/client-ofetch';
type PluginSourceNames = '@faker-js/faker' | '@hey-api/examples';
type PluginTransformerNames = '@hey-api/transformers' | 'valibot' | 'zod';
type PluginValidatorNames = 'arktype' | 'valibot' | 'zod';
//#endregion
export { PluginClientNames, PluginSourceNames, PluginTransformerNames, PluginValidatorNames };