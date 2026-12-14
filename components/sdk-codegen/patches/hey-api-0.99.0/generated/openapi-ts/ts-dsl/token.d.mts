import { TsDsl } from "./base.mjs";
import ts from "typescript";

//#region src/ts-dsl/token.d.ts
declare class TokenTsDsl<K extends ts.SyntaxKind = never> extends TsDsl<ts.Token<K>> {
  readonly '~dsl' = "TokenTsDsl";
  protected _kind?: K;
  /** Sets the token kind */
  kind(kind: K): this;
  /** Creates `-` */
  minus(): TokenTsDsl<ts.SyntaxKind.MinusToken>;
  /** Creates `?` (optional) */
  optional(): TokenTsDsl<ts.SyntaxKind.QuestionToken>;
  /** Creates `+` */
  plus(): TokenTsDsl<ts.SyntaxKind.PlusToken>;
  /** Creates `?.` (optional chaining token) */
  questionDot(): TokenTsDsl<ts.SyntaxKind.QuestionDotToken>;
  /** Creates `readonly` */
  readonly(): TokenTsDsl<ts.SyntaxKind.ReadonlyKeyword>;
  /** Creates `...` (spread / rest) */
  spread(): TokenTsDsl<ts.SyntaxKind.DotDotDotToken>;
  toAst(): ts.Token<K>;
  $validate(): asserts this is this & {
    _kind: K;
  };
  private missingRequiredCalls;
  /** Returns true when all required builder calls are present. */
  get isValid(): boolean;
}
//#endregion
export { TokenTsDsl };