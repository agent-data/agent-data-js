import path from "node:path";
import { statSync } from "node:fs";

export function archive(name) {
  const value = process.env[name];
  if (!value || !statSync(value, { throwIfNoEntry: false })?.isFile())
    throw new Error(`Set ${name} to a package archive. See RELEASING.md for npm test.`);
  return path.resolve(value);
}
