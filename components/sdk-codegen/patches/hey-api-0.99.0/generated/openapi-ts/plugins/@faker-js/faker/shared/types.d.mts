import { MaybeTsDsl } from "../../../../ts-dsl/base.mjs";
import ts from "typescript";

//#region src/plugins/@faker-js/faker/shared/types.d.ts
/**
 * Any DSL node or raw TS node that represents an expression.
 * Broad enough to accept ExprTsDsl, CallTsDsl, ObjectTsDsl, LiteralTsDsl, etc.
 */
type Expression = MaybeTsDsl<ts.Expression>;
interface NameRule {
  /**
   * Default args for the faker method. Schema constraints merge with these:
   * schema values override defaults.
   */
  defaultArgs?: string | Record<string, number | string | boolean>;
  /** Faker method path segments, e.g., ['person', 'firstName']. */
  fakerPath: Readonly<[fakeModule: string, fakeFunction: string]>;
}
/**
 * A map of properties and the desired faker methods.
 *
 * Add `suffixMatch` so the configured rule will be applied as long as
 * the property name ends with the provided key.
 *
 * Supports matching with property ancestor with the pattern
 * `<ancesor>.<property>`.
 *
 * @example
 *
 * ```ts
 * {
 *   // property matching 'country' exactly -> `faker.location.countryCode('alpha-3')`
 *   country: { fakerPath: ['location', 'countryCode'], defaultArgs: 'alpha-3' },
 *   // property ends with 'id' -> `faker.database.mongodbObjectId()`
 *   id: { fakerPath: ['database', 'mongodbObjectId'], suffixMatch: true },
 *   // property name wih role as ancestor -> `faker.person.jobTitle()`
 *   'role.name': { fakerPath: ['person', 'jobTitle'] }
 * }
 * ```
 */
type NameRulesOverrides = Record<string, NameRule & {
  suffixMatch?: true;
}>;
//#endregion
export { Expression, NameRulesOverrides };