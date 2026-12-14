import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdir, writeFile, cp, rename, mkdtemp, rm } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import {
  json,
  relativeImportLiteral,
  save,
  exists,
  tree,
  processToFiles,
  requireSuccess,
  errorDetails,
} from "./files.mjs";
import { executionTooling } from "./execution.mjs";
export async function generate(ctx, dir, manifest) {
  const id = randomUUID();
  const attempt = path.join(dir, "generations", id);
  const output = path.join(attempt, "generated");
  await mkdir(path.join(attempt, "execution"), { recursive: true });
  // The native loader evaluates the retained JS/TS module. Only input/output destinations belong to this coordinator.
  const config = {
    configFile: path.join(dir, manifest.configFile),
    input: path.join(dir, "bundled.json"),
    output: { path: output },
  };
  const execution = ctx.relative(attempt);
  const startedAt = new Date().toISOString();
  try {
    await executionTooling(ctx, attempt);
    await save(path.join(attempt, "generation-request.json"), config);
    const result = await processToFiles(
      process.execPath,
      [
        fileURLToPath(new URL("./generate-worker.mjs", import.meta.url)),
        path.join(attempt, "generation-request.json"),
        path.join(attempt, "effective-hey-config.json"),
      ],
      { cwd: path.join(attempt, "execution"), prefix: path.join(attempt, "generation") },
    );
    requireSuccess(result, "Native Hey generation");
    const files = await tree(output);
    const report = { status: "generated", files, execution };
    await save(path.join(attempt, "result.json"), { ...report, startedAt, completedAt: new Date().toISOString(), evidence: await tree(attempt) });
    const currentOutput = path.join(dir, "generated");
    if (await exists(currentOutput)) {
      if (!(await exists(path.join(dir, "current-generation.json")))) {
        // Old revisions predate per-execution evidence. Keep those original bytes without inventing a historical execution identity.
        await rename(currentOutput, path.join(dir, "legacy-generated"));
      } else await rm(currentOutput, { recursive: true });
    }
    await cp(output, currentOutput, { recursive: true });
    await save(path.join(dir, "current-generation.json"), { id, ...report });
    await save(path.join(dir, "last-generation.json"), { id, ...report });
    return report;
  } catch (error) {
    const evidence = await tree(attempt);
    // A result never hashes itself, including when output publication fails after native success.
    delete evidence["result.json"];
    const report = { status: "failed", execution, startedAt, completedAt: new Date().toISOString(), error: errorDetails(error), evidence };
    await save(path.join(attempt, "result.json"), report);
    await save(path.join(dir, "last-generation.json"), { id, ...report });
    error.evidence = { ...error.evidence, execution };
    throw error;
  }
}
export async function composition(context, identity) {
  const source = context.source;
  const target = path.resolve(context.project, source.composition);
  if (await exists(target)) return { path: source.composition, created: false };
  const relative = path
    .relative(
      path.dirname(target),
      path.resolve(context.project, source.output),
    )
    .split(path.sep)
    .join("/");
  const code = `import { defineSource } from '@agent-data/sdk';\nimport { ${source.exportName} as NativeSource } from ${relativeImportLiteral(relative + "/sdk.gen.js")};\nimport { createClient } from ${relativeImportLiteral(relative + "/client/index.js")};\nimport { client } from ${relativeImportLiteral(relative + "/client.gen.js")};\n\n// Authored composition: retained across generation and adoption.\nexport const ${source.exportName} = defineSource(NativeSource, {\n  createClient,\n  config: { ...client.getConfig(), baseUrl: ${JSON.stringify(identity.baseUrl)} },\n  requiresAuthentication: ${source.requiresAuthentication},\n});\n`;
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, code, { flag: "wx" });
  return { path: source.composition, created: true };
}
export async function selectOutput(context, dir, { initial = false } = {}) {
  const output = path.resolve(context.project, context.source.output);
  await mkdir(path.dirname(output), { recursive: true });
  if (initial) {
    // Let cp create the absent destination. Node 22.23 rejects even an
    // empty pre-created directory with this no-overwrite combination.
    await cp(path.join(dir, "generated"), output, {
      recursive: true, force: false, errorOnExist: true,
    });
    return;
  }
  const staged = await mkdtemp(
    path.join(path.dirname(output), ".agent-data-output-"),
  );
  await cp(path.join(dir, "generated"), staged, { recursive: true });
  // Preserve the actual previous directory until the caller deliberately removes retained history.
  if (await exists(output)) {
    const previous = path.join(context.state, "replaced-output", randomUUID());
    await mkdir(path.dirname(previous), { recursive: true });
    await rename(output, previous);
  }
  await rename(staged, output);
}
