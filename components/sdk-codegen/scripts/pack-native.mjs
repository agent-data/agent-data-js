// Explicit maintainer packaging from verified local upstream archives. Never an install hook/downloader.
import { parseArgs } from "node:util";
import { mkdir, cp, copyFile, appendFile, readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hash, json, processToFiles, requireSuccess } from "../src/files.mjs";
const { values } = parseArgs({
  options: {
    archives: { type: "string" },
    output: { type: "string" },
    target: { type: "string" },
  },
});
for (const key of ["archives", "output", "target"])
  if (!values[key]) throw new Error(`--${key} is required`);
const template = fileURLToPath(
  new URL(
    "../native/" + encodeURIComponent(values.target) + "/",
    import.meta.url,
  ),
);
const upstream = await json(path.join(template, "upstream.json"));
const archive = path.resolve(values.archives, upstream.archive);
if (hash(await readFile(archive)) !== upstream.archiveSha256)
  throw new Error(
    "Official archive digest does not match upstream release: " + archive,
  );
const output = path.resolve(values.output);
await mkdir(output, { recursive: true });
const stage = path.join(output, "stage-" + values.target);
await cp(template, stage, { recursive: true });
requireSuccess(
  await processToFiles("tar", ["-xzf", archive, "-C", stage], {
    cwd: output,
    prefix: path.join(output, values.target + "-extract"),
  }),
  "Official archive extraction",
);
// Retain the exact incorporated-code notices with each native artifact.
// The versioned coverage and upstream contracts are documented in native/REDISTRIBUTION.md.
await copyFile(
  new URL("../native/THIRD_PARTY_NOTICES", import.meta.url),
  path.join(stage, "THIRD_PARTY_NOTICES"),
);
if (values.target.startsWith("win32"))
  await appendFile(
    path.join(stage, "THIRD_PARTY_NOTICES"),
    await readFile(new URL("../native/THIRD_PARTY_NOTICES.windows", import.meta.url)),
  );
const binary = path.join(
  stage,
  values.target.startsWith("win32") ? "oasdiff.exe" : "oasdiff",
);
upstream.executableSha256 = hash(await readFile(binary));
await writeFile(
  path.join(stage, "upstream.json"),
  JSON.stringify(upstream, null, 2) + "\n",
);
const result = requireSuccess(
  await processToFiles(
    "npm",
    ["pack", "--ignore-scripts", "--json", "--pack-destination", output],
    { cwd: stage, prefix: path.join(output, values.target + "-pack") },
  ),
  "Native npm packaging",
);
console.log(await readFile(result.stdout, "utf8"));
await rm(stage, { recursive: true });
