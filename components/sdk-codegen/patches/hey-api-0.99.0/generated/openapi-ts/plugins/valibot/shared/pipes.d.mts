import { $ } from "../../../ts-dsl/index.mjs";
import { ValibotPlugin } from "../types.mjs";

//#region src/plugins/valibot/shared/pipes.d.ts
type Pipe = ReturnType<typeof $.call | typeof $.expr>;
type Pipes = Array<Pipe>;
type PipeResult = Pipes | Pipe | undefined;
interface PipesUtils {
  /**
   * Pushes a pipe result onto a pipes array.
   *
   * Handles single pipes, arrays of pipes, and undefined.
   */
  push: (target: Pipes, result: PipeResult) => Pipes;
  /**
   * Converts a pipes array to a single node expression.
   */
  toNode: (pipes: Pipes | Pipe, plugin: ValibotPlugin['Instance']) => Pipe;
}
//#endregion
export { Pipe, PipeResult, Pipes, PipesUtils };