import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { archive } from "./archives.mjs";

const sdkArchive = archive("SDK_TARBALL");
const codegenArchive = archive("CODEGEN_TARBALL");
const project = await mkdtemp(path.join(tmpdir(), "agent-data-first-add-"));
const file = (name) => path.join(project, name);
const read = (name) => readFile(file(name), "utf8");
const env = { ...process.env, AGENT_DATA_API_KEY: "" };
function run(command, args, cwd = project, environment = env) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", env: environment });
  if (result.error) throw result.error;
  return result;
}
function success(result) {
  assert.equal(result.status, 0, result.stdout + "\n" + result.stderr);
  return result.stdout;
}
await writeFile(file("package.json"), JSON.stringify({ private: true, type: "module" }));
const install = ["--prefer-offline", "--no-audit", "--no-fund"];
success(run("npm", ["install", ...install, sdkArchive]));
success(run("npm", ["install", ...install, "--save-dev", "--save-exact", codegenArchive]));
const replay = new URL("./replay-source.mjs", import.meta.url);
function codegen(...args) {
  return run("npm", ["exec", "--", "agent-data-codegen", ...args], project, {
    ...env, NODE_OPTIONS: "--import=" + replay.href,
  });
}
const settings = "agent-data.sources.json";
test("install and reinstall leave source setup to the first add, which binds a typed LinkedIn client", async () => {
  const installed = ["node_modules", "package-lock.json", "package.json"];
  assert.deepEqual((await readdir(project)).sort(), installed);
  success(run("npm", ["ci", ...install]));
  assert.deepEqual((await readdir(project)).sort(), installed);

  const output = success(codegen("add", "--handle", "linkedin-com"));
  assert.match(output, /added: linkedin\b/);
  assert.match(output, /https:\/\/api\.agent-data\.dev\/linkedin-com/);
  assert.match(output, /agent-data\.sources\.json/);
  assert.match(output, /hey\.linkedin\.config\.mjs/);
  assert.match(output, /src\/linkedin\/generated/);
  assert.match(output, /src\/linkedin\/index\.ts/);
  const binding = output.split("\n").find((line) => line.startsWith("import "));
  assert.ok(binding, output);
  assert.equal(JSON.parse(await read(settings)).sources.linkedin.requiresAuthentication, true);
  assert.equal(JSON.parse(await read(settings)).checks, undefined);
  await writeFile(file("usage.ts"), `import { AgentData } from '@agent-data/sdk';
${binding}
const linkedin = new AgentData().source(LinkedIn);
for (const method of [linkedin.searchJobs, linkedin.getJobDetails, linkedin.getProfileActivity, linkedin.getProfileDetails]) {
  if (typeof method !== "function") throw new Error("Missing LinkedIn method");
}
`);
  success(run(process.execPath, [
    "node_modules/typescript/bin/tsc", "--strict", "--skipLibCheck", "false",
    "--target", "ES2022", "--module", "NodeNext", "--outDir", "dist", "usage.ts",
    "--allowJs", "--checkJs", "hey.linkedin.config.mjs",
  ]));
  success(run(process.execPath, ["dist/usage.js"]));
  // Fail before dispatch even though the published specification has no security declaration.
  success(run(process.execPath, ["--import", replay.href, "--input-type=module", "-e", `
    import assert from "node:assert/strict";
    import { AgentData } from "@agent-data/sdk";
    import { LinkedIn } from "./dist/src/linkedin/index.js";
    const client = new AgentData().source(LinkedIn);
    await assert.rejects(client.searchJobs({ keywords: "software engineer", location: "Austin, TX" }), /API key is required/);
  `]));
  const regenerated = JSON.parse(success(codegen("generate", "--source", "linkedin", "--json")));
  const selected = JSON.parse(await read(regenerated.retained + "/manifest.json"));
  const first = (await readdir(file(regenerated.retained + "/generations")))
    .find((name) => !regenerated.generation.execution.endsWith(name));
  const initial = JSON.parse(await read(regenerated.retained + "/generations/" + first + "/result.json"));
  assert.deepEqual(regenerated.generation.files, initial.files);
  assert.deepEqual((await read("requests.jsonl")).trim().split("\n").map(JSON.parse),
    [selected.metadata.url, selected.documents[0].url]);
  console.log(project, output);
});

async function workspace() {
  const cwd = await mkdtemp(file("example-"));
  const local = (name) => path.join(cwd, name);
  const invoke = (...args) => run(process.execPath, [
    "--import", replay.href, file("node_modules/@agent-data/codegen/src/cli.mjs"), ...args,
  ], cwd);
  return { cwd, local, invoke };
}

test("invalid commands and incomplete arguments report the next step without changing project state", async () => {
  const { cwd, local, invoke } = await workspace();
  const missing = invoke("generate", "--source", "linkedin");
  const bare = invoke("add");
  assert.deepEqual(await readdir(cwd), []);

  success(invoke("add", "--handle", "linkedin-com"));
  await rename(local(".agent-data"), local("saved-history"));
  const invalid = invoke("unknown", "--source", "linkedin");
  const preview = invoke("preview", "--source", "linkedin");
  const adopt = invoke("adopt", "--source", "linkedin");
  const retained = invoke("import", "--source", "linkedin");
  for (const result of [bare, missing, invalid, preview, adopt, retained])
    assert.equal(result.status, 1, result.stdout);
  assert.match(bare.stderr, /--handle/);
  assert.match(missing.stderr, /agent-data\.sources\.json.*add .*--config/);
  assert.match(invalid.stderr, /--help/);
  assert.match(preview.stderr, /--candidate.*check/);
  assert.match(adopt.stderr, /--candidate.*preview/);
  assert.match(retained.stderr, /--input/);
  await assert.rejects(readdir(local(".agent-data")), { code: "ENOENT" });
});

test("a first add keeps unrelated output intact and offers an explicit alias", async () => {
  const { local, invoke } = await workspace();
  await mkdir(local("src/linkedin/generated"), { recursive: true });
  const unrelated = local("src/linkedin/generated/index.ts");
  await writeFile(unrelated, "export const userOwned = true;\n");
  const result = invoke("add", "--handle", "linkedin-com");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /src\/linkedin\/generated.*--source/);
  assert.equal(await readFile(unrelated, "utf8"), "export const userOwned = true;\n");
  await assert.rejects(readFile(local(settings)), { code: "ENOENT" });
  await assert.rejects(readFile(local("requests.jsonl")), { code: "ENOENT" });
  const added = JSON.parse(success(invoke("add", "--handle", "linkedin-com", "--source", "jobs", "--json")));
  assert.equal(added.source.name, "jobs");
  assert.equal(added.composition.path, "src/jobs/index.ts");
  assert.equal(await readFile(unrelated, "utf8"), "export const userOwned = true;\n");
});

test("repeat add and missing private history preserve the selected client", async () => {
  const { local, invoke } = await workspace();
  success(invoke("add", "--handle", "linkedin-com"));
  const current = await readFile(local(settings));
  const original = await readFile(local("src/linkedin/generated/sdk.gen.ts"));
  const reads = await readFile(local("requests.jsonl"));
  const again = invoke("add", "--handle", "linkedin-com");
  assert.equal(again.status, 1);
  assert.match(again.stderr, /check.*preview.*adopt/);

  // Simulate a checkout with only the committed files.
  await rename(local(".agent-data"), local("saved-history"));
  for (const args of [["generate", "--source", "linkedin"], ["add", "--handle", "linkedin-com"]]) {
    const result = invoke(...args);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /restore.*private.*history/i);
  }
  assert.deepEqual(await readFile(local(settings)), current);
  assert.deepEqual(await readFile(local("src/linkedin/generated/sdk.gen.ts")), original);
  // The authored entry alone also survives a checkout that omits generated files.
  const authored = await readFile(local("src/linkedin/index.ts"));
  await rename(local("src/linkedin/generated"), local("saved-output"));
  const partial = invoke("add", "--handle", "linkedin-com");
  assert.equal(partial.status, 1, partial.stdout);
  assert.match(partial.stderr, /index\.ts.*restore.*private.*history/i);
  assert.deepEqual(await readFile(local("src/linkedin/index.ts")), authored);
  assert.deepEqual(await readFile(local("requests.jsonl")), reads);
  await assert.rejects(readFile(local(".agent-data/sources/linkedin/selected.json")), { code: "ENOENT" });
});

test("a published gateway rejects an explicit authentication conflict before generation", async () => {
  const { local, invoke } = await workspace();
  success(invoke("add", "--handle", "linkedin-com"));
  const config = JSON.parse(await readFile(local(settings)));
  config.sources.custom = {
    ...config.sources.linkedin, output: "src/custom/generated", composition: "src/custom/index.ts",
    requiresAuthentication: false,
  };
  const original = JSON.stringify(config);
  await writeFile(local(settings), original);
  const result = invoke("add", "--handle", "linkedin-com", "--source", "custom");
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /requiresAuthentication.*true/);
  assert.equal(await readFile(local(settings), "utf8"), original);
  await assert.rejects(readdir(local("src/custom")), { code: "ENOENT" });
  await assert.rejects(readFile(local(".agent-data/sources/custom/selected.json")), { code: "ENOENT" });
});

test("the suggested imports for custom .mts and .cts paths compile and bind under NodeNext", async () => {
  const { cwd, local, invoke } = await workspace();
  const added = JSON.parse(success(invoke("add", "--handle", "linkedin-com", "--json")));
  const config = JSON.parse(await readFile(local(settings)));
  for (const [name, directory, extension] of [
    ["esm", ".src/linkedin", "mts"],
    ["commonjs", "team's/src/linkedin", "cts"],
  ]) {
    config.sources[name] = {
      ...config.sources.linkedin, identity: added.source.identity,
      output: `${directory}/.generated`, composition: `${directory}/index.${extension}`,
    };
    await writeFile(local(settings), JSON.stringify(config));
    const source = JSON.parse(success(invoke("add", "--source", name, "--handle", "linkedin-com", "--json")));
    await writeFile(local(`usage.${extension}`), `
      import { AgentData } from '@agent-data/sdk';
      ${source.files.import}
      const client = new AgentData().source(LinkedIn);
      if (typeof client.searchJobs !== "function") throw new Error("Missing LinkedIn method");
    `);
  }
  success(run(process.execPath, [
    file("node_modules/typescript/bin/tsc"), "--strict", "--skipLibCheck", "false",
    "--target", "ES2022", "--module", "NodeNext", "--outDir", "dist", "usage.mts", "usage.cts",
  ], cwd));
  for (const usage of ["dist/usage.mjs", "dist/usage.cjs"])
    success(run(process.execPath, [usage], cwd));
});

test("invalid project settings survive add and a corrected source can retry", async () => {
  const { local, invoke } = await workspace();
  const invalid = JSON.stringify({ sources: [] });
  await writeFile(local(settings), invalid);
  const result = invoke("add", "--handle", "linkedin-com");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /sources.*object/i);
  assert.equal(await readFile(local(settings), "utf8"), invalid);
  await assert.rejects(readFile(local("requests.jsonl")), { code: "ENOENT" });
  await writeFile(local(settings), JSON.stringify({ sources: {} }));
  success(invoke("add", "--handle", "linkedin-com"));
});

test("extending an explicit Job Postings import respects its paths, module and checks", async () => {
  const { local, invoke } = await workspace();
  const fixture = (name) => fileURLToPath(new URL("./fixtures/" + name, import.meta.url));
  const { catalog } = JSON.parse(await readFile(fixture("job-postings-provenance.json"))).versions.before;
  const jobs = {
    identity: { listingId: catalog.id, baseUrl: catalog.api.base_url },
    requiresAuthentication: true, exportName: "JobPostings", heyConfig: "custom.mjs",
    output: "src/postings/generated", composition: "src/postings/index.ts",
  };
  const module = `export default {
    output: { importFileExtension: ".js" },
    plugins: ["@hey-api/typescript", { name: "@hey-api/client-fetch", throwOnError: true },
      { name: "@hey-api/sdk", paramsStructure: "flat", operations: { strategy: "single", containerName: "JobPostings" } }],
  };`;
  const config = { sources: { jobs }, checks: [[process.execPath, "--version"]] };
  await writeFile(local(jobs.heyConfig), module);
  await writeFile(local(settings), JSON.stringify(config));
  success(invoke("import", "--source", "jobs", "--input", fixture("job-postings-before.json")));
  const authored = await readFile(local(jobs.composition), "utf8") + "\n// Maintainer's edit.\n";
  await writeFile(local(jobs.composition), authored);
  const existing = await readFile(local("src/postings/generated/sdk.gen.ts"));

  // An existing project's output may not yet have been generated.
  const reserved = { ...jobs, output: "src/linkedin", composition: "src/reserved.ts" };
  await writeFile(local(settings), JSON.stringify({ ...config, sources: { jobs, reserved } }));
  const collision = invoke("add", "--handle", "linkedin-com");
  assert.equal(collision.status, 1);
  assert.match(collision.stderr, /reserved.*--source/);
  success(invoke("add", "--handle", "linkedin-com", "--source", "network"));
  const saved = JSON.parse(await readFile(local(settings)));
  assert.deepEqual(saved.sources.jobs, jobs);
  assert.deepEqual(saved.sources.reserved, reserved);
  assert.equal(saved.sources.network.exportName, "LinkedIn");
  assert.deepEqual(saved.checks, config.checks);
  assert.equal(await readFile(local(jobs.heyConfig), "utf8"), module);
  assert.equal(await readFile(local(jobs.composition), "utf8"), authored);
  assert.deepEqual(await readFile(local("src/postings/generated/sdk.gen.ts")), existing);

  // A checkout may include only an authored entry and its explicit identity.
  await rename(local(".agent-data"), local("saved-history"));
  await rename(local(jobs.output), local("saved-output"));
  const before = await readFile(local("requests.jsonl"), "utf8");
  const wrong = invoke("add", "--handle", "linkedin-com", "--source", "jobs");
  assert.equal(wrong.status, 1, wrong.stdout);
  assert.match(wrong.stderr, /identity.*restore.*private.*history.*--source/i);
  const metadata = JSON.parse(await readFile(fixture("linkedin-metadata.json")));
  assert.equal(await readFile(local("requests.jsonl"), "utf8"), before + JSON.stringify(metadata.url) + "\n");
  await assert.rejects(readdir(local(jobs.output)), { code: "ENOENT" });
  await assert.rejects(readFile(local(".agent-data/sources/jobs/selected.json")), { code: "ENOENT" });
  assert.equal(await readFile(local(jobs.composition), "utf8"), authored);
  assert.deepEqual(JSON.parse(await readFile(local(settings))), saved);
});

test("fresh settings work with a private state directory outside the project", async () => {
  const { local, invoke } = await workspace();
  const stateDir = await mkdtemp(path.join(tmpdir(), "agent-data-history-"));
  await writeFile(local(settings), JSON.stringify({ stateDir }));
  const added = JSON.parse(success(invoke("add", "--handle", "linkedin-com", "--source", "..", "--json")));
  assert.equal(added.source.name, "..");
  assert.equal(path.resolve(local(added.retained)).startsWith(path.join(stateDir, "sources") + path.sep), true);
  assert.equal(added.composition.path, "src/source/index.ts");
  const regenerated = JSON.parse(success(invoke("generate", "--source", "..", "--json")));
  assert.deepEqual(regenerated.generation.files, added.generation.files);
});
