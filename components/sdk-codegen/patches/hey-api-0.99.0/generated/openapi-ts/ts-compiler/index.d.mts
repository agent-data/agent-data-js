import { TsNodeKind } from "./nodes/kinds.mjs";
import { TsIdentifier, createIdentifier } from "./nodes/expressions/identifier.mjs";
import { TsExpression } from "./nodes/expression.mjs";
import { TsAssignment, createAssignment } from "./nodes/statements/assignment.mjs";
import { TsType } from "./nodes/type.mjs";
import { TsVariableStatement, createVariableStatement } from "./nodes/statements/var.mjs";
import { TsStatement } from "./nodes/statement.mjs";
import { TsSourceFile, createSourceFile } from "./nodes/structure/sourceFile.mjs";
import { TsNode, TsNodeBase } from "./nodes/base.mjs";
import { TsLiteral, TsLiteralValue, createLiteral } from "./nodes/expressions/literal.mjs";
import { TsPrinterOptions, createPrinter, printAst } from "./printer.mjs";

//#region src/ts-compiler/index.d.ts
declare namespace ts {
  type Node = TsNode;
  type NodeBase = TsNodeBase;
  type NodeKind = TsNodeKind;
  type Expression = TsExpression;
  type Statement = TsStatement;
  type Type = TsType;
  type SourceFile = TsSourceFile;
  type Assignment = TsAssignment;
  type VariableStatement = TsVariableStatement;
  type Identifier = TsIdentifier;
  type Literal = TsLiteral;
  type PrinterOptions = TsPrinterOptions;
  type LiteralValue = TsLiteralValue;
}
declare const ts: {
  readonly TsNodeKind: typeof TsNodeKind;
  readonly createPrinter: typeof createPrinter;
  readonly factory: {
    createAssignment: typeof createAssignment;
    createIdentifier: typeof createIdentifier;
    createLiteral: typeof createLiteral;
    createSourceFile: typeof createSourceFile;
    createVariableStatement: typeof createVariableStatement;
  };
  readonly printAst: typeof printAst;
};
//#endregion
export { ts };