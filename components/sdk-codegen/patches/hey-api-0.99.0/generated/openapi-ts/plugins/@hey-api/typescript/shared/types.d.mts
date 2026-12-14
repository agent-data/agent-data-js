import { MaybeTsDsl, TypeTsDsl } from "../../../../ts-dsl/base.mjs";
import { IR } from "@hey-api/shared";

//#region src/plugins/@hey-api/typescript/shared/types.d.ts
type Type = MaybeTsDsl<TypeTsDsl>;
/**
 * Metadata that flows through schema walking.
 */
interface TypeScriptMeta {
  /** Default value from schema. */
  default?: unknown;
  /** Is this schema read-only? */
  readonly: boolean;
}
interface TypeScriptEnumData {
  items: Array<{
    key: string;
    schema: IR.SchemaObject;
  }>;
  mode: 'javascript' | 'typescript' | 'typescript-const' | 'type';
}
/**
 * Result from walking a schema node.
 */
interface TypeScriptResult {
  enumData?: TypeScriptEnumData;
  meta: TypeScriptMeta;
  type: Type;
}
//#endregion
export { Type, TypeScriptResult };