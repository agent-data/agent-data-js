import { createClient } from "@hey-api/openapi-ts";
import { readFile, writeFile, access, copyFile } from "node:fs/promises";
import path from "node:path";
import { setting } from "./privacy.mjs";
const configuration = JSON.parse(await readFile(process.argv[2], "utf8"));
const contexts = await createClient(configuration);
if (!contexts.length)
  throw new Error(
    `Hey generated ${contexts.length} contexts; expected a generated source artifact. Inspect generation logs.`,
  );
for (const file of [
  "sdk.gen.ts",
  "client.gen.ts",
  "client/index.ts",
  "types.gen.ts",
])
  await access(path.join(configuration.output.path, file));
// Preserve the MIT notice with copied Hey client/core helpers, including retained output.
// Pinned terms: https://github.com/hey-api/hey-api/blob/c9dc0b94b0bfd53b8614e31f450607e1db4d3c05/packages/openapi-ts/LICENSE.md
await copyFile(
  new URL("../LICENSE.hey-api", import.meta.url),
  path.join(configuration.output.path, "LICENSE.hey-api"),
);
const seen = new WeakSet();
await writeFile(
  process.argv[3],
  JSON.stringify(
    contexts.map((context) => context.config),
    (key, value) => {
      if (typeof value === "function")
        return {
          functionSource: String(value),
          reproducibility:
            "Retain native module and its dependencies; closure/environment not captured.",
        };
      if (value && typeof value === "object") {
        if (seen.has(value)) return "[shared configuration reference]";
        seen.add(value);
      }
      return setting(key, value);
    },
    2,
  ),
);
