import type { Options } from './generated/sdk.gen.js';
import type { ResponseStyle } from './generated/client/index.js';

/** Preserve native request overrides while reflecting the caller's response style. */
export type RequestOptions<ThrowOnError extends boolean = true, Style extends ResponseStyle = 'fields'> =
  Omit<Options<never, ThrowOnError>, 'responseStyle'> & { responseStyle?: Style };

/** Native data mode returns undefined on a non-throwing failure. Field mode
 * returns its complete error envelope; iterators yield it once and finish. */
export function pageData<T>(result: unknown, options: RequestOptions<boolean, ResponseStyle> | undefined): T | undefined {
  return (options?.responseStyle ?? options?.client?.getConfig().responseStyle) === 'data'
    ? result as T | undefined
    : (result as { data?: T }).data;
}
