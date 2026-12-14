// The source-generation tool supplies both paths. Describe the settings used
// by agent-data clients here so checking a project does not load unrelated
// framework types through the generator's root entry (hey-api/hey-api#4493).
// https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html#packaging-dependent-declarations
type Output = string | { path?: string; importFileExtension?: string | null };

type SourcePlugin =
  | "@hey-api/typescript"
  | "@hey-api/client-fetch"
  | { name: "@hey-api/client-fetch"; throwOnError?: boolean }
  | {
      name: "@hey-api/sdk";
      paramsStructure?: "flat" | "grouped";
      operations?: {
        strategy?: "single";
        containerName?: string | ((name: string) => string);
      };
    };

/** Generation settings for an agent-data source client. */
export interface SourceSettings {
  input?: string;
  output?: Output | readonly Output[];
  plugins?: readonly SourcePlugin[];
}

// Match the 0.99.0 helper. Keep the object overload last because generated
// settings use Parameters<typeof defineConfig>[0] in their JSDoc.
// https://github.com/hey-api/hey-api/blob/c9dc0b94b0bfd53b8614e31f450607e1db4d3c05/packages/openapi-ts/src/index.ts#L155-L162
// https://www.typescriptlang.org/docs/handbook/utility-types.html#parameterstype
type SettingsInput<T> = T | (() => T | Promise<T>);
export declare function defineConfig(
  config: SettingsInput<readonly SourceSettings[]>,
): Promise<readonly SourceSettings[]>;
export declare function defineConfig(
  config: SettingsInput<SourceSettings>,
): Promise<SourceSettings>;
