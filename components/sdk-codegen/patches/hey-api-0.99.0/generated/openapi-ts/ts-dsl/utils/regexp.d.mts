//#region src/ts-dsl/utils/regexp.d.ts
declare const regexp: {
  /**
   * Matches characters from the start as long as they're not allowed.
   */
  illegalStartCharacters: RegExp;
  /**
   * Matches string if it contains only digits and optionally decimal point or
   * leading minus sign.
   */
  number: RegExp;
  /**
   * Javascript identifier regexp pattern retrieved from
   * {@link} https://developer.mozilla.org/docs/Web/JavaScript/Reference/Lexical_grammar#identifiers
   */
  typeScriptIdentifier: RegExp;
};
//#endregion
export { regexp };