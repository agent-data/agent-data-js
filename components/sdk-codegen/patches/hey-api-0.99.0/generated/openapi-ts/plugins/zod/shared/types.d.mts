import { Chain } from "./chain.mjs";
import { ZodPlugin } from "../types.mjs";
import { FeatureToggle, IR, NamingOptions } from "@hey-api/shared";
import ts from "typescript";

//#region src/plugins/zod/shared/types.d.ts
type ValidatorArgs = {
  operation: IR.OperationObject; /** The plugin instance. */
  plugin: ZodPlugin['Instance'];
};
type TypeOptions = {
  types: {
    infer: NamingOptions & FeatureToggle;
    input: NamingOptions & FeatureToggle;
    output: NamingOptions & FeatureToggle;
  };
};
/**
 * Metadata that flows through schema walking.
 */
interface ZodMeta {
  /** Default value from schema. */
  default?: unknown;
  /** Original format (for BigInt coercion). */
  format?: string;
  /** Whether this or any child contains a lazy reference. */
  hasLazy: boolean;
  /** Whether this schema generates a ZodIntersection (e.g. via allOf). */
  isIntersection: boolean;
  /** Whether this schema itself is emitted as lazy. */
  isLazy: boolean;
  /** Whether this schema resolves to an object shape. */
  isObject?: boolean;
  /** Does this schema explicitly allow null? */
  nullable: boolean;
  /** Is this schema read-only? */
  readonly: boolean;
}
/**
 * Result from walking a schema node.
 */
interface ZodResult {
  chain: Chain;
  meta: ZodMeta;
}
/**
 * Finalized result after applyModifiers.
 */
interface ZodFinal extends Pick<ZodResult, 'chain'> {
  /** Type annotation for schemas requiring explicit typing (e.g., lazy). */
  typeName?: string | ts.Identifier;
}
//#endregion
export { TypeOptions, ValidatorArgs, ZodFinal, ZodResult };