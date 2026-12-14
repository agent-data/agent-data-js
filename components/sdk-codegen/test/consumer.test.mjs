import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdtemp,
  readFile,
  writeFile,
  mkdir,
  readdir,
  rename,
  copyFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { createHash } from "node:crypto";
import { archive } from "./archives.mjs";

const sdkArchive = archive("SDK_TARBALL");
const codegenArchive = archive("CODEGEN_TARBALL");
const fixture = fileURLToPath(new URL("./fixtures/", import.meta.url));
const project = await mkdtemp(path.join(tmpdir(), "apt385-consumer-"));
function run(command, args, cwd = project) {
  return spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    env: { ...process.env, AGENT_DATA_API_KEY: "" },
  });
}
function success(result) {
  assert.equal(result.status, 0, result.stdout + "\n" + result.stderr);
  return result.stdout;
}
await writeFile(
  path.join(project, "package.json"),
  JSON.stringify({
    private: true,
    type: "module",
    scripts: { typecheck: "tsc --noEmit -p tsconfig.json" },
  }),
);
success(
  run("npm", [
    "install",
    "--prefer-offline",
    "--ignore-scripts",
    "--no-audit",
    "--no-fund",
    codegenArchive,
    ...(process.env.CODEGEN_NATIVE_TARBALL ? [archive("CODEGEN_NATIVE_TARBALL")] : []),
    sdkArchive,
  ]),
);
const cli = path.join(project, "node_modules/@agent-data/codegen/src/cli.mjs");
const linkedInReplay = new URL("./replay-source.mjs", import.meta.url).href;
const linkedInModule = `import {defineConfig} from '@agent-data/codegen';
export default defineConfig({output:{importFileExtension:'.js'},plugins:['@hey-api/typescript',{name:'@hey-api/client-fetch',throwOnError:true},{name:'@hey-api/sdk',paramsStructure:'flat',operations:{strategy:'single',containerName:'LinkedIn'}}]});`;
const linkedInSource = {
  heyConfig: "hey.config.mjs",
  exportName: "LinkedIn",
  requiresAuthentication: true,
  output: "src/linkedin/generated",
  composition: "src/linkedin/index.ts",
};
await writeFile(path.join(project, "hey.config.mjs"), linkedInModule);
await writeFile(
  path.join(project, "agent-data.sources.json"),
  JSON.stringify({ sources: { linkedin: linkedInSource } }, null, 2),
);
function cliRun(command, ...args) {
  return run(process.execPath, [
    "--import",
    linkedInReplay,
    cli,
    command,
    "--source",
    "linkedin",
    "--json",
    ...args,
  ]);
}
async function files(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return Promise.all(
    entries
      .filter((x) => x.isFile())
      .map(async (x) => [
        path.relative(dir, path.join(x.parentPath, x.name)),
        createHash("sha256")
          .update(await readFile(path.join(x.parentPath, x.name)))
          .digest("hex"),
      ]),
  );
}
test("installed native configuration compiles strictly without generator-owned paths or framework dependencies", () => {
  success(run(process.execPath, [
    path.join(project, "node_modules/typescript/bin/tsc"),
    "--noEmit", "--strict", "--skipLibCheck", "false", "--allowJs", "--checkJs",
    "--target", "ES2022", "--module", "NodeNext", "--moduleResolution", "NodeNext",
    "hey.config.mjs",
  ]));
});

test("installed helper preserves native configuration forms and contextual callback types", async () => {
  const original = await readFile(path.join(project, "hey.config.mjs"), "utf8");
  const body = original.match(/export default defineConfig\(([\s\S]*)\);/)[1];
  await writeFile(path.join(project, "config-forms.mts"), `import {defineConfig} from '@agent-data/codegen';
await defineConfig(${body});
await defineConfig([${body}] as const);
await defineConfig(() => (${body} as const));
await defineConfig(async () => (${body} as const));
await defineConfig(() => [${body}] as const);
await defineConfig(async () => [${body}] as const);
await defineConfig({input:'./retained.json',output:'./generated'});
await defineConfig({output:[{importFileExtension:'.js'},'./generated']});
await defineConfig({plugins:[{name:'@hey-api/sdk',operations:{containerName:name=>name.toUpperCase()}}]});
`);
  const compiler = path.join(project, "node_modules/typescript/bin/tsc");
  const args = ["--noEmit", "--strict", "--skipLibCheck", "false", "--target", "ES2022", "--module", "NodeNext", "--moduleResolution", "NodeNext"];
  success(run(process.execPath, [compiler, ...args, "config-forms.mts"]));
  const graph = success(run(process.execPath, [compiler, ...args, "--listFilesOnly", "config-forms.mts"]));
  assert.doesNotMatch(graph, /node_modules\/(?:@angular|nuxt|vue|axios|ofetch|ky)\//);
  await writeFile(path.join(project, "config-runtime.mjs"), `import assert from 'node:assert/strict';
import {defineConfig} from '@agent-data/codegen';
import selected from './hey.config.mjs';
const config=await selected;
const array=[config];
let calls=0;
for (const value of [config,array]) {
  assert.equal(await defineConfig(value),value);
  assert.equal(await defineConfig(()=>{calls++;return value;}),value);
  assert.equal(await defineConfig(async()=>{calls++;return value;}),value);
}
assert.equal(calls,4);
`);
  success(run(process.execPath, ["config-runtime.mjs"]));
});

test("installed native declaration entries retain one plugin and DSL type owner", async () => {
  // Put the probe beside the installed helper so ordinary package resolution uses
  // its bundled native producer, rather than a second unpatched upstream package.
  const nativeConsumer = path.dirname(path.dirname(cli));
  const native = `import {defineConfig, definePluginConfig, type DefinePlugin, type Plugin, type TsDsl} from '@hey-api/openapi-ts';
import type {PluginInstanceTypes} from '@hey-api/shared';
type CustomConfig = Plugin.Name<'linkedin-custom'> & Plugin.Hooks & {transform?: (name:string)=>string};
type CustomPlugin = DefinePlugin<CustomConfig>;
declare module '@hey-api/shared' {interface PluginConfigMap {'linkedin-custom':CustomPlugin['Types'];}}
const plugin: CustomPlugin['Config'] = {name:'linkedin-custom',config:{},handler:()=>{}};
const defineCustom = definePluginConfig(plugin);
declare const rootNode: TsDsl;
const contextNode: PluginInstanceTypes['Node'] = rootNode;
const sameNode: TsDsl = contextNode;
await defineConfig({input:'./retained.json',output:'./generated',plugins:[defineCustom({transform:name=>name.toUpperCase()})]});
`;
  const wrapper = "import {defineConfig as defineCodegen} from '@agent-data/codegen';\n";
  const useWrapper = "await defineCodegen({plugins:[defineCustom({transform:name=>name.toUpperCase()})]});\n";
  const compiler = path.join(project, "node_modules/typescript/bin/tsc");
  const args = ["--noEmit", "--strict", "--skipLibCheck", "false", "--target", "ES2022", "--module", "NodeNext", "--moduleResolution", "NodeNext"];
  const diagnostics = [];
  for (const [name, body] of [["native-root.mts", native], ["native-root-first.mts", native + wrapper + useWrapper], ["native-config-first.mts", wrapper + native + useWrapper]]) {
    const input = path.join(nativeConsumer, name);
    await writeFile(input, body);
    const result = run(process.execPath, [compiler, ...args, input]);
    assert.doesNotMatch(result.stdout, /TS2717|native-(?:root|root-first|config-first)\.mts\(/);
    diagnostics.push({status:result.status, stdout:result.stdout, stderr:result.stderr});
  }
  // The root still exposes upstream framework declarations. Config must add no
  // errors or nominal-identity conflicts to that native-only baseline.
  assert.deepEqual(diagnostics[1], diagnostics[0]);
  assert.deepEqual(diagnostics[2], diagnostics[0]);
});

test("installed configuration rejects native option and value mistakes without declaration errors", async () => {
  const original = await readFile(path.join(project, "hey.config.mjs"), "utf8");
  const cases = [
    ["config-option.mts", original.replace("throwOnError:true", "throwOnErorr:true"), /throwOnErorr/],
    ["config-value.mts", original.replace("paramsStructure:'flat'", "paramsStructure:'flattened'"), /flattened/],
    ["config-callback.mts", "import {defineConfig} from '@agent-data/codegen'; export default defineConfig({plugins:[{name:'@hey-api/sdk',operations:{containerName:name=>name.toFixed(2)}}]});", /Property 'toFixed' does not exist on type 'string'/],
  ];
  for (const [file, input, diagnostic] of cases) {
    await writeFile(path.join(project, file), input);
    const result = run(process.execPath, [path.join(project, "node_modules/typescript/bin/tsc"), "--noEmit", "--strict", "--skipLibCheck", "false", "--target", "ES2022", "--module", "NodeNext", "--moduleResolution", "NodeNext", file]);
    assert.equal(result.status, 2, result.stdout + result.stderr);
    assert.match(result.stdout, diagnostic);
    assert.doesNotMatch(result.stdout, /node_modules\/.*error TS/);
  }
});

test("installed source add retains real handle inputs and regeneration preserves native output and authored composition", async () => {
  const added = JSON.parse(success(cliRun("add", "--handle", "linkedin-com")));
  assert.equal(added.status, "added");
  assert.equal(
    added.source.identity.listingId,
    "100f6972-a040-4884-9028-6267ab22c30a",
  );
  assert.equal(added.source.identity.handle, "linkedin-com");
  const input = JSON.parse(
    await readFile(path.join(project, added.retained, "manifest.json"), "utf8"),
  );
  const provenance = JSON.parse(
    await readFile(path.join(fixture, "linkedin-provenance.json"), "utf8"),
  );
  assert.equal(
    input.documents.find((x) => x.role === "root").sha256,
    provenance.files["linkedin-spec.json"].bodySha256,
  );
  const generated = path.join(project, "src/linkedin/generated");
  // This SHA-256 is the exact upstream Hey API 0.99.0 MIT text, not the package's own copy.
  assert.equal(
    createHash("sha256").update(await readFile(path.join(generated, "LICENSE.hey-api"))).digest("hex"),
    "7354457f471fda3d2ef7ae7b7dc758c98a57054875ccc1e211b950646b03bf10",
  );
  const before = await files(generated);
  const acquisition = await readFile(path.join(project, added.retained, "tooling.json"));
  assert.deepEqual(JSON.parse(acquisition).compositionRuntime, {
    package: "@agent-data/sdk", range: "~0.3.0",
  });
  const authored = path.join(project, "src/linkedin/index.ts");
  await writeFile(
    authored,
    (await readFile(authored, "utf8")) + "\n// Consumer-owned composition.\n",
  );
  const reg = JSON.parse(success(cliRun("generate")));
  assert.equal(reg.status, "generated");
  assert.equal(reg.generation.status, "generated");
  assert.notEqual(reg.generation.execution, added.generation.execution);
  const execution = JSON.parse(await readFile(path.join(project, reg.generation.execution, "tooling.json"), "utf8"));
  assert.equal(execution.node.version, process.version);
  assert.equal(execution.packages["@hey-api/openapi-ts"].version, "0.99.0");
  assert.equal(execution.codegen.version, "0.1.0");
  assert.deepEqual(await readFile(path.join(project, added.retained, "tooling.json")), acquisition);
  assert.deepEqual(await files(path.join(project, added.generation.execution, "generated")), before);
  assert.deepEqual(await files(generated), before);
  assert.match(await readFile(authored, "utf8"), /Consumer-owned composition/);
  assert.equal(
    (await readFile(path.join(project, "requests.jsonl"), "utf8"))
      .trim()
      .split("\n").length,
    2,
  );
  console.log(
    "consumer evidence",
    JSON.stringify({
      project,
      identity: added.source.identity,
      retained: added.retained,
      regenerated: reg.status,
    }),
  );
});

test("unchanged checks report no notices for the retained LinkedIn responses", async () => {
  const checked = JSON.parse(success(cliRun("check", "--handle", "linkedin-com")));
  assert.equal(checked.status, "unchanged");
  assert.deepEqual(checked.notices, []);
  const readable = success(run(process.execPath, ["--import", linkedInReplay, cli, "check", "--source", "linkedin", "--handle", "linkedin-com"]));
  assert.match(readable, /unchanged: linkedin/);
  assert.doesNotMatch(readable, /Published (notice|HTTP)/);
});

test("a failed regeneration retains its own attempt and preserves the previous successful output and evidence", async () => {
  const configPath = path.join(project, "agent-data.sources.json");
  const config = JSON.parse(await readFile(configPath, "utf8"));
  config.sources.attempts = { ...config.sources.linkedin, heyConfig: "attempts.config.mjs", output: "src/attempts/generated", composition: "src/attempts/index.ts" };
  await writeFile(configPath, JSON.stringify(config));
  await writeFile(path.join(project, "attempts.config.mjs"), `if (process.env.APT380_CONFIG_FAILURE === '1') throw new Error('Caller requested native config failure');\n` + await readFile(path.join(project, "hey.config.mjs"), "utf8"));
  const call = (command, ...args) => run(process.execPath, ["--import", linkedInReplay, cli, command, "--source", "attempts", "--json", ...args]);
  const added = JSON.parse(success(call("add", "--handle", "linkedin-com")));
  const evidence = await files(path.join(project, added.generation.execution));
  const selected = await files(path.join(project, added.retained, "generated"));
  const output = await files(path.join(project, "src/attempts/generated"));
  const pointer = await readFile(path.join(project, added.retained, "current-generation.json"));
  const oldValue = process.env.APT380_CONFIG_FAILURE;
  let failed;
  try {
    process.env.APT380_CONFIG_FAILURE = "1";
    failed = call("generate");
  } finally {
    if (oldValue === undefined) delete process.env.APT380_CONFIG_FAILURE;
    else process.env.APT380_CONFIG_FAILURE = oldValue;
  }
  assert.equal(failed.status, 1);
  const report = JSON.parse(failed.stderr);
  const last = JSON.parse(await readFile(path.join(project, added.retained, "last-generation.json"), "utf8"));
  assert.equal(last.status, "failed");
  assert.equal(last.execution, report.error.evidence.execution);
  assert.notEqual(last.execution, added.generation.execution);
  assert.match(await readFile(report.error.process.stderr, "utf8"), /Caller requested native config failure/);
  assert.deepEqual(await readFile(path.join(project, added.retained, "current-generation.json")), pointer);
  assert.deepEqual(await files(path.join(project, added.generation.execution)), evidence);
  assert.deepEqual(await files(path.join(project, added.retained, "generated")), selected);
  assert.deepEqual(await files(path.join(project, "src/attempts/generated")), output);
});

test("retained real history is checked, separately previewed and adopted without refetching a different contract", async () => {
  const requestsBefore = await readFile(path.join(project, "requests.jsonl"), "utf8");
  const config = JSON.parse(
    await readFile(path.join(project, "agent-data.sources.json"), "utf8"),
  );
  config.sources.jobs = {
    heyConfig: "jobs.config.mjs",
    exportName: "JobPostings",
    requiresAuthentication: true,
    output: "src/jobs/generated",
    composition: "src/jobs/index.ts",
    identity: {
      listingId: "f9a6ec16-0bfd-44d8-b3ee-073776745ee7",
      baseUrl: "https://i2ovik0sjj.execute-api.us-east-2.amazonaws.com/prod",
    },
  };
  config.checks = [
    [
      process.execPath,
      "node_modules/typescript/bin/tsc",
      "--noEmit",
      "-p",
      "tsconfig.json",
    ],
  ];
  await writeFile(
    path.join(project, "agent-data.sources.json"),
    JSON.stringify(config, null, 2),
  );
  await writeFile(
    path.join(project, "jobs.config.mjs"),
    (await readFile(path.join(project, "hey.config.mjs"), "utf8")).replace(
      "containerName:'LinkedIn'",
      "containerName:'JobPostings'",
    ),
  );
  await writeFile(
    path.join(project, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: { target: "ES2022", module: "NodeNext", strict: true },
      include: ["src/jobs/**/*.ts", "usage.ts"],
    }),
  );
  await writeFile(
    path.join(project, "usage.ts"),
    "import {AgentData} from '@agent-data/sdk';\nimport {JobPostings} from './src/jobs/index.js';\nconst client=new AgentData().source(JobPostings);\nconst detail=client.getPostingDetailV1PostingsPostingIdGet;\nvoid detail;\n",
  );
  const call = (command, ...args) =>
    run(process.execPath, [
      "--import",
      linkedInReplay,
      cli,
      command,
      "--source",
      "jobs",
      "--json",
      ...args,
    ]);
  const baseline = JSON.parse(
    success(
      call("import", "--input", path.join(fixture, "job-postings-before.json")),
    ),
  );
  assert.equal(baseline.source.identity.handle, undefined);
  const before = await files(path.join(project, "src/jobs/generated"));
  const checked = JSON.parse(
    success(
      call("check", "--input", path.join(fixture, "job-postings-after.json")),
    ),
  );
  assert.equal(checked.status, "changed");
  assert.deepEqual(
    await files(path.join(project, "src/jobs/generated")),
    before,
  );
  const preview = JSON.parse(
    success(call("preview", "--candidate", checked.candidate)),
  );
  assert.ok(preview.projectChecks.workspace.logicalBytes > 0);
  await assert.rejects(
    readFile(path.join(preview.projectChecks.workspace.path, "package.json")),
    { code: "ENOENT" },
  );
  assert.equal(preview.semantic.status, "analyzed");
  assert.equal(preview.semantic.findings.length, 2);
  assert.deepEqual(
    preview.semantic.findings.map((x) => x.id),
    ["response-non-success-status-added", "response-non-success-status-added"],
  );
  assert.equal(preview.typescript.status, "changed");
  assert.match(
    await readFile(path.join(project, preview.typescript.diff), "utf8"),
    /404: ErrorResponse/,
  );
  assert.deepEqual(
    await files(path.join(project, "src/jobs/generated")),
    before,
  );
  const inspected = await files(
    path.join(project, preview.retained, "generated"),
  );
  const adopted = JSON.parse(
    success(call("adopt", "--candidate", checked.candidate)),
  );
  assert.equal(adopted.status, "adopted");
  assert.equal(adopted.projectChecks[0].code, 0);
  assert.deepEqual(
    await files(path.join(project, "src/jobs/generated")),
    inspected,
  );
  assert.equal(
    await readFile(path.join(project, "requests.jsonl"), "utf8"),
    requestsBefore,
  );
  console.log(
    "real history evidence",
    JSON.stringify({
      project,
      checked,
      semanticFindings: preview.semantic.findings.map((x) => ({
        id: x.id,
        level: x.level,
        operation: x.operation,
        path: x.path,
      })),
      declarationChanges: preview.typescript.changes,
      projectChecks: adopted.projectCheckStatus,
    }),
  );
});

test("a relocated genuine root input changes the input identity without claiming a semantic contract change", async () => {
  const configPath = path.join(project, "agent-data.sources.json");
  const config = JSON.parse(await readFile(configPath, "utf8"));
  config.sources.rootIdentity = {
    heyConfig: "hey.config.mjs", exportName: "LinkedIn", requiresAuthentication: true,
    output: "src/root-identity/generated", composition: "src/root-identity/index.ts",
    identity: { listingId: "f9a6ec16-0bfd-44d8-b3ee-073776745ee7", baseUrl: "https://i2ovik0sjj.execute-api.us-east-2.amazonaws.com/prod" },
  };
  await writeFile(configPath, JSON.stringify(config));
  const call = (command, ...args) => run(process.execPath, [cli, command, "--source", "rootIdentity", "--json", ...args]);
  const original = path.join(fixture, "job-postings-after.json");
  const copy = path.join(project, "retained-job-postings.json");
  await copyFile(original, copy);
  const added = JSON.parse(success(call("import", "--input", original)));
  const checked = JSON.parse(success(call("check", "--input", copy)));
  assert.equal(checked.status, "changed");
  assert.equal(checked.contractChanged, true);
  assert.equal(checked.inputComparison.status, "changed");
  const preview = JSON.parse(success(call("preview", "--candidate", checked.candidate)));
  assert.deepEqual(preview.semantic.findings, []);
  assert.equal(preview.typescript.status, "unchanged");
  assert.deepEqual(await files(path.join(project, added.retained, "generated")), await files(path.join(project, preview.retained, "generated")));
});

test("unchanged and unavailable checks stay distinct, and project compilation failures remain actionable", async () => {
  const call = (command, ...args) =>
    run(process.execPath, [
      "--import",
      linkedInReplay,
      cli,
      command,
      "--source",
      "jobs",
      "--json",
      ...args,
    ]);
  const unchanged = JSON.parse(
    success(
      call("check", "--input", path.join(fixture, "job-postings-after.json")),
    ),
  );
  assert.equal(unchanged.status, "unchanged");
  const unavailable = call(
    "check",
    "--input",
    path.join(project, "not-present.json"),
  );
  assert.equal(unavailable.status, 1);
  assert.equal(JSON.parse(unavailable.stdout).status, "unavailable");
  await writeFile(
    path.join(project, "usage.ts"),
    "import {JobPostings} from './src/jobs/generated/sdk.gen.js';\nconst client=new JobPostings();\nclient.thisMethodDoesNotExist();\n",
  );
  const failed = call("preview", "--candidate", unchanged.candidate);
  assert.equal(failed.status, 1);
  const report = JSON.parse(failed.stdout);
  assert.equal(report.semantic.status, "analyzed");
  assert.deepEqual(report.semantic.findings, []);
  assert.equal(report.projectChecks.status, "failed");
  assert.match(
    await readFile(report.projectChecks.results[0].stdout, "utf8"),
    /thisMethodDoesNotExist/,
  );
  const output = await files(path.join(project, "src/jobs/generated"));
  // A caller may inspect unknown/failed analysis and explicitly adopt; compiler checks are evidence, not a newly invented policy gate.
  const adopted = call("adopt", "--candidate", unchanged.candidate);
  assert.equal(adopted.status, 1);
  assert.equal(JSON.parse(adopted.stdout).status, "adopted");
  assert.deepEqual(
    await files(path.join(project, "src/jobs/generated")),
    output,
  );
});

test("an ordinary native config module keeps documented functions and local config inputs", async () => {
  const config = JSON.parse(
    await readFile(path.join(project, "agent-data.sources.json"), "utf8"),
  );
  config.sources.linkedin.configInputs = ["name.mjs"];
  await writeFile(
    path.join(project, "name.mjs"),
    "export const generatedName='LinkedIn';\n",
  );
  await writeFile(
    path.join(project, "hey.config.mjs"),
    `import {defineConfig} from '@agent-data/codegen';\nimport {generatedName} from './name.mjs';\nexport default defineConfig({output:{importFileExtension:'.js'},plugins:['@hey-api/typescript',{name:'@hey-api/client-fetch',throwOnError:true},{name:'@hey-api/sdk',paramsStructure:'flat',operations:{strategy:'single',containerName:()=>generatedName}}]});`,
  );
  await writeFile(
    path.join(project, "agent-data.sources.json"),
    JSON.stringify(config),
  );
  const checked = JSON.parse(
    success(cliRun("check", "--handle", "linkedin-com")),
  );
  assert.equal(checked.status, "changed");
  assert.equal(checked.configurationChanged, true);
  const preview = cliRun("preview", "--candidate", checked.candidate);
  const report = JSON.parse(preview.stdout);
  assert.equal(
    report.generation.status,
    "generated",
    preview.stderr + "\n" + preview.stdout,
  );
  // The native module's output succeeds even though the independent consumer check currently has an intentional invalid call.
  assert.match(
    await readFile(
      path.join(project, report.retained, "generated/sdk.gen.ts"),
      "utf8",
    ),
    /export class LinkedIn/,
  );
  const effective = await readFile(
    path.join(project, report.generation.execution, "effective-hey-config.json"),
    "utf8",
  );
  assert.match(effective, /functionSource/);
});

test("generation failures preserve independent semantic analysis and leave selected files intact", async () => {
  await writeFile(
    path.join(project, "hey.config.mjs"),
    "export default { this is not valid JavaScript };\n",
  );
  const checked = JSON.parse(
    success(cliRun("check", "--handle", "linkedin-com")),
  );
  const before = await files(path.join(project, "src/linkedin/generated"));
  const failed = cliRun("preview", "--candidate", checked.candidate);
  assert.equal(failed.status, 1);
  const report = JSON.parse(failed.stdout);
  assert.equal(report.generation.status, "failed");
  assert.equal(report.semantic.status, "analyzed");
  assert.equal(report.typescript.status, "unavailable");
  assert.match(
    await readFile(report.generation.error.process.stderr, "utf8"),
    /SyntaxError|ParseError|Unexpected/,
  );
  assert.deepEqual(
    await files(path.join(project, "src/linkedin/generated")),
    before,
  );
});

test("an omitted optional comparator reports unavailable without disguising it as an empty semantic result", async () => {
  const config = JSON.parse(
    await readFile(path.join(project, "agent-data.sources.json"), "utf8"),
  );
  const call = (command, ...args) =>
    run(process.execPath, [
      "--import",
      linkedInReplay,
      cli,
      command,
      "--source",
      "jobs",
      "--json",
      ...args,
    ]);
  const checked = JSON.parse(
    success(
      call("check", "--input", path.join(fixture, "job-postings-after.json")),
    ),
  );
  const target =
    process.platform === "darwin"
      ? "darwin"
      : `${process.platform}-${process.arch}`;
  const binaryPackage = path.join(
    project,
    "node_modules/@agent-data/oasdiff-" + target,
  );
  await rename(binaryPackage, binaryPackage + "-absent");
  try {
    const result = call("preview", "--candidate", checked.candidate);
    assert.equal(result.status, 1);
    const report = JSON.parse(result.stdout);
    assert.equal(report.semantic.status, "unavailable");
    assert.equal(report.semantic.findings, undefined);
    assert.match(
      report.semantic.error.message,
      /optional native package.*missing/,
    );
    assert.equal(report.typescript.status, "unchanged");
  } finally {
    await rename(binaryPackage + "-absent", binaryPackage);
  }
});

test("installed source generation identifies Yarn settings without retaining registry credentials", async () => {
  const cwd = await mkdtemp(path.join(project, "private-config-"));
  const marker = "harmless-registry-setting-for-testing";
  const yarn = `nodeLinker: node-modules\nnpmAuthToken: "${marker}"\n`;
  await writeFile(path.join(cwd, ".yarnrc.yml"), yarn);
  await writeFile(path.join(cwd, "package.json"), JSON.stringify({
    private: true, type: "module", homepage: `https://reader:${marker}@example.invalid/`,
  }));
  await writeFile(path.join(cwd, "check.mjs"), `
    import { readFileSync } from "node:fs";
    const settings = readFileSync(".yarnrc.yml", "utf8");
    const value = process.argv[3];
    if (!settings.includes(value)) throw new Error("Check did not receive the original setting");
    process.stdout.write("Checked settings\\n" + settings);
    const config = readFileSync("agent-data.sources.json", "utf8");
    process.stdout.write(config + "\\n");
    process.stdout.write(JSON.stringify(JSON.parse(config), null, 2));
    process.stderr.write("Authorization: Bearer " + value + "\\n" + process.argv[4]);
  `);
  const { catalog } = JSON.parse(
    await readFile(path.join(fixture, "job-postings-provenance.json"), "utf8"),
  ).versions.before;
  const specUrl = catalog.api.spec_url + "?version=1&X-Amz-Signature=" + marker;
  await writeFile(path.join(cwd, "agent-data.sources.json"), JSON.stringify({
    checks: [[process.execPath, "check.mjs", "--npmAuthToken", marker, specUrl]],
    sources: { jobs: {
      heyConfig: "jobs.config.mjs",
      configInputs: [".yarnrc.yml", "agent-data.sources.json", "package.json"],
      exportName: "JobPostings",
      requiresAuthentication: true,
      output: "src/jobs/generated",
      composition: "src/jobs/index.ts",
      identity: {
        listingId: catalog.id,
        // WHATWG URL parsing accepts leading whitespace before credentials.
        baseUrl: " " + catalog.api.base_url.replace("://", `://reader:${marker}@`) + "?api_key=" + marker,
        specUrl,
      },
      headers: { Authorization: "Bearer " + marker },
      npmAuthToken: marker,
    } },
  }));
  await writeFile(path.join(cwd, "jobs.config.mjs"), `
    import { defineConfig } from "@agent-data/codegen";
    export default defineConfig({
      output: { importFileExtension: ".js" },
      plugins: ["@hey-api/typescript", "@hey-api/client-fetch",
        { name: "@hey-api/sdk", operations: { strategy: "single", containerName: "JobPostings" } }],
    });
  `);
  function call(command, ...args) {
    const result = run(process.execPath, [
      cli, command, "--source", "jobs", "--json", ...args,
    ], cwd);
    assert.ok(!(result.stdout + result.stderr).includes(marker));
    return JSON.parse(success(result));
  }
  for (const flags of [[], ["--json"]]) {
    const missing = run(process.execPath, [cli, "import", "--source", specUrl, "--input", path.join(fixture, "job-postings-before.json"), ...flags], cwd);
    assert.equal(missing.status, 1);
    assert.ok(!(missing.stdout + missing.stderr).includes(marker));
    assert.match(missing.stderr, /version=1/);
  }
  const added = call("import", "--input", path.join(fixture, "job-postings-before.json"));
  async function verifyDeclaredInputs(dir) {
    const read = (file) => readFile(path.join(cwd, dir, file));
    const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
    const tooling = JSON.parse(await read("tooling.json"));
    for (const input of tooling.configurationInputs) {
      const original = await readFile(path.join(cwd, input.original));
      assert.equal(input.sha256, digest(original));
      if (input.original === ".yarnrc.yml") {
        assert.equal(input.file, undefined);
        continue;
      }
      const copy = await read(input.file);
      assert.ok(!copy.includes(marker), input.original);
      if (input.original === "jobs.config.mjs") {
        assert.deepEqual(copy, original);
        continue;
      }
      const canonical = input.original === "package.json"
        ? tooling.locks.find((item) => item.original.endsWith("package.json")).file
        : "source-config.json";
      assert.deepEqual(copy, await read(canonical));
      assert.equal(input.retainedSha256, digest(copy));
    }
  }
  await verifyDeclaredInputs(added.retained);
  const generated = call("generate");
  assert.deepEqual(generated.generation.files, added.generation.files);
  const checked = call("check", "--input", path.join(fixture, "job-postings-after.json"));
  assert.equal(checked.configurationChanged, false);
  await verifyDeclaredInputs(checked.retained);
  const preview = call("preview", "--candidate", checked.candidate);
  assert.equal(preview.projectChecks.status, "passed");
  const check = preview.projectChecks.results[0];
  const stdout = await readFile(check.stdout, "utf8");
  assert.match(stdout, /Checked settings/);
  assert.ok(!stdout.includes(marker));
  const formatted = stdout.slice(stdout.indexOf("{\n"));
  const [command] = JSON.parse(formatted).checks;
  assert.deepEqual(command.slice(0, 3), [process.execPath, "check.mjs", "--npmAuthToken"]);
  assert.match(formatted, /\n      "check\.mjs",\n      "--npmAuthToken",\n/);
  assert.match(stdout, /version=1/);
  assert.match(await readFile(check.stderr, "utf8"), /version=1/);
  // Retain the same inspected project in a second workspace. A changed check
  // must not run there and must not prevent adoption of the inspected files.
  const { cp } = await import("node:fs/promises");
  const other = await mkdtemp(path.join(project, "changed-check-"));
  await cp(cwd, other, { recursive: true });
  const configPath = path.join(other, "agent-data.sources.json");
  const updated = JSON.parse(await readFile(configPath));
  updated.checks = [[process.execPath, "--version"]];
  await writeFile(configPath, JSON.stringify(updated));
  const changed = run(process.execPath, [
    cli, "adopt", "--source", "jobs", "--candidate", checked.candidate, "--json",
  ], other);
  assert.equal(changed.status, 1);
  assert.ok(!(changed.stdout + changed.stderr).includes(marker));
  const failure = JSON.parse(changed.stdout);
  assert.equal(failure.status, "adopted");
  assert.equal(failure.projectCheckStatus, "failed");
  assert.match(failure.projectChecks[0].error.message, /without running project checks/);

  const adopted = call("adopt", "--candidate", checked.candidate);
  assert.equal(adopted.projectCheckStatus, "passed");
  assert.match(added.source.identity.specUrl, /version=1/);
  assert.equal(added.source.identity.baseUrl, catalog.api.base_url);
  assert.ok(added.unresolved.some((item) => item.pointer === "identity.baseUrl"));
  for (const dir of [".agent-data", "src"]) {
    const base = path.join(cwd, dir);
    for (const file of await readdir(base, { recursive: true, withFileTypes: true })) {
      if (!file.isFile()) continue;
      assert.notEqual(file.name, ".yarnrc.yml");
      assert.ok(!(await readFile(path.join(file.parentPath, file.name))).includes(marker), file.name);
    }
  }
  for (const dir of [added.retained, added.generation.execution, generated.generation.execution, checked.retained, preview.generation.execution]) {
    const tooling = JSON.parse(await readFile(path.join(cwd, dir, "tooling.json")));
    const setting = tooling.locks.find((item) => item.original === ".yarnrc.yml");
    assert.equal(setting.sha256, createHash("sha256").update(yarn).digest("hex"));
    assert.equal(setting.file, undefined);
  }
});

test("invalid project settings identify the file without echoing input excerpts", async () => {
  const cwd = await mkdtemp(path.join(project, "invalid-settings-"));
  const marker = "harmless-registry-setting-for-testing";
  await writeFile(path.join(cwd, "agent-data.sources.json"), `{"npmAuthToken": ${marker}}`);
  for (const flags of [[], ["--json"]]) {
    const result = run(process.execPath, [cli, "import", "--source", "jobs", "--input", path.join(fixture, "job-postings-before.json"), ...flags], cwd);
    assert.equal(result.status, 1);
    assert.ok(!(result.stdout + result.stderr).includes(marker.slice(0, 8)));
    const message = flags.length ? JSON.parse(result.stderr).error.message : result.stderr;
    assert.match(message, /invalid JSON.*agent-data\.sources\.json/i);
  }
});

test("invalid settings retain the parse location when Node supplies it", async () => {
  const cwd = await mkdtemp(path.join(project, "truncated-settings-"));
  const truncated = JSON.stringify({ npmAuthToken: "harmless-registry-setting-for-testing" }).slice(0, -1);
  await writeFile(path.join(cwd, "agent-data.sources.json"), truncated);
  const result = run(process.execPath, [cli, "import", "--source", "jobs", "--input", path.join(fixture, "job-postings-before.json"), "--json"], cwd);
  assert.equal(result.status, 1);
  const { error } = JSON.parse(result.stderr);
  assert.ok(error.message.includes("position " + truncated.length));
  assert.doesNotMatch(result.stderr, /harmless/);
});

test("installed CLI keeps URL credentials out of plain-text and JSON request errors", async () => {
  const cwd = await mkdtemp(path.join(project, "url-credentials-"));
  const marker = "harmless-url-setting-for-testing";
  await writeFile(path.join(cwd, "agent-data.sources.json"), JSON.stringify({
    // Fetch rejects URL credentials before any transmission.
    platformBaseUrl: `https://reader:${marker}@example.invalid`,
    sources: { jobs: {
      heyConfig: "jobs.config.mjs",
      exportName: "JobPostings",
      requiresAuthentication: true,
      output: "src/jobs/generated",
      composition: "src/jobs/index.ts",
    } },
  }));
  for (const flags of [[], ["--json"]]) {
    const result = run(process.execPath, [
      cli, "add", "--source", "jobs", "--handle", "job-postings", ...flags,
    ], cwd);
    assert.equal(result.status, 1);
    assert.ok(!(result.stdout + result.stderr).includes(marker));
    const message = flags.length ? JSON.parse(result.stderr).error.message : result.stderr;
    assert.match(message, /credentials/i);
  }
});

test("a real HTTP failure keeps its status, nonsecret headers and original body", async () => {
  const cwd = await mkdtemp(path.join(project, "http-error-"));
  const capture = new URL("../../sdk/test/fixtures/missing-source-http-20261202.json", import.meta.url);
  const response = JSON.parse(await readFile(capture));
  await writeFile(path.join(cwd, "agent-data.sources.json"), JSON.stringify({
    platformBaseUrl: new URL(response.request.url).origin,
    sources: { missing: {
      heyConfig: "missing.config.mjs",
      exportName: "Missing",
      requiresAuthentication: true,
      output: "src/missing/generated",
      composition: "src/missing/index.ts",
    } },
  }));
  const replay = path.join(cwd, "replay.mjs");
  await writeFile(replay, `
    import { readFile } from "node:fs/promises";
    const capture = JSON.parse(await readFile(new URL(${JSON.stringify(capture.href)})));
    globalThis.fetch = async (input) => {
      if (String(input) !== capture.request.url) throw new Error("Unexpected replay URL");
      return new Response(capture.bodyText, capture);
    };
  `);
  const result = run(process.execPath, [
    "--import", replay, cli, "add", "--source", "missing",
    "--handle", path.basename(response.request.url), "--json",
  ], cwd);
  assert.equal(result.status, 1);
  const { evidence } = JSON.parse(result.stderr).error;
  assert.equal(evidence.http.status, response.status);
  assert.equal(evidence.http.headers["x-request-id"], response.headers["x-request-id"]);
  assert.deepEqual(evidence.http.headers, response.headers);
  const state = path.join(cwd, ".agent-data/sources/missing/revisions");
  const [revision] = await readdir(state);
  assert.deepEqual(JSON.parse(await readFile(path.join(state, revision, "acquisition-error.json"))), evidence);
  assert.equal(await readFile(path.join(state, revision, evidence.file), "utf8"), response.bodyText);
});

async function gitConsumer(settings = {}) {
  const cwd = await mkdtemp(path.join(project, "git-consumer-"));
  await writeFile(path.join(cwd, "agent-data.sources.json"), JSON.stringify({
    ...settings, sources: { linkedin: linkedInSource },
  }));
  await writeFile(path.join(cwd, "hey.config.mjs"), linkedInModule);
  const git = (...args) => success(run("git", args, cwd));
  git("init", "--quiet");
  const command = (name, ...args) => run(process.execPath, [
    "--import", linkedInReplay, cli, name, "--source", "linkedin", ...args,
  ], cwd);
  return { cwd, git, command };
}

test("Git leaves the generated client visible and ignores private records through regeneration", async () => {
  const { git, command } = await gitConsumer();
  const added = JSON.parse(success(command("add", "--handle", "linkedin-com", "--json")));
  assert.equal(added.status, "added");
  success(command("generate"));
  const visible = git("ls-files", "--others", "--exclude-standard");
  assert.match(visible, /^src\/linkedin\/index\.ts$/m);
  assert.match(visible, /^src\/linkedin\/generated\/sdk\.gen\.ts$/m);
  assert.doesNotMatch(visible, /^\.agent-data\//m);
});

test("Git keeps existing rules and unrelated files visible alongside private records in shared state", async () => {
  const { cwd, git, command } = await gitConsumer({ stateDir: "shared files" });
  const source = "shared files/sources/linkedin";
  const ignore = path.join(cwd, source, ".gitignore");
  await mkdir(path.join(cwd, source, "notes"), { recursive: true });
  const rules = "# Keep the project settings\r\n/local.txt";
  await writeFile(ignore, rules);
  await writeFile(path.join(cwd, ".gitignore"), "*.tmp\n");
  await writeFile(path.join(cwd, "shared files", "project.md"), "Project notes");
  await writeFile(path.join(cwd, source, "local.txt"), "Local notes");
  await writeFile(path.join(cwd, source, "notes", "selected.json"), "{}");
  success(command("add", "--handle", "linkedin-com"));
  const first = await readFile(ignore, "utf8");
  const unavailable = command("check", "--input", "not-present.json", "--json");
  assert.equal(JSON.parse(unavailable.stdout).status, "unavailable");
  assert.equal(await readFile(ignore, "utf8"), first);
  assert.ok(first.startsWith(rules));
  assert.equal(await readFile(path.join(cwd, ".gitignore"), "utf8"), "*.tmp\n");
  assert.deepEqual(
    git("ls-files", "--others", "--exclude-standard", "--", "shared files").trim().split("\n"),
    ["shared files/project.md", source + "/.gitignore", source + "/notes/selected.json"],
  );
});

test("Git keeps already tracked records and the CLI warns in plain text and JSON", async () => {
  const { git, command } = await gitConsumer();
  const added = JSON.parse(success(command("add", "--handle", "linkedin-com", "--json")));
  const record = ".agent-data/sources/linkedin/selected.json";
  git("add", "--force", "--", record);
  const generated = command("generate");
  success(generated);
  assert.equal(git("ls-files", "--cached", "--", record).trim(), record);
  const missing = command("preview", "--json");
  assert.equal(missing.status, 1);
  const failed = JSON.parse(missing.stderr);
  assert.equal(failed.status, "failed");
  for (const message of [generated.stderr, added.privacyWarning, failed.privacyWarning]) {
    assert.match(message, /already tracked/i);
    assert.match(message, /CI artifacts/);
    assert.match(message, /support uploads/);
  }
});
