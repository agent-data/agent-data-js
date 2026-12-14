import { Pipes } from "./pipes.mjs";
import { ValibotPlugin } from "../types.mjs";
import { IR } from "@hey-api/shared";
import ts from "typescript";

//#region src/plugins/valibot/shared/types.d.ts
type ValidatorArgs = {
  operation: IR.OperationObject; /** The plugin instance. */
  plugin: ValibotPlugin['Instance'];
};
/**
 * Metadata that flows through schema walking.
 */
interface ValibotMeta {
  /** Default value from schema. */
  default?: unknown;
  /** Original format (for BigInt coercion). */
  format?: string;
  /** Whether this or any child contains a lazy reference. */
  hasLazy: boolean;
  /** Does this schema explicitly allow null? */
  nullable: boolean;
  /** Is this schema read-only? */
  readonly: boolean;
}
/**
 * Result from walking a schema node.
 */
interface ValibotResult {
  meta: ValibotMeta;
  pipes: Pipes;
}
/**
 * Finalized result after applyModifiers.
 */
interface ValibotFinal extends Pick<ValibotResult, 'pipes'> {
  /** Type annotation for schemas requiring explicit typing (e.g., lazy). */
  typeName?: string | ts.Identifier;
}
//#endregion
export { ValibotFinal, ValibotResult, ValidatorArgs };