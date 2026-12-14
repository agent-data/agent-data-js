import { recordedArguments } from "./privacy.mjs";
import { createTwoFilesPatch } from "diff";
import { createRequire } from "node:module";
import {
  readFile,
  writeFile,
  mkdir,
  cp,
  symlink,
  readdir,
  rm,
  mkdtemp,
  lstat,
  readlink,
} from "node:fs/promises";
import path from "node:path";
import { tmpdir } from "node:os";
import {
  tree,
  json,
  save,
  exists,
  processToFiles,
  hashFile,
  errorDetails,
} from "./files.mjs";
const require = createRequire(import.meta.url);
export async function declarations(before, after, dir) {
  await mkdir(dir, { recursive: true });
  const runs = {};
  for (const [label, source] of [
    ["before", before],
    ["after", after],
  ]) {
    const config = {
      compilerOptions: {
        target: "ES2022",
        module: "NodeNext",
        strict: true,
        declaration: true,
        emitDeclarationOnly: true,
        rootDir: source,
        outDir: path.join(dir, label),
      },
      include: [source + "/**/*.ts"],
    };
    await save(path.join(dir, label + ".tsconfig.json"), config);
    runs[label] = await processToFiles(
      process.execPath,
      [
        require.resolve("typescript/bin/tsc"),
        "-p",
        path.join(dir, label + ".tsconfig.json"),
      ],
      { cwd: dir, prefix: path.join(dir, label) },
    );
  }
  if (Object.values(runs).some((r) => r.code !== 0))
    return {
      status: "unavailable",
      runs,
      reason: "Declaration emission failed. Inspect complete compiler output.",
    };
  const oldFiles = await tree(path.join(dir, "before")),
    newFiles = await tree(path.join(dir, "after"));
  let diff = "";
  const changes = [];
  for (const name of [
    ...new Set([...Object.keys(oldFiles), ...Object.keys(newFiles)]),
  ].sort()) {
    if (oldFiles[name] === newFiles[name]) continue;
    const oldText = oldFiles[name]
      ? await readFile(path.join(dir, "before", name), "utf8")
      : "";
    const newText = newFiles[name]
      ? await readFile(path.join(dir, "after", name), "utf8")
      : "";
    changes.push({ file: name, before: oldFiles[name], after: newFiles[name] });
    diff += createTwoFilesPatch(
      "before/" + name,
      "after/" + name,
      oldText,
      newText,
    );
  }
  const file = path.join(dir, "public-declarations.diff");
  await writeFile(file, diff);
  return {
    status: changes.length ? "changed" : "unchanged",
    changes,
    diff: file,
    runs,
    interpretation:
      "Textual public TypeScript declaration changes; not a TypeScript compatibility classifier. Use consuming-project checks.",
  };
}
export async function checks(ctx, prefix, cwd) {
  if (!ctx.config.checks?.length)
    return {
      status: "not-configured",
      results: [],
      message:
        "No consuming-project checks configured. Add existing check commands as argument arrays in checks.",
    };
  const results = [];
  for (const [index, command] of ctx.config.checks.entries()) {
    if (
      !Array.isArray(command) ||
      !command.length ||
      command.some((x) => typeof x !== "string")
    )
      throw new Error(
        "Each checks entry must be a command and arguments array.",
      );
    try {
      results.push(
        await processToFiles(command[0], command.slice(1), {
          cwd,
          prefix: path.join(prefix, String(index)),
        }),
      );
    } catch (error) {
      results.push({ command: recordedArguments(command), code: null, error: errorDetails(error) });
    }
  }
  return {
    status: results.every((x) => x.code === 0) ? "passed" : "failed",
    results,
  };
}
export async function previewChecks(ctx, candidate) {
  if (!ctx.config.checks?.length)
    return checks(ctx, path.join(candidate, "project-checks"), ctx.project);
  const outputRelative = path.relative(
    ctx.project,
    path.resolve(ctx.project, ctx.source.output),
  );
  if (outputRelative === ".." || outputRelative.startsWith(".." + path.sep)) {
    return {
      status: "not-run",
      results: [],
      reason:
        "Generated output is outside the consuming project. Run existing checks explicitly against the retained candidate; the project copy cannot faithfully replace external output.",
    };
  }
  const stage = await mkdtemp(path.join(tmpdir(), "agent-data-check-"));
  const stateRoot = path.resolve(
    ctx.project,
    ctx.config.stateDir ?? ".agent-data",
  );
  const inputs = {};
  const workspace = {
    path: stage,
    originalProject: ctx.project,
    files: 0,
    logicalBytes: 0,
    inputManifest: path.join(candidate, "project-check-inputs.json"),
    retention:
      "Disposable copy; original project paths and hashes are evidence references, not a retained source archive.",
  };
  let outcome;
  try {
    const filter = async (file) => {
      const absolute = path.resolve(file);
      if (
        [
          stateRoot,
          path.join(ctx.project, "node_modules"),
          path.join(ctx.project, ".git"),
        ].includes(absolute)
      )
        return false;
      const info = await lstat(file);
      if (info.isFile()) {
        workspace.files++;
        workspace.logicalBytes += info.size;
        inputs[path.relative(ctx.project, file)] = {
          bytes: info.size,
          sha256: await hashFile(file),
        };
      } else if (info.isSymbolicLink())
        inputs[path.relative(ctx.project, file)] = {
          symlink: await readlink(file),
        };
      return true;
    };
    // No blanket exclusion of nested workspace trees, .env, build outputs or other legitimate check inputs.
    for (const entry of await readdir(ctx.project))
      await cp(path.join(ctx.project, entry), path.join(stage, entry), {
        recursive: true,
        filter,
      });
    await save(workspace.inputManifest, {
      originalProject: ctx.project,
      inputs,
      candidateGenerated: await tree(path.join(candidate, "generated")),
      retention: workspace.retention,
    });
    if (await exists(path.join(ctx.project, "node_modules")))
      await symlink(
        path.join(ctx.project, "node_modules"),
        path.join(stage, "node_modules"),
        "junction",
      );
    const destination = path.resolve(stage, outputRelative);
    await rm(destination, { recursive: true, force: true });
    await cp(path.join(candidate, "generated"), destination, {
      recursive: true,
    });
    outcome = await checks(ctx, path.join(candidate, "project-checks"), stage);
  } catch (error) {
    outcome = { status: "failed", results: [], error: errorDetails(error) };
  } finally {
    try {
      await rm(stage, { recursive: true, force: true });
      workspace.cleanup = "removed";
    } catch (error) {
      workspace.cleanup = "failed";
      workspace.cleanupError = errorDetails(error);
      outcome = { ...outcome, status: "failed" };
    }
  }
  return {
    ...outcome,
    workspace,
    scope:
      "Existing checks in a disposable project copy, with candidate generated output and shared installed dependencies; .git and retained tool state are not copied. Command output is retained with recognized credential fields redacted.",
  };
}
export function readable(report) {
  const lines = [
    `${report.status}: ${typeof report.source === "string" ? report.source : report.source.name}`,
    report.candidate ? `Candidate: ${report.candidate}` : undefined,
    report.retained ? `Retained evidence: ${report.retained}` : undefined,
  ];
  if (report.status === "added") {
    const { identity } = report.source;
    lines.push(
      `Source: ${identity.name ?? identity.listingId}${identity.handle ? " (" + identity.handle + ")" : ""}`,
      `Destination: ${identity.baseUrl}`,
      `Settings: ${report.files.settings}, ${report.files.heyConfig}`,
      `Generated: ${report.files.output}`,
      `Entry point: ${report.composition.path}`,
      report.files.import,
    );
  }
  if (report.inputComparison)
    lines.push(`Retained contract inputs: ${report.inputComparison.status} (identity/bytes; semantic analysis is separate)`);
  if (report.semantic) {
    lines.push(`Semantic contract analysis: ${report.semantic.status}`);
    for (const item of report.semantic.findings ?? [])
      lines.push(
        `  ${item.level}: ${item.operation} ${item.path} — ${item.text ?? item.id}`,
      );
    if (report.semantic.error) lines.push(`  ${report.semantic.error.message}`);
  }
  if (report.generation?.status === "failed") {
    lines.push(`Generation failed: ${report.generation.error.message}`);
  }
  if (report.compositionReview)
    lines.push(
      `Composition review: ${report.compositionReview.message} (${report.compositionReview.path})`,
    );
  if (report.typescript)
    lines.push(
      `Public TypeScript declarations: ${report.typescript.status}${report.typescript.diff ? " — " + report.typescript.diff : ""}`,
    );
  if (report.projectChecks)
    lines.push(
      `Consuming-project checks: ${report.projectCheckStatus ?? report.projectChecks.status}`,
    );
  if (report.status === "adopted")
    for (const check of report.projectChecks)
      if (check.error) lines.push(`Check error: ${check.error.message}`);
  for (const item of report.unresolved ?? [])
    lines.push(
      `Unresolved: ${typeof item === "string" ? item : item.reason + " at " + item.pointer}`,
    );
  for (const notice of report.notices ?? [])
    lines.push(
      notice.kind === "http-header"
        ? `Published HTTP header (${notice.role}, ${notice.url}): ${notice.header}=${JSON.stringify(notice.value)}${notice.requestedUrl !== notice.url ? ` (requested ${notice.requestedUrl})` : ""}`
        : `Published notice: ${notice.pointer} ${notice.annotation}=${JSON.stringify(notice.value)}`,
    );
  if (report.error) lines.push(`Error: ${report.error.message}`);
  return lines.filter(Boolean).join("\n");
}
