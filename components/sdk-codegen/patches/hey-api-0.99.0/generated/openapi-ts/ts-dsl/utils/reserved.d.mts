//#region src/ts-dsl/utils/reserved.d.ts
type List = ReadonlyArray<string>;
declare class ReservedList {
  private _array;
  private _set;
  constructor(values: List);
  get '~values'(): Set<string>;
  /**
   * Updates the reserved list with new values.
   *
   * @param values New reserved values or a function that receives the previous
   * reserved values and returns the new ones.
   */
  set(values: List | ((prev: List) => List)): void;
}
/**
 * Reserved names for identifiers. These names will not be used
 * for variables, functions, classes, or other identifiers in generated code.
 */
declare const reserved: {
  /**
   * Reserved names for runtime identifiers. These names will not be used
   * for variables, functions, classes, or other runtime identifiers in
   * generated code.
   */
  runtime: ReservedList;
  /**
   * Reserved names for type identifiers. These names will not be used
   * for type or interface identifiers in generated code.
   */
  type: ReservedList;
};
//#endregion
export { reserved };