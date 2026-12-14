import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile, writeFile, readdir, rename } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

export const fixture = fileURLToPath(new URL("./fixtures/", import.meta.url));
export const linkedInReplay = new URL("./replay-source.mjs", import.meta.url).href;
export const linkedInModule = `import {defineConfig} from '@agent-data/codegen';
export default defineConfig({output:{importFileExtension:'.js'},plugins:['@hey-api/typescript',{name:'@hey-api/client-fetch',throwOnError:true},{name:'@hey-api/sdk',paramsStructure:'flat',operations:{strategy:'single',containerName:'LinkedIn'}}]});`;
export const linkedInSource = {
  heyConfig: "hey.config.mjs",
  exportName: "LinkedIn",
  requiresAuthentication: true,
  output: "src/linkedin/generated",
  composition: "src/linkedin/index.ts",
};

export function execute(command, args, cwd) {
  return spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    env: { ...process.env, AGENT_DATA_API_KEY: "" },
  });
}
export function success(result) {
  assert.equal(result.status, 0, result.stdout + "\n" + result.stderr);
  return result.stdout;
}

export async function files(dir) {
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

// Both explicit archive tests and npm selection checks use the installed bin.
// An absolute file URL keeps the public replay portable on Windows.
export async function installedConsumer(project) {
  const dir = path.join(project, "node_modules/@agent-data/codegen");
  const { bin } = JSON.parse(await readFile(path.join(dir, "package.json"), "utf8"));
  const cli = path.join(dir, bin["agent-data-codegen"]);
  await writeFile(path.join(project, "hey.config.mjs"), linkedInModule);
  await writeFile(
    path.join(project, "agent-data.sources.json"),
    JSON.stringify({ sources: { linkedin: linkedInSource } }, null, 2),
  );
  const invoke = (source) => (command, ...args) =>
    execute(process.execPath, [
      "--import", linkedInReplay, cli, command, "--source", source, "--json", ...args,
    ], project);
  return { cli, cliRun: invoke("linkedin"), jobs: invoke("jobs") };
}

export async function addAndGenerate(project, cliRun) {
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
  return { added, reg };
}

export async function checkAndAdopt(project, call) {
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
  assert.equal(preview.projectChecks.status, "passed");
  assert.equal(preview.semantic.runs.diff.code, 0);
  assert.equal(preview.semantic.runs.changelog.code, 0);
  assert.deepEqual(
    preview.semantic.findings.map(({ operation, path }) => operation + " " + path).sort(),
    ["GET /v1/postings/{posting_id}", "POST /v1/search-jobs"],
  );
  for (const finding of preview.semantic.findings) {
    assert.equal(finding.id, "response-non-success-status-added");
    assert.match(finding.text, /\b404\b/);
  }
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
  return { checked, preview, adopted };
}

export async function checkWithoutHelper(project, call) {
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
}
