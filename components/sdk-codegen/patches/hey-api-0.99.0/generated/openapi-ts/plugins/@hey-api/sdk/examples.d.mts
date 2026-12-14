import { CallArgs } from "../../../ts-dsl/expr/call.mjs";
import { ExampleOptions } from "../../../ts-dsl/utils/context.mjs";
import { DollarTsDsl } from "../../../ts-dsl/index.mjs";
import { FeatureToggle, IR } from "@hey-api/shared";
import { MaybeFunc } from "@hey-api/types";
import { LinguistLanguages } from "@hey-api/spec-types";

//#region src/plugins/@hey-api/sdk/examples.d.ts
type UserExamplesConfig = Omit<ExampleOptions, 'payload'> & {
  /**
   * Whether this feature is enabled.
   *
   * @default true
   */
  enabled?: boolean;
  /**
   * The programming language for the generated examples.
   *
   * This is used to display the language label in code blocks in
   * documentation UIs.
   *
   * @default 'JavaScript'
   */
  language?: LinguistLanguages;
  /**
   * Example request payload.
   */
  payload?: MaybeFunc<(operation: IR.OperationObject, ctx: DollarTsDsl) => CallArgs | CallArgs[number]>;
  /**
   * Transform the generated example string.
   *
   * @param example The generated example string.
   * @param operation The operation the example was generated for.
   * @returns The final example string.
   */
  transform?: (example: string, operation: IR.OperationObject) => string;
};
type ExamplesConfig = Omit<ExampleOptions, 'payload'> & FeatureToggle & {
  /**
   * The programming language for the generated examples.
   *
   * This is used to display the language label in code blocks in
   * documentation UIs.
   */
  language: LinguistLanguages;
  /**
   * Example request payload.
   */
  payload?: MaybeFunc<(operation: IR.OperationObject, ctx: DollarTsDsl) => CallArgs | CallArgs[number]>;
  /**
   * Transform the generated example string.
   *
   * @param example The generated example string.
   * @param operation The operation the example was generated for.
   * @returns The final example string.
   */
  transform?: (example: string, operation: IR.OperationObject) => string;
};
//#endregion
export { ExamplesConfig, UserExamplesConfig };