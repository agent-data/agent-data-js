import { createRequire } from "node:module";
import path from "node:path";
import { retainedSettings } from "./privacy.mjs";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { hash, json, save, processToFiles, errorDetails } from "./files.mjs";
const require = createRequire(import.meta.url);
export async function semantic(before, after, dir, configuration) {
  await mkdir(dir, { recursive: true });
  await save(path.join(dir, "oasdiff.json"), retainedSettings(configuration ?? {}));
  const target =
    process.platform === "darwin"
      ? "darwin"
      : `${process.platform}-${process.arch}`;
  const packageName = `@agent-data/oasdiff-${target}`;
  try {
    let manifestPath;
    try {
      manifestPath = require.resolve(packageName + "/package.json");
    } catch (error) {
      if (error.code === "MODULE_NOT_FOUND")
        throw new Error(
          `The optional native package ${packageName}@1.41.0 is missing. Install codegen with optional dependencies for this execution platform; no separate executable or downloader is used.`,
          { cause: error },
        );
      throw error;
    }
    const manifest = await json(manifestPath),
      binary = path.join(
        path.dirname(manifestPath),
        process.platform === "win32" ? "oasdiff.exe" : "oasdiff",
      );
    const provenance = {
      package: packageName,
      version: manifest.version,
      executableSha256: hash(await readFile(binary)),
      upstream: await json(
        path.join(path.dirname(manifestPath), "upstream.json"),
      ),
    };
    const runs = {};
    for (const command of ["diff", "changelog"]) {
      const args = [
        command,
        before,
        after,
        "--format",
        "json",
        "--config",
        path.join(dir, "oasdiff.json"),
        ...(command === "changelog" ? ["--stability-level", "draft"] : []),
      ];
      runs[command] = await processToFiles(binary, args, {
        // Both stdout files are JSON inputs to analysis, not text logs.
        structuredStdout: true,
        cwd: dir,
        prefix: path.join(dir, command),
      });
    }
    const failures = Object.values(runs).filter((r) => r.code !== 0);
    if (failures.length)
      return {
        status: "unavailable",
        provenance,
        runs,
        error: {
          message:
            "Native semantic analysis failed; this is not an unchanged result.",
        },
      };
    const findings = await json(runs.changelog.stdout);
    const detailedDiff = await json(runs.diff.stdout);
    await save(path.join(dir, "result.json"), {
      provenance,
      runs,
      findings,
      detailedDiff,
    });
    return {
      status: "analyzed",
      provenance,
      runs,
      findings,
      diff: path.join(dir, "diff.stdout"),
    };
  } catch (error) {
    const result = { status: "unavailable", error: errorDetails(error) };
    await save(path.join(dir, "error.json"), result);
    return result;
  }
}
