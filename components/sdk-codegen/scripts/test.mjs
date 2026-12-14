import { execFileSync } from "node:child_process";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { archive } from "../test/archives.mjs";

archive("SDK_TARBALL");
if (process.env.CODEGEN_NATIVE_TARBALL) archive("CODEGEN_NATIVE_TARBALL");

// Use the same archive for both test projects. CI supplies the reviewed archive.
// https://docs.npmjs.com/cli/v10/commands/npm-pack/#description
// https://nodejs.org/api/test.html#test-runner-execution-model
if (!process.env.CODEGEN_TARBALL) {
  const dir = await mkdtemp(path.join(tmpdir(), "agent-data-pack-"));
  const [packed] = JSON.parse(execFileSync("npm", [
    "pack", "--json", "--pack-destination", dir,
  ], { encoding: "utf8" }));
  process.env.CODEGEN_TARBALL = path.join(dir, packed.filename);
}
execFileSync(process.execPath, ["--test", ...process.argv.slice(2), "test/*.test.mjs"], { stdio: "inherit" });
