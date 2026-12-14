import { diagnosticLog, diagnosticText, recordedArguments } from "./privacy.mjs";
import { createHash } from "node:crypto";
import { pipeline } from "node:stream/promises";
import { createReadStream, createWriteStream } from "node:fs";
import {
  readFile,
  writeFile,
  mkdir,
  readdir,
  stat,
} from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";

// Only ./ and ../ denote relative imports. A directory like .src still needs
// the prefix. Quote the complete specifier so a path can contain apostrophes.
// https://nodejs.org/api/esm.html#terminology
// https://tc39.es/ecma262/#sec-quotejsonstring
export function relativeImportLiteral(relative) {
  return JSON.stringify(relative.startsWith("./") || relative.startsWith("../") ? relative : "./" + relative);
}

export const hash = (value) => createHash("sha256").update(value).digest("hex");
export async function hashFile(file) {
  const digest = createHash("sha256");
  for await (const chunk of createReadStream(file)) digest.update(chunk);
  return digest.digest("hex");
}
export const json = async (file) => JSON.parse(await readFile(file, "utf8"));
export async function save(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(value, null, 2) + "\n");
}
export async function exists(file) {
  try {
    await stat(file);
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}
export async function tree(dir) {
  const out = {};
  const entries = await readdir(dir, { withFileTypes: true });
  entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      for (const [key, value] of Object.entries(await tree(file)))
        out[`${entry.name}/${key}`] = value;
    } else out[entry.name] = await hashFile(file);
  }
  return out;
}
export async function verify(dir, files) {
  for (const [file, digest] of Object.entries(files)) {
    if ((await hashFile(path.join(dir, file))) !== digest)
      throw new Error(
        `Retained input changed: ${path.join(dir, file)}. Run check/preview again to inspect a new candidate.`,
      );
  }
}
export async function processToFiles(
  command,
  args,
  { cwd, prefix, env = process.env, structuredStdout = false },
) {
  await mkdir(path.dirname(prefix), { recursive: true });
  const recorded = { command: diagnosticText(command), args: recordedArguments(args) };
  const started = performance.now();
  let outcome;
  try {
    // Wait for both child completion and drained output streams.
    // https://nodejs.org/api/child_process.html#event-close
    const child = spawn(command, args, { cwd, env, stdio: ["ignore", "pipe", "pipe"], shell: false });
    const closed = new Promise((resolve, reject) => {
      child.once("error", reject);
      child.once("close", (code, signal) => resolve({ code, signal }));
    });
    [outcome] = await Promise.all([
      closed,
      structuredStdout
        ? pipeline(child.stdout, createWriteStream(prefix + ".stdout"))
        : pipeline(child.stdout, diagnosticLog, createWriteStream(prefix + ".stdout")),
      pipeline(child.stderr, diagnosticLog, createWriteStream(prefix + ".stderr")),
    ]);
  } catch (error) {
    await save(prefix + ".process.json", {
      ...recorded,
      error: { name: error.name, message: diagnosticText(error.message), code: error.code },
    });
    throw error;
  }
  const result = {
    ...recorded,
    cwd,
    ...outcome,
    elapsedMs: performance.now() - started,
    stdout: prefix + ".stdout",
    stderr: prefix + ".stderr",
  };
  await save(prefix + ".process.json", result);
  return result;
}
export function requireSuccess(result, description) {
  if (result.code !== 0)
    throw Object.assign(
      new Error(
        `${description} failed (exit ${result.code}, signal ${result.signal}). Complete output: ${result.stdout}, ${result.stderr}`,
      ),
      { process: result },
    );
  return result;
}
export function errorDetails(error) {
  return {
    name: error.name,
    message: diagnosticText(error.message),
    code: error.code,
    status: error.status,
    evidence: error.evidence,
    process: error.process,
    cause: error.cause ? errorDetails(error.cause) : undefined,
  };
}
