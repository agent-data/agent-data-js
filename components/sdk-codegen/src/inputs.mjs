import { publicLocation, responseHeaders, retainedSettings, diagnosticText, setting } from "./privacy.mjs";
import RefParser from "@apidevtools/json-schema-ref-parser";
import { readFile, writeFile, mkdir, realpath } from "node:fs/promises";
import { createRequire } from "node:module";
import { retainInput, retainToolchain } from "./toolchain.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hash, hashFile, json, save } from "./files.mjs";
const require = createRequire(import.meta.url);
export async function readDocument(url, dir, role) {
  let bytes, evidence;
  if (/^https?:/.test(url)) {
    const response = await fetch(url);
    bytes = Buffer.from(await response.arrayBuffer());
    evidence = {
      requestedUrl: publicLocation(url),
      url: publicLocation(response.url || url),
      status: response.status,
      headers: responseHeaders(response.headers),
    };
  } else
    bytes = await readFile(url.startsWith("file:") ? fileURLToPath(url) : url);
  const digest = hash(bytes);
  const address = evidence ? evidence.requestedUrl : url;
  const record = {
    url: address,
    ...(address !== url ? { urlSha256: hash(url) } : {}),
    role,
    sha256: digest,
    bytes: bytes.length,
    ...(evidence ? { http: evidence } : {}),
  };
  const failed = evidence && !(evidence.status >= 200 && evidence.status < 300);
  // HTTP errors and metadata may echo credentials or signed specification
  // URLs. Preserve clean originals byte-for-byte, and identify any derivative
  // separately from the wire digest. Contract bytes bypass settings filtering.
  let retained = bytes;
  if (failed || role === "metadata") {
    const text = bytes.toString("utf8");
    try {
      const data = JSON.parse(text);
      let changed = false;
      const filtered = JSON.stringify(data, (key, value) => {
        const safe = setting(key, value);
        if (safe !== value) changed = true;
        return safe;
      });
      if (changed) retained = Buffer.from(filtered);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      const filtered = diagnosticText(text);
      if (filtered !== text) retained = Buffer.from(filtered);
    }
  }
  record.file = retained === bytes ? `originals/${digest}` : `redacted/${digest}`;
  if (retained !== bytes) record.retainedSha256 = hash(retained);
  await mkdir(path.dirname(path.join(dir, record.file)), { recursive: true });
  await writeFile(path.join(dir, record.file), retained);
  if (failed) {
    await save(path.join(dir, "acquisition-error.json"), record);
    throw Object.assign(
      new Error(
        `Specification/metadata request failed: HTTP ${evidence.status} ${address}`,
      ),
      { status: evidence.status, evidence: record },
    );
  }
  return { bytes, record };
}
export async function retainGraph(url, dir) {
  const documents = [];
  const bundled = await RefParser.bundle(url, {
    resolve: {
      file: false,
      http: false,
      retained: {
        order: 1,
        canRead: () => true,
        async read(file) {
          const item = await readDocument(
            file.url,
            dir,
            documents.length ? "reference" : "root",
          );
          documents.push(item.record);
          return item.bytes;
        },
      },
    },
  });
  await save(path.join(dir, "bundled.json"), bundled);
  return {
    documents,
    bundled,
    contractHash: graphFingerprint(documents),
  };
}
export function graphFingerprint(documents) {
  // The resolver's URL/role names the bytes used at each reference, including the root.
  // Hashing only a multiset of document bytes loses these associations.
  const identities = documents.map(({ url, urlSha256, role, sha256 }) => {
    // Older records contain the full URL. Normalize both forms identically.
    const digest = urlSha256 ?? (/^https?:/i.test(url) && publicLocation(url) !== url ? hash(url) : undefined);
    return [role, digest ? { urlSha256: digest } : url, sha256];
  });
  identities.sort((a, b) => {
    const left = JSON.stringify(a), right = JSON.stringify(b);
    return left < right ? -1 : left > right ? 1 : 0;
  });
  return hash(JSON.stringify(identities));
}
export async function captureTooling(context, dir) {
  const originalSettings = context.configBytes;
  const settings = retainedSettings(context.config);
  const source = { file: "source-config.json", sha256: hash(originalSettings) };
  const destination = path.join(dir, source.file);
  if (JSON.stringify(settings) === JSON.stringify(context.config)) {
    await writeFile(destination, originalSettings);
  } else {
    await save(destination, settings);
    source.retainedSha256 = await hashFile(destination);
  }
  const records = new Map();
  if (!context.setup) records.set(await realpath(context.configPath), source);
  const locks = await retainToolchain(context.project, dir, records);
  const files = [context.source.heyConfig, ...(context.source.configInputs ?? [])];
  const inputs = [];
  for (const input of files) {
    const absolute = path.resolve(context.project, input);
    const file = path.join("configuration", absolute.replace(path.parse(absolute).root, ""));
    if (context.setup && input === context.source.heyConfig) {
      // Generate from retained settings before creating any project files.
      const target = path.join(dir, file);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, context.setup.recipe);
      inputs.push({ original: input, file, sha256: hash(context.setup.recipe) });
    } else inputs.push(await retainInput(context.project, dir, input, file, records));
  }
  if (!inputs[0].file)
    throw new Error("Use a native Hey configuration module for heyConfig. Codegen only records a digest for credential files.");
  const packages = {};
  for (const name of [
    "@hey-api/openapi-ts",
    "@apidevtools/json-schema-ref-parser",
    "typescript",
    "diff",
  ]) {
    const p = await json(require.resolve(name + "/package.json"));
    packages[name] = p.version;
  }
  const tooling = {
    codegen: "0.1.0",
    // Generated composition targets the SDK 0.3 release line (../../RELEASING.md).
    // This range is acquisition metadata, not a detected installed version or an install gate.
    compositionRuntime: { package: "@agent-data/sdk", range: "~0.3.0" },
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    packages,
    sourceConfigSha256: source.sha256,
    sourceConfigRetainedSha256: source.retainedSha256,
    configurationInputs: inputs,
    locks,
    unresolved: [
      ...inputs.filter((input) => !input.file).map((input) =>
        `Only the digest of ${input.original} was retained. Supply required settings privately through the environment.`),
      "Native config may depend on environment, absolute imports, or undeclared local/dynamic inputs. Retain those with configInputs and preserve the consumer lock; function-source evidence is not closure capture.",
    ],
  };
  await save(path.join(dir, "tooling.json"), tooling);
  return { tooling, configFile: inputs[0].file };
}
export function observations(document) {
  const unresolved = [],
    notices = [];
  function walk(value, pointer) {
    if (!value || typeof value !== "object") return;
    for (const [key, item] of Object.entries(value)) {
      const next =
        pointer + "/" + key.replaceAll("~", "~0").replaceAll("/", "~1");
      if (
        key === "$dynamicRef" ||
        key === "$dynamicAnchor" ||
        next === "/components/pathItems"
      )
        unresolved.push({
          pointer: next,
          reason:
            "oasdiff 1.41.0 documents incomplete OpenAPI 3.1 support for this feature",
          value: item,
        });
      if (key === "deprecated" && item === true)
        notices.push({
          pointer,
          annotation: "deprecated",
          value: item,
          description: value.description,
        });
      if (/^x-.*(deprecat|sunset|migration)/i.test(key))
        notices.push({ pointer: next, annotation: key, value: item });
      walk(item, next);
    }
  }
  walk(document, "");
  return { unresolved, notices };
}

export function httpNotices(records) {
  const notices = [];
  for (const record of records) {
    if (!record?.http) continue;
    for (const [name, value] of Object.entries(record.http.headers)) {
      const header = name.toLowerCase();
      if (!["deprecation", "sunset", "link"].includes(header)) continue;
      notices.push({
        kind: "http-header",
        role: record.role,
        requestedUrl: publicLocation(record.http.requestedUrl),
        url: publicLocation(record.http.url),
        status: record.http.status,
        header,
        value: diagnosticText(value),
      });
    }
  }
  return notices;
}
