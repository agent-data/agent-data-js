import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

// A focused producer rebuild, separate from ordinary source preparation and all
// consumer installs. It fetches only the pinned source subset and uses native
// tsdown declaration emission; see ../CONFIGURATION-TYPES.md.
const root = fileURLToPath(new URL("..", import.meta.url));
const repair = path.join(root, "patches/hey-api-0.99.0");
const args = process.argv.slice(2);
if (args.length !== 2 || args[0] !== "--workspace") throw new Error("Usage: npm run rebuild:types -- --workspace NEW_DIRECTORY");
const workspace = path.resolve(args[1]);
const npm = process.env.npm_execpath;
if (!npm) throw new Error("Run through npm 10.9.9 so the rebuild has an explicit preparation CLI.");
function run(command, parameters, cwd) {
  const result = spawnSync(command, parameters, { cwd, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} ${parameters.join(" ")} failed with exit ${result.status}`);
}
const npmVersion = spawnSync(process.execPath, [npm, "--version"], { encoding: "utf8" });
if (npmVersion.error) throw npmVersion.error;
if (npmVersion.status !== 0 || npmVersion.stdout.trim() !== "10.9.9") throw new Error("The recorded declaration rebuild uses npm 10.9.9. Use the documented isolated preparation CLI.");
const record = JSON.parse(await readFile(path.join(repair, "provenance.json"), "utf8"));
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const patch = path.join(repair, "contributor.patch");
if (hash(await readFile(patch)) !== record.contributorPatchSha256) throw new Error("The retained contributor patch differs from its reviewed SHA-256.");
// A new caller-selected directory keeps existing source and evidence intact.
await mkdir(workspace);
for (const file of ["package.json", "package-lock.json", "build.mjs"]) await copyFile(path.join(repair, "producer", file), path.join(workspace, file));
run(process.execPath, [npm, "ci", "--prefer-offline", "--ignore-scripts", "--no-audit", "--no-fund"], workspace);
const source = path.join(workspace, "source");
run("git", ["init", "-q", source], workspace);
run("git", ["remote", "add", "origin", "https://github.com/hey-api/hey-api.git"], source);
run("git", ["config", "remote.origin.promisor", "true"], source);
run("git", ["config", "remote.origin.partialclonefilter", "blob:none"], source);
run("git", ["fetch", "--depth=1", "--filter=blob:none", "origin", record.upstreamSource], source);
run("git", ["sparse-checkout", "set", "--no-cone",
  "/packages/openapi-ts/src/", "/packages/shared/src/", "!**/__tests__/", "!**/*.test.ts",
  ...["openapi-ts", "shared"].flatMap(name => ["package.json", "tsconfig.json", "tsdown.config.ts", "LICENSE.md"].map(file => `/packages/${name}/${file}`)),
  "/tsconfig.base.json", "/package.json", "/LICENSE.md",
], source);
run("git", ["checkout", "--detach", "FETCH_HEAD"], source);
run("git", ["apply", "--check", "--exclude=pnpm-lock.yaml", patch], source);
run("git", ["apply", "--exclude=pnpm-lock.yaml", patch], source);
// TS 5.5+ preserves an author's ambient type requirement only when requested.
// The Node declarations are a production dependency of the repaired shared package.
const sharedIndex = path.join(source, "packages/shared/src/index.ts");
await writeFile(sharedIndex, '/// <reference types="node" preserve="true" />\n' + await readFile(sharedIndex, "utf8"));
for (const kind of ["shared", "openapi-ts"]) {
  const tsconfig = { extends: "../../tsconfig.base.json", compilerOptions: { declaration: true, declarationMap: false, skipLibCheck: false, types: ["node", "bun"] }, files: [kind === "shared" ? "src/index.ts" : "src/config.ts"], include: [], references: [] };
  await writeFile(path.join(source, "packages", kind, "tsconfig.agent-data.json"), JSON.stringify(tsconfig, null, 2) + "\n");
  run(process.execPath, [path.join(workspace, "build.mjs"), kind], workspace);
  if (kind === "shared") await copyFile(path.join(workspace, "output/shared/index.d.mts"), path.join(workspace, "node_modules/@hey-api/shared/dist/index.d.mts"));
}
for (const file of Object.keys(record.generated)) {
  const generated = file === "shared.d.mts" ? "shared/index.d.mts" : file;
  const actual = hash(await readFile(path.join(workspace, "output", generated)));
  if (actual !== record.generated[file]) throw new Error(`${file} rebuilt as ${actual}, expected ${record.generated[file]}. Inspect the producer inputs and output before updating the repair.`);
}
console.log(`The native declaration cohort reproduced exactly. Retained source, lock, and outputs: ${workspace}`);
