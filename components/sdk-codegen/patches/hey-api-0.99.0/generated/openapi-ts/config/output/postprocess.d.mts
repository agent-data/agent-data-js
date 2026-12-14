//#region src/config/output/postprocess.d.ts
/**
 * @deprecated Use `PostProcessorPreset` instead.
 */
type Formatters = 'biome' | 'prettier';
/**
 * @deprecated Use `PostProcessorPreset` instead.
 */
type Linters = 'biome' | 'eslint' | 'oxlint';
declare const postProcessors: {
  readonly 'biome:check': {
    readonly args: readonly ["check", "--write", "{{path}}"];
    readonly command: "biome";
    readonly name: "Biome (Check)";
  };
  readonly 'biome:format': {
    readonly args: readonly ["format", "--write", "{{path}}"];
    readonly command: "biome";
    readonly name: "Biome (Format)";
  };
  readonly 'biome:lint': {
    readonly args: readonly ["lint", "--write", "{{path}}"];
    readonly command: "biome";
    readonly name: "Biome (Lint)";
  };
  readonly eslint: {
    readonly args: readonly ["{{path}}", "--fix"];
    readonly command: "eslint";
    readonly name: "ESLint";
  };
  readonly oxfmt: {
    readonly args: readonly ["{{path}}"];
    readonly command: "oxfmt";
    readonly name: "Oxfmt";
  };
  readonly oxlint: {
    readonly args: readonly ["--fix", "{{path}}"];
    readonly command: "oxlint";
    readonly name: "Oxlint";
  };
  readonly prettier: {
    readonly args: readonly ["--ignore-unknown", "{{path}}", "--write", "--ignore-path", "./.prettierignore"];
    readonly command: "prettier";
    readonly name: "Prettier";
  };
};
type PostProcessorPreset = keyof typeof postProcessors;
//#endregion
export { Formatters, Linters, PostProcessorPreset };