import path from "node:path";
import { relativeImportLiteral } from "./files.mjs";
import { lstat, writeFile } from "node:fs/promises";

// Keep names stable when publishers change the listing title. Common .com
// handles have a short local spelling. --source always takes precedence.
export function localName(handle) {
  return handle.replace(/-com$/, "");
}

export function stateKey(name) {
  // encodeURIComponent leaves "." and ".." intact. Both are path operators.
  return name === "." || name === ".." ? name.replaceAll(".", "%2E") : encodeURIComponent(name);
}

function defaultPaths(name) {
  const slug = name.match(/[\p{L}\p{N}_-]+/gu)?.join("-") || "source";
  return {
    heyConfig: `hey.${slug}.config.mjs`,
    output: `src/${slug}/generated`,
    composition: `src/${slug}/index.ts`,
  };
}

// lstat sees even a dangling symlink. First add never claims an existing
// output. Only regeneration and adoption replace a selected directory.
export async function checkDestinations(ctx) {
  const paths = ctx.source ? [ctx.source.output] : Object.values(defaultPaths(ctx.name));
  // With no selection, an existing entry may be the only file from a
  // previous checkout. Reuse it only with an explicit source identity.
  const identity = ctx.source?.identity;
  if (ctx.source && (!identity?.listingId || !identity?.baseUrl))
    paths.push(ctx.source.composition);
  for (const file of paths) {
    const target = path.resolve(ctx.project, file);
    // A path can belong to a different source even on a clean checkout.
    for (const [name, other] of Object.entries(ctx.config.sources ?? {})) {
      if (name === ctx.name) continue;
      for (const value of [other?.output, other?.composition, other?.heyConfig]) {
        if (typeof value !== "string" || !value) continue;
        const reserved = path.resolve(ctx.project, value);
        if (target === reserved || target.startsWith(reserved + path.sep) || reserved.startsWith(target + path.sep))
          throw new Error(`${file} conflicts with source ${name}. Choose another --source NAME or configure a separate destination.`);
      }
    }
    try {
      await lstat(target);
    } catch (error) {
      if (error.code === "ENOENT") continue;
      throw error;
    }
    throw new Error(
      `${file} already exists. Use --source NAME to choose a different name or configure a separate destination.` +
      (ctx.source ? ` If this is a checkout, restore the private source history in ${ctx.relative(ctx.state)}.` : "") +
      (file === ctx.source?.composition ? " To reuse this entry for a new source, verify it and set identity.listingId and identity.baseUrl." : ""),
    );
  }
}

export function setupSource(ctx, identity) {
  // SDK source bindings can add a bearer token without OpenAPI security.
  // Compare the exact HTTPS gateway origins. Other hosts need an explicit
  // listing and destination in addition to the project's authentication choice.
  // https://nodejs.org/api/url.html#urlorigin
  const destination = URL.parse(identity.baseUrl);
  const gateway = destination?.protocol === "https:" && !destination.username && !destination.password &&
    ["https://api.agent-data.dev", "https://api.beta.agent-data.dev"].includes(destination.origin);
  const chosen = ctx.source?.identity;
  // A trusted gateway does not identify a particular listing. Respect a
  // configured listing or destination before downloading its specification.
  if ((chosen?.listingId !== undefined && chosen.listingId !== identity.listingId) ||
      (chosen?.baseUrl !== undefined && chosen.baseUrl !== identity.baseUrl))
    throw new Error(
      `The published source conflicts with the configured identity for ${ctx.name}. Check identity.listingId and identity.baseUrl. Restore the private source history in ${ctx.relative(ctx.state)} for an existing client or choose another --source NAME.`,
    );
  if (!gateway && (!chosen?.listingId || !chosen?.baseUrl))
    throw new Error(
      "Unknown gateway. Verify the destination and configure identity.listingId, identity.baseUrl and requiresAuthentication explicitly.",
    );
  // The SDK checks this flag before dispatch. Published specifications
  // can omit operation security even when the gateway requires a key.
  if (gateway && ctx.source?.requiresAuthentication === false)
    throw new Error(
      `The agent-data gateway requires authentication. Set sources.${ctx.name}.requiresAuthentication to true before adding this source.`,
    );
  if (ctx.source) return;

  const title = identity.name?.replace(/\s+API$/i, "") || ctx.name;
  // Listing names can start with digits. Emit only identifier characters.
  // https://tc39.es/ecma262/#prod-IdentifierStart
  const words = title.match(/[\p{L}\p{N}]+/gu) ?? [];
  const label = words.map((word) => word[0].toUpperCase() + word.slice(1)).join("");
  const exportName = /^\p{ID_Start}/u.test(label) ? label : "Source" + label;
  const source = {
    ...defaultPaths(ctx.name),
    exportName,
    requiresAuthentication: true,
  };
  ctx.setup = {
    original: ctx.configBytes,
    // A retained module can live outside the project's node_modules tree.
    // JSDoc checks the public helper's object parameter without a runtime import.
    // https://www.typescriptlang.org/docs/handbook/jsdoc-supported-types.html#satisfies
    recipe: `/** @satisfies {Parameters<typeof import('@agent-data/codegen').defineConfig>[0]} */
const config = {
  output: { importFileExtension: '.js' },
  plugins: [
    '@hey-api/typescript',
    { name: '@hey-api/client-fetch', throwOnError: true },
    {
      name: '@hey-api/sdk',
      paramsStructure: 'flat',
      operations: { strategy: 'single', containerName: '${exportName}' },
    },
  ],
};

export default config;
`,
  };
  ctx.source = source;
  ctx.config.sources = { ...ctx.config.sources, [ctx.name]: source };
  ctx.configBytes = Buffer.from(JSON.stringify(ctx.config, null, 2) + "\n");
}

export async function saveSetup(ctx) {
  await writeFile(path.resolve(ctx.project, ctx.source.heyConfig), ctx.setup.recipe, { flag: "wx" });
  await writeFile(ctx.configPath, ctx.configBytes, { flag: ctx.setup.original ? "w" : "wx" });
}

export function sourceFiles(ctx) {
  const { output, composition, heyConfig, exportName } = ctx.source;
  // NodeNext resolves the emitted .js, .mjs or .cjs path to its TypeScript source.
  // https://www.typescriptlang.org/docs/handbook/modules/reference.html#file-extension-substitution
  const entry = ctx.relative(path.resolve(ctx.project, composition)).replace(/\.([mc]?)ts$/, ".$1js");
  return {
    settings: ctx.relative(ctx.configPath),
    heyConfig,
    output,
    import: `import { ${exportName} } from ${relativeImportLiteral(entry)};`,
  };
}
