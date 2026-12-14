import { readFile, writeFile, copyFile, cp, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Publisher/contributor preparation only. Registry consumers receive the native
// bundle already prepared; no install hook patches their dependency tree.
// Contracts, exact source, rebuild command, and retirement: ../CONFIGURATION-TYPES.md.
const root = fileURLToPath(new URL("..", import.meta.url));
const repair = path.join(root, "patches/hey-api-0.99.0");
const record = JSON.parse(await readFile(path.join(repair, "provenance.json"), "utf8"));
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
function requireHash(bytes, accepted, label) {
  const actual = sha(bytes);
  if (!accepted.includes(actual)) throw new Error(`${label}: unexpected SHA-256 ${actual}. Reinstall the locked dependencies or rebuild/review the pinned repair.`);
}
for (const [name, expected] of Object.entries(record.generated)) {
  requireHash(await readFile(path.join(repair, "generated", name)), [expected], `Generated ${name}`);
}
for (const [key, packageName] of [["openapi", "openapi-ts"], ["shared", "shared"]]) {
  const dir = path.join(root, "node_modules/@hey-api", packageName);
  // The repaired declarations must describe the original runtime distribution.
  for (const [file, expected] of Object.entries(record.runtimeFiles[key])) {
    requireHash(await readFile(path.join(dir, file)), [expected], `${packageName}/${file}`);
  }
  const manifestPath = path.join(dir, "package.json");
  const manifestBytes = await readFile(manifestPath);
  const identity = record.manifests[packageName];
  requireHash(manifestBytes, [identity.originalSha256, identity.patchedSha256], `${packageName} manifest`);
  const manifest = JSON.parse(manifestBytes);
  if (packageName === "openapi-ts") {
    manifest.exports["./config"] = { types: "./dist/config.d.mts" };
    await cp(path.join(repair, "generated/openapi-ts"), path.join(dir, "dist"), { recursive: true });
  } else {
    const declaration = path.join(dir, "dist/index.d.mts");
    requireHash(await readFile(declaration), [record.originalSharedDeclarationSha256, record.generated["shared.d.mts"]], "Shared declarations");
    manifest.dependencies["@types/semver"] = "7.7.1";
    manifest.dependencies["@types/node"] = "24.13.2";
    delete manifest.devDependencies["@types/semver"];
    await copyFile(path.join(repair, "generated/shared.d.mts"), declaration);
  }
  manifest.agentDataDeclarationPatch = record.marker;
  const prepared = JSON.stringify(manifest, null, 2) + "\n";
  requireHash(prepared, [identity.patchedSha256], `${packageName} prepared manifest`);
  await writeFile(manifestPath, prepared);
}
// npm documents invalidating this rebuildable cache after changing installed
// package contents. Otherwise pack can omit the newly declared type dependencies.
await rm(path.join(root, "node_modules/.package-lock.json"), { force: true });
console.log("Prepared pinned Hey API configuration declarations; original runtime files verified.");
