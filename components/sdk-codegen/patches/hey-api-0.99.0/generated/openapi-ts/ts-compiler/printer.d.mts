import { TsNode } from "./nodes/base.mjs";

//#region src/ts-compiler/printer.d.ts
interface TsPrinterOptions {
  /**
   * Number of spaces per indentation level.
   *
   * @default 2
   */
  indentSize?: number;
  /**
   * Whether to add trailing semicolons to statements.
   *
   * @default true
   */
  semicolons?: boolean;
}
declare function createPrinter(options?: TsPrinterOptions): {
  printFile: (node: TsNode) => string;
};
declare function printAst(node: TsNode): string;
//#endregion
export { TsPrinterOptions, createPrinter, printAst };