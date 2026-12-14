import { MethodCtor } from "../decl/method.mjs";
import { AsCtor } from "../expr/as.mjs";
import { AttrCtor } from "../expr/attr.mjs";
import { AwaitCtor } from "../expr/await.mjs";
import { NewCtor } from "../expr/new.mjs";
import { SpreadCtor } from "../expr/spread.mjs";
import { TypeOfExprCtor } from "../expr/typeof.mjs";
import { ReturnCtor } from "../stmt/return.mjs";
import { TypeExprCtor } from "../type/expr.mjs";
import { TypeIdxCtor } from "../type/idx.mjs";
import { TypeOperatorCtor } from "../type/operator.mjs";
import { TypeQueryCtor } from "../type/query.mjs";
import { TypeTupleMemberCtor } from "../type/tuple-member.mjs";
import { CallCtor } from "../expr/call.mjs";

//#region src/ts-dsl/utils/factories.d.ts
type Ctor = (...args: Array<any>) => any;
type Factory<T extends Ctor> = {
  (...args: Parameters<T>): ReturnType<T>; /** Sets the implementation of this factory. */
  set(fn: T): void;
};
declare const f: {
  /** Factory for creating `as` type assertion expressions (e.g., `value as Type`). */as: Factory<AsCtor>; /** Factory for creating property access expressions (e.g., `obj.foo`). */
  attr: Factory<AttrCtor>; /** Factory for creating await expressions (e.g., `await promise`). */
  await: Factory<AwaitCtor>; /** Factory for creating function or method call expressions (e.g., `fn(arg)`). */
  call: Factory<CallCtor>; /** Factory for creating method declarations (e.g., `{ foo() { ... } }`). */
  method: Factory<MethodCtor>; /** Factory for creating new expressions (e.g., `new ClassName()`). */
  new: Factory<NewCtor>; /** Factory for creating return statements. */
  return: Factory<ReturnCtor>; /** Factory for creating spread expressions (e.g., `...expr`). */
  spread: Factory<SpreadCtor>; /** Factories for creating type nodes. */
  type: {
    /** Factory for creating basic type references or type expressions (e.g., Foo or Foo<T>). */expr: Factory<TypeExprCtor>; /** Factory for creating indexed-access types (e.g., `Foo<T>[K]`). */
    idx: Factory<TypeIdxCtor>; /** Factory for creating type operator nodes (e.g., `readonly T`, `keyof T`, `unique T`). */
    operator: Factory<TypeOperatorCtor>; /** Factory for creating type query nodes (e.g., `typeof Foo`). */
    query: Factory<TypeQueryCtor>; /** Factory for creating named tuple elements (e.g., `[resolver?: R]`). */
    tupleMember: Factory<TypeTupleMemberCtor>;
  }; /** Factory for creating `typeof` expressions (e.g., `typeof value`). */
  typeofExpr: Factory<TypeOfExprCtor>;
};
//#endregion
export { f };