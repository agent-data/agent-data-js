import { ExportModule, File, ImportModule } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/utils/render-utils.d.ts
type ModuleExport = Omit<ExportModule, 'from'> & {
  /** Module specifier for re-exports, e.g., `./foo`. */modulePath: string;
};
type ModuleImport = Omit<ImportModule, 'from'> & {
  /** Module specifier for imports, e.g., `./foo`. */modulePath: string;
};
//#endregion
export { ModuleExport, ModuleImport };