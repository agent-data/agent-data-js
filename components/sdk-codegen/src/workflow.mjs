import path from "node:path";
import { localName, stateKey, checkDestinations, setupSource, saveSetup, sourceFiles } from "./setup.mjs";
import { prepareState } from "./state.mjs";
import { publicLocation, retainedSettings } from "./privacy.mjs";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import {
  json,
  save,
  exists,
  tree,
  verify,
  errorDetails,
  hash,
} from "./files.mjs";
import {
  readDocument,
  retainGraph,
  captureTooling,
  observations,
  graphFingerprint,
  httpNotices,
} from "./inputs.mjs";
import { generate, composition, selectOutput } from "./generation.mjs";
// V8 can include excerpts in SyntaxError messages, even fragments without
// their field name. Give the caller a safe location instead of the raw cause.
// https://tc39.es/ecma262/#sec-json.parse
function parseSettings(bytes, location) {
  try {
    return JSON.parse(bytes);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    const suffix = error.message.match(/ at position \d+(?: \(line \d+ column \d+\))?$/);
    throw new SyntaxError(`Invalid JSON in ${location}${suffix?.[0] ?? ""}`);
  }
}
export async function context(options, command) {
  const adding = command === "add" && options.handle && !options.input;
  const name = options.source ?? (adding ? localName(options.handle) : undefined);
  if (!name) throw new Error("--source is required");
  const configPath = path.resolve(options.config ?? "agent-data.sources.json");
  let configBytes;
  try {
    configBytes = await readFile(configPath);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    if (!adding)
      throw new Error(
        `Missing source settings at ${configPath}. Use add --handle HANDLE to set up a source or --config FILE to select existing settings.`,
        { cause: error },
      );
  }
  const config = configBytes ? parseSettings(configBytes, configPath) : { sources: {} };
  const object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  if (!object(config) || (Object.hasOwn(config, "sources") && !object(config.sources)))
    throw new Error(`Invalid settings in ${configPath}. The project and its sources must be JSON objects.`);
  const project = path.dirname(configPath);
  const configured = Object.hasOwn(config.sources ?? {}, name);
  const source = configured ? config.sources[name] : undefined;
  if (!configured && !adding)
    throw new Error(`Source ${options.source} is missing in ${configPath}`);
  if (configured) {
    for (const field of ["heyConfig", "output", "composition", "exportName"])
      if (typeof source?.[field] !== "string" || !source[field])
        throw new Error(`sources.${name}.${field} is required`);
    if (typeof source.requiresAuthentication !== "boolean")
      throw new Error(
        `sources.${name}.requiresAuthentication must explicitly be true or false`,
      );
  }
  const state = path.resolve(
    project,
    config.stateDir ?? ".agent-data",
    "sources",
    stateKey(name),
  );
  await prepareState(state);
  return {
    configPath,
    configBytes,
    config,
    project,
    source,
    name,
    state,
    relative: (file) => path.relative(project, file).split(path.sep).join("/"),
  };
}
export async function acquire(ctx, options, previous) {
  const id = randomUUID(),
    dir = path.join(ctx.state, "revisions", id);
  await mkdir(dir, { recursive: true });
  let identity, url, metadata;
  if (options.input) {
    identity = ctx.source.identity ?? previous?.identity;
    if (!identity?.listingId || !identity?.baseUrl)
      throw new Error(
        "Retained input requires source.identity.listingId and source.identity.baseUrl (or an already selected source). This mode does not invent a handle response.",
      );
    url = path.resolve(ctx.project, options.input);
  } else {
    const handle = options.handle ?? previous?.identity?.handle;
    if (!handle)
      throw new Error("A source handle or explicit --input is required");
    const base = ctx.config.platformBaseUrl ?? "https://agent-data.motie.dev";
    const requested = new URL(
      `/api/public/marketplace/listings/${encodeURIComponent(handle)}`,
      base,
    ).href;
    const result = await readDocument(requested, dir, "metadata");
    metadata = result.record;
    const data = parseSettings(result.bytes, `source metadata from ${metadata.url}`);
    if (!data.api?.spec_url)
      throw new Error(
        `Source ${handle} does not advertise a specification URL; metadata retained in ${dir}`,
      );
    if (!data.id || !data.api?.base_url)
      throw new Error("Source metadata is missing id or api.base_url");
    identity = {
      listingId: data.id,
      handle: data.handle,
      name: data.name,
      baseUrl: data.api.base_url,
      specUrl: data.api.spec_url,
    };
    if (!previous) setupSource(ctx, identity);
    url = new URL(data.api.spec_url, requested).href;
  }
  const graph = await retainGraph(url, dir);
  const { configFile, tooling } = await captureTooling(ctx, dir);
  const observed = observations(graph.bundled);
  const publicIdentity = retainedSettings(identity);
  if (publicIdentity.baseUrl !== identity.baseUrl)
    observed.unresolved.push({
      pointer: "identity.baseUrl",
      reason: "Codegen omitted credentials from the source address. Configure authentication in your application and verify the authored composition.",
    });
  const manifest = {
    id,
    mode: options.input ? "retained-input" : "handle",
    identity: publicIdentity,
    identitySha256: hash(JSON.stringify(identity)),
    root: /^https?:/i.test(url) ? publicLocation(url) : url,
    documents: graph.documents,
    metadata,
    contractHash: graph.contractHash,
    contractHashAlgorithm: "sha256-resolved-role-url-bytes-v1",
    configFile,
    source: retainedSettings(ctx.source),
    sourceSha256: hash(JSON.stringify(ctx.source)),
    observedAt: new Date().toISOString(),
    ...observed,
    notices: [...observed.notices, ...httpNotices([metadata, ...graph.documents])],
  };
  await save(path.join(dir, "manifest.json"), manifest);
  await save(path.join(dir, "inputs-integrity.json"), await tree(dir));
  return { id, dir, manifest, tooling };
}
async function selected(ctx) {
  try {
    const pointer = await json(path.join(ctx.state, "selected.json"));
    const dir = path.join(ctx.state, "revisions", pointer.id);
    return {
      ...pointer,
      dir,
      manifest: await json(path.join(dir, "manifest.json")),
    };
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    throw new Error(
      `Restore the private source history for ${ctx.name} in ${ctx.relative(ctx.state)} to regenerate or review updates. The selected revision is missing.`,
      { cause: error },
    );
  }
}
export async function initial(ctx, options) {
  if (await exists(path.join(ctx.state, "selected.json")))
    throw new Error(
      `Source ${ctx.name} is already selected. Use check → preview → adopt to update it or --source NAME to choose another local name.`,
    );
  await checkDestinations(ctx);
  const candidate = await acquire(ctx, options);
  const generation = await generate(ctx, candidate.dir, candidate.manifest);
  await selectOutput(ctx, candidate.dir, { initial: true });
  const authored = await composition(ctx, candidate.manifest.identity);
  if (ctx.setup) await saveSetup(ctx);
  await save(path.join(ctx.state, "selected.json"), { id: candidate.id });
  return {
    status: "added",
    source: { name: ctx.name, identity: candidate.manifest.identity },
    retained: ctx.relative(candidate.dir),
    composition: authored,
    files: sourceFiles(ctx),
    tooling: candidate.tooling,
    unresolved: candidate.manifest.unresolved,
    generation,
  };
}
export async function regenerate(ctx) {
  const current = await selected(ctx);
  await verify(
    current.dir,
    await json(path.join(current.dir, "inputs-integrity.json")),
  );
  const generation = await generate(ctx, current.dir, current.manifest);
  await selectOutput(ctx, current.dir);
  return {
    status: "generated",
    source: ctx.name,
    retained: ctx.relative(current.dir),
    generation,
  };
}
export { selected };

export async function check(ctx, options) {
  const current = await selected(ctx);
  try {
    const candidate = await acquire(ctx, options, current.manifest);
    // Recompute both sides from exact retained identities so older acquisition records stay intact.
    const before = graphFingerprint(current.manifest.documents);
    const after = graphFingerprint(candidate.manifest.documents);
    const contractChanged = before !== after;
    const identityChanged = candidate.manifest.identitySha256 !==
      (current.manifest.identitySha256 ?? hash(JSON.stringify(current.manifest.identity)));
    const configurationChanged =
      candidate.manifest.sourceSha256 !==
        (current.manifest.sourceSha256 ?? hash(JSON.stringify(current.manifest.source))) ||
      JSON.stringify(
        candidate.tooling.configurationInputs.map((x) => x.sha256),
      ) !==
        JSON.stringify(
          (
            await json(path.join(current.dir, "tooling.json"))
          ).configurationInputs.map((x) => x.sha256),
        );
    const report = {
      status:
        !contractChanged &&
        !configurationChanged &&
        !identityChanged
          ? "unchanged"
          : "changed",
      source: ctx.name,
      candidate: candidate.id,
      baseline: current.id,
      retained: ctx.relative(candidate.dir),
      contractChanged,
      inputComparison: {
        status: contractChanged ? "changed" : "unchanged",
        algorithm: "sha256-resolved-role-url-bytes-v1",
        before,
        after,
        interpretation: "Original root/reference identities and bytes; semantic changes are analyzed separately during preview.",
      },
      configurationChanged,
      identityChanged,
      notices: candidate.manifest.notices,
    };
    await save(path.join(candidate.dir, "check.json"), report);
    const { readable } = await import("./reports.mjs");
    await writeFile(path.join(candidate.dir, "check.md"), readable(report) + "\n");
    return report;
  } catch (error) {
    const { errorDetails } = await import("./files.mjs");
    const report = {
      status: "unavailable",
      source: ctx.name,
      error: errorDetails(error),
      notices: httpNotices([error.evidence]),
    };
    await save(path.join(ctx.state, "last-check.json"), report);
    return report;
  }
}
export async function preview(ctx, options) {
  const dir = path.join(
    ctx.state,
    "revisions",
    encodeURIComponent(options.candidate),
  );
  const checked = await json(path.join(dir, "check.json"));
  const manifest = await json(path.join(dir, "manifest.json"));
  const baseline = path.join(ctx.state, "revisions", checked.baseline);
  await verify(dir, await json(path.join(dir, "inputs-integrity.json")));
  await verify(
    baseline,
    await json(path.join(baseline, "inputs-integrity.json")),
  );
  const { semantic } = await import("./comparator.mjs");
  const { declarations, previewChecks, readable } = await import(
    "./reports.mjs"
  );
  // Independent analyses still return evidence when one tool cannot complete.
  await rm(path.join(dir, "inspection.json"), { force: true });
  let generation;
  try {
    generation = await generate(ctx, dir, manifest);
  } catch (error) {
    generation = { status: "failed", error: errorDetails(error) };
  }
  const native = await semantic(
    path.join(baseline, "bundled.json"),
    path.join(dir, "bundled.json"),
    path.join(dir, "semantic"),
    ctx.config.oasdiff,
  );
  const typescript =
    generation.status === "generated"
      ? await declarations(
          path.join(baseline, "generated"),
          path.join(dir, "generated"),
          path.join(dir, "declarations"),
        )
      : {
          status: "unavailable",
          reason:
            "Native generation failed; no candidate declarations were compared.",
        };
  if (typescript.diff) typescript.diff = ctx.relative(typescript.diff);
  const projectChecks =
    generation.status === "generated"
      ? await previewChecks({ ...ctx, source: manifest.source }, dir)
      : {
          status: "not-run",
          results: [],
          reason:
            "Native generation failed; selected project files remain unchanged.",
        };
  const tooling = await json(path.join(dir, "tooling.json"));
  const previousManifest = await json(path.join(baseline, "manifest.json"));
  const compositionReview =
    previousManifest.identity.baseUrl !== manifest.identity.baseUrl ||
    previousManifest.source.requiresAuthentication !==
      manifest.source.requiresAuthentication ||
    previousManifest.source.exportName !== manifest.source.exportName
      ? {
          path: manifest.source.composition,
          message:
            "Source destination, authentication policy, or export name changed. Update the authored composition explicitly; adoption preserves that file.",
          before: {
            identity: previousManifest.identity,
            source: previousManifest.source,
          },
          after: { identity: manifest.identity, source: manifest.source },
        }
      : undefined;
  const checks = ctx.config.checks ?? [];
  const recordedChecks = retainedSettings({ checks }).checks;
  const checksChanged = JSON.stringify(recordedChecks) !== JSON.stringify(checks);
  const report = {
    status: "previewed",
    source: ctx.name,
    candidate: options.candidate,
    baseline: checked.baseline,
    retained: ctx.relative(dir),
    inputComparison: checked.inputComparison,
    semantic: native,
    typescript,
    projectChecks,
    compositionReview: compositionReview && retainedSettings(compositionReview),
    // Older retained revisions contain document annotations only.
    notices: [
      ...manifest.notices.filter((notice) => notice.kind !== "http-header"),
      ...httpNotices([manifest.metadata, ...manifest.documents]),
    ],
    unresolved: [...manifest.unresolved, ...tooling.unresolved],
    generation,
    configuration: {
      oasdiff: retainedSettings(ctx.config.oasdiff ?? {}),
      source: retainedSettings(manifest.source),
    },
    checks: recordedChecks,
    ...(checksChanged ? { checksSha256: hash(JSON.stringify(checks)) } : {}),
  };
  await save(path.join(dir, "preview.json"), report);
  await writeFile(path.join(dir, "preview.md"), readable(report) + "\n");
  if (generation.status === "generated") {
    await save(path.join(dir, "inspection.json"), {
      inputs: await json(path.join(dir, "inputs-integrity.json")),
      generated: generation.files,
      previewSha256: hash(await readFile(path.join(dir, "preview.json"))),
    });
  }
  return report;
}
export async function adopt(ctx, options) {
  const dir = path.join(
    ctx.state,
    "revisions",
    encodeURIComponent(options.candidate),
  );
  const inspected = await json(path.join(dir, "inspection.json"));
  const preview = await json(path.join(dir, "preview.json"));
  const { hash } = await import("./files.mjs");
  if (
    hash(await readFile(path.join(dir, "preview.json"))) !==
    inspected.previewSha256
  )
    throw new Error(
      "Preview report changed after inspection; preview this candidate again.",
    );
  await verify(dir, inspected.inputs);
  await verify(path.join(dir, "generated"), inspected.generated);
  if (
    JSON.stringify(await tree(path.join(dir, "generated"))) !==
    JSON.stringify(inspected.generated)
  )
    throw new Error(
      "Candidate generated file set changed after preview; preview it again.",
    );
  const manifest = await json(path.join(dir, "manifest.json"));
  const previous = await selected(ctx);
  // Adoption uses retained generated bytes, never generation or acquisition.
  await selectOutput({ ...ctx, source: manifest.source }, dir);
  await save(path.join(ctx.state, "selected.json"), {
    id: options.candidate,
    previous: previous.id,
  });
  const { checks } = await import("./reports.mjs");
  // Ordinary commands replay from the inspected preview. For redacted commands
  // the project is the only source of the actual arguments. Never run placeholders.
  let outcome;
  if (preview.checksSha256 && preview.checksSha256 !== hash(JSON.stringify(ctx.config.checks ?? []))) {
    outcome = {
      status: "failed",
      results: [{
        code: null,
        error: { message: "Adopted the candidate without running project checks. Restore the original check commands and run them in the project. The current commands differ from the redacted preview." },
      }],
    };
  } else {
    outcome = await checks(
      preview.checksSha256 ? ctx : { ...ctx, config: { ...ctx.config, checks: preview.checks } },
      path.join(dir, "adoption-checks"),
      ctx.project,
    );
  }
  const report = {
    status: "adopted",
    source: ctx.name,
    candidate: options.candidate,
    previous: previous.id,
    retained: ctx.relative(dir),
    projectCheckStatus: outcome.status,
    projectChecks: outcome.results,
    semanticStatus: preview.semantic.status,
    typescriptStatus: preview.typescript.status,
  };
  await save(path.join(dir, "adoption.json"), report);
  return report;
}
