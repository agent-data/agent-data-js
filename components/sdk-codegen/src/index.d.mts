import type { UserConfig as NativeUserConfig } from "@hey-api/openapi-ts/config";

// The coordinator supplies retained input and output paths. Keep every other
// native field, including plugin callback context and output string/array forms.
// Contract and declaration provenance: ../CONFIGURATION-TYPES.md.
type OptionalOutputPath<T> = T extends ReadonlyArray<infer Output>
  ? ReadonlyArray<OptionalOutputPath<Output>>
  : T extends { path: unknown }
    ? Omit<T, "path"> & Partial<Pick<T, "path">>
    : T;
type UserConfig = Omit<NativeUserConfig, "input" | "output"> &
  Partial<Pick<NativeUserConfig, "input">> & {
    output?: OptionalOutputPath<NativeUserConfig["output"]>;
  };

// These forms match Hey 0.99.0 LazyOrAsync: asynchronous callbacks are supported;
// a promise passed directly is not part of the native declared input contract.
type LazyOrAsync<T> = T | (() => T | Promise<T>);
export declare function defineConfig(
  config: LazyOrAsync<ReadonlyArray<UserConfig>>,
): Promise<ReadonlyArray<UserConfig>>;
export declare function defineConfig(
  config: LazyOrAsync<UserConfig>,
): Promise<UserConfig>;
