//#region src/plugins/shared/utils/formats.d.ts
type Range = number | string;
interface IntegerLimit {
  maxError: string;
  maxValue: Range;
  minError: string;
  minValue: Range;
}
type GetIntegerLimit = (format: string | undefined) => IntegerLimit | undefined;
//#endregion
export { GetIntegerLimit };