import { execFileSync } from "node:child_process";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { archive } from "../test/archives.mjs";

archive("SDK_TARBALL");
if (process.env.CODEGEN_NATIVE_TARBALL) archive("CODEGEN_NATIVE_TARBALL");

// npm pack runs prepack, which updates installed declarations. Pack once
// before Node starts the isolated test files. CI supplies the reviewed archive.
// https://docs.npmjs.com/cli/v10/using-npm/scripts/#npm-pack
// https://nodejs.org/api/test.html#test-runner-execution-model
if (!process.env.CODEGEN_TARBALL) {
  const dir = await mkdtemp(path.join(tmpdir(), "agent-data-pack-"));
  // Keep prepack stdout separate from the JSON result.
  // https://docs.npmjs.com/cli/v10/using-npm/config/#foreground-scripts
  const [packed] = JSON.parse(execFileSync("npm", [
    "pack", "--json", "--foreground-scripts=false", "--pack-destination", dir,
  ], { encoding: "utf8" }));
  process.env.CODEGEN_TARBALL = path.join(dir, packed.filename);
}
execFileSync(process.execPath, ["--test", ...process.argv.slice(2), "test/*.test.mjs"], { stdio: "inherit" });
