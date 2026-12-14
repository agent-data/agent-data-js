import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { retainToolchain } from "./toolchain.mjs";
import path from "node:path";
import { hashFile, json, save, tree } from "./files.mjs";

const require = createRequire(import.meta.url);

// Execution identity is separate from immutable acquisition-time tooling.json.
export async function executionTooling(ctx, dir) {
  const codegenRoot = fileURLToPath(new URL("..", import.meta.url));
  const codegen = await json(path.join(codegenRoot, "package.json"));
  const packages = {};
  for (const name of Object.keys(codegen.dependencies)) {
    const manifest = require.resolve(name + "/package.json");
    const entry = fileURLToPath(import.meta.resolve(name));
    packages[name] = {
      version: (await json(manifest)).version,
      manifest,
      manifestSha256: await hashFile(manifest),
      entry,
      entrySha256: await hashFile(entry),
    };
  }
  const locks = await retainToolchain(ctx.project, dir);
  const tooling = {
    node: {
      version: process.version,
      versions: process.versions,
      executable: process.execPath,
      platform: process.platform,
      arch: process.arch,
    },
    codegen: {
      name: codegen.name,
      version: codegen.version,
      manifestSha256: await hashFile(path.join(codegenRoot, "package.json")),
      source: await tree(path.join(codegenRoot, "src")),
    },
    packages,
    locks,
    scope: "Actual execution and installed direct dependency entry/manifest identities. Consumer locks retain dependency resolution; entry hashes are not whole transitive package hashes. Retained configuration inputs belong to the acquisition record; effective configuration belongs to this execution. Undeclared config/environment dependencies remain unresolved.",
  };
  await save(path.join(dir, "tooling.json"), tooling);
}
