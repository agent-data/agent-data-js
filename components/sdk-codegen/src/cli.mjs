#!/usr/bin/env node
import { parseArgs } from "node:util";
import {
  context,
  initial,
  regenerate,
  check,
  preview,
  adopt,
} from "./workflow.mjs";
import { readable } from "./reports.mjs";
import { errorDetails } from "./files.mjs";
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    config: { type: "string" },
    source: { type: "string" },
    handle: { type: "string" },
    input: { type: "string" },
    candidate: { type: "string" },
    json: { type: "boolean" },
    help: { type: "boolean" },
  },
});
if (values.help) {
  console.log(
    `agent-data-codegen add --handle HANDLE [--source NAME]
agent-data-codegen import --source NAME --input FILE
agent-data-codegen generate --source NAME
agent-data-codegen check --source NAME [--input FILE]
agent-data-codegen <preview|adopt> --source NAME --candidate ID

All commands accept [--config FILE] [--json].
First add creates the source settings and client. Use --source to choose a local name.
Codegen adds Git exclusions for private records. Review already tracked files.
Keep private records out of CI artifacts and support uploads.
Example: npm exec -- agent-data-codegen add --handle youtube-com`,
  );
  process.exit(0);
}
const privacyWarning =
  "Review files already tracked by Git. Keep private codegen records out of commits, CI artifacts and support uploads.";
if (!values.json) console.warn(privacyWarning);
try {
  // parseArgs validates option types. Check the command and its inputs
  // before context prepares the project's private records and Git rules.
  const [command] = positionals;
  const actions = { add: initial, import: initial, generate: regenerate, check, preview, adopt };
  if (!Object.hasOwn(actions, command))
    throw new Error("Choose add, import, generate, check, preview or adopt (--help).");
  if (!values.input && !values.handle) {
    if (command === "add") throw new Error("--handle is required for add");
    if (command === "import") throw new Error("--input is required for import");
  }
  if (!values.candidate) {
    if (command === "preview") throw new Error("--candidate from check is required");
    if (command === "adopt") throw new Error("--candidate from preview is required");
  }
  const ctx = await context(values, command);
  const result = await actions[command](ctx, values);
  if (
    result.status === "unavailable" ||
    result.projectCheckStatus === "failed" ||
    result.projectChecks?.status === "failed" ||
    result.semantic?.status === "unavailable" ||
    result.typescript?.status === "unavailable"
  )
    process.exitCode = 1;
  console.log(values.json ? JSON.stringify({ ...result, privacyWarning }) : readable(result));
} catch (error) {
  const report = { status: "failed", error: errorDetails(error) };
  console.error(values.json ? JSON.stringify({ ...report, privacyWarning }) : report.error.message);
  process.exitCode = 1;
}
