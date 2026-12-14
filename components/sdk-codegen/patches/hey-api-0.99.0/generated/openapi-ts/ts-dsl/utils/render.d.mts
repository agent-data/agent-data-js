import { TsDsl } from "../base.mjs";
import { ModuleExport, ModuleImport } from "./render-utils.mjs";
import { RenderContext, Renderer } from "@hey-api/codegen-core";
import { BaseOutput } from "@hey-api/shared";
import { MaybeArray, MaybeFunc } from "@hey-api/types";
import ts from "typescript";

//#region src/ts-dsl/utils/render.d.ts
type Exports = ReadonlyArray<ReadonlyArray<ModuleExport>>;
type ExportsOptions = {
  preferExportAll?: boolean;
};
type Header = MaybeArray<string> | null | undefined;
type HeaderArg = MaybeFunc<(ctx: RenderContext<TsDsl>) => Header>;
type Imports = ReadonlyArray<ReadonlyArray<ModuleImport>>;
declare class TypeScriptRenderer implements Renderer {
  /**
   * Function to generate a file header.
   *
   * @private
   */
  private _header?;
  /**
   * Options for module specifier resolution.
   *
   * @private
   */
  private _module?;
  /**
   * Whether `export * from 'module'` should be used when possible instead of named exports.
   *
   * @private
   */
  private _preferExportAll;
  constructor(args?: Pick<Partial<BaseOutput>, 'module'> & {
    header?: HeaderArg;
    preferExportAll?: boolean;
  });
  render(ctx: RenderContext<TsDsl>): string;
  supports(ctx: RenderContext): boolean;
  static astToString(args: {
    exports?: Exports;
    exportsOptions?: ExportsOptions;
    header?: Header;
    imports?: Imports;
    nodes?: ReadonlyArray<TsDsl>;
    /**
     * Whether to include a trailing newline at the end of the file.
     *
     * @default true
     */
    trailingNewline?: boolean;
  }): string;
  static toExportAst(group: ModuleExport, options?: ExportsOptions): ts.ExportDeclaration;
  static toImportAst(group: ModuleImport): ts.ImportDeclaration;
  private getExports;
  private getImports;
}
//#endregion
export { TypeScriptRenderer };