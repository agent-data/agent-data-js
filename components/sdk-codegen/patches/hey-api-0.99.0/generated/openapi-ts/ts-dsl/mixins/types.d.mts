import { TsDsl } from "../base.mjs";
import ts from "typescript";

//#region src/ts-dsl/mixins/types.d.ts
type BaseCtor<T extends ts.Node> = abstract new (...args: Array<any>) => TsDsl<T>;
type DropFirst<T extends Array<any>> = T extends [any, ...infer Rest] ? Rest : never;
type MixinCtor<T extends BaseCtor<any>, K> = abstract new (...args: Array<any>) => InstanceType<T> & K;
//#endregion
export { DropFirst, MixinCtor };