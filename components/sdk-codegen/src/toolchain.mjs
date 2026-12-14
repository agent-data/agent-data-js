import { createHash } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { diagnosticLog } from "./privacy.mjs";
import { copyFile, mkdir, realpath } from "node:fs/promises";
import path from "node:path";
import { exists, hashFile } from "./files.mjs";

const toolchain = [
  "package.json",
  "package-lock.json",
  "npm-shrinkwrap.json",
  "pnpm-lock.yaml",
  "yarn.lock",
  ".yarnrc.yml",
];

function credentialFile(name) {
  return /^(?:\.yarnrc\.yml|\.npmrc|\.env(?:\..*)?)$/i.test(path.basename(name));
}

// Resolve aliases before copying. A declared input may be a second name for
// the source settings or a lock already filtered for this acquisition.
// https://nodejs.org/api/fs.html#fspromisesrealpathpath-options
export async function retainInput(project, dir, original, file, records) {
  const absolute = path.resolve(project, original);
  const target = await realpath(absolute);
  if (credentialFile(absolute) || credentialFile(target))
    return { original, sha256: await hashFile(target), retention: "digest-only" };
  const destination = path.join(dir, file);
  await mkdir(path.dirname(destination), { recursive: true });
  const saved = records.get(target);
  if (saved) {
    await copyFile(path.join(dir, saved.file), destination);
    return { ...saved, original, file };
  }
  if ([absolute, target].some((name) => toolchain.includes(path.basename(name).toLowerCase()))) {
    // Lockfiles may contain credential-bearing registry or git URLs.
    // https://docs.npmjs.com/cli/v10/configuring-npm/package-lock-json/#packages
    const digest = createHash("sha256");
    await pipeline(
      createReadStream(target),
      async function* (source) {
        for await (const chunk of source) {
          digest.update(chunk);
          yield chunk;
        }
      },
      diagnosticLog,
      createWriteStream(destination),
    );
    const sha256 = digest.digest("hex");
    const retainedSha256 = await hashFile(destination);
    const record = { original, file, sha256, ...(sha256 !== retainedSha256 ? { retainedSha256 } : {}) };
    records.set(target, record);
    return record;
  }
  await copyFile(target, destination);
  return { original, file, sha256: await hashFile(destination) };
}

// Acquisition and every generation identify their own project inputs. Neither
// replays Yarn settings. They can include credentials at several levels:
// https://yarnpkg.com/configuration/yarnrc#npmAuthToken
export async function retainToolchain(project, dir, records = new Map()) {
  const locks = [];
  for (const name of toolchain) {
    const original = path.join(project, name);
    if (!(await exists(original))) continue;
    const lock = await retainInput(project, dir, original, `toolchain/${name}`, records);
    if (!lock.file) lock.original = name;
    locks.push(lock);
  }
  return locks;
}
