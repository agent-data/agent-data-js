import { DocFn, DocLines } from "../layout/doc.mjs";
import { Node } from "@hey-api/codegen-core";
import ts from "typescript";

//#region src/ts-dsl/mixins/doc.d.ts
interface DocMethods extends Node {
  $docs<T extends ts.Node>(node: T): T;
  doc(lines?: DocLines, fn?: DocFn): this;
}
//#endregion
export { DocMethods };