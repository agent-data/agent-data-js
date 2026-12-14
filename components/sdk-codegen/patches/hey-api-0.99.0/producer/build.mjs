import { build } from "tsdown";
import path from "node:path";

const workspace = import.meta.dirname;
const kind = process.argv[2];
if (!["shared", "openapi-ts"].includes(kind)) throw new Error("Specify shared or openapi-ts.");
process.chdir(path.join(workspace, "source/packages", kind));
await build({
  config: false,
  unbundle: kind === "openapi-ts",
  entry: kind === "shared" ? ["src/index.ts"] : ["src/index.ts", "src/config.ts", "src/internal.ts", "src/plugins.ts", "src/run.ts"],
  outDir: path.join(workspace, "output", kind),
  clean: true,
  format: "esm",
  platform: "node",
  target: "node22",
  sourcemap: false,
  tsconfig: "tsconfig.agent-data.json",
  dts: {
    tsconfig: "tsconfig.agent-data.json",
    emitDtsOnly: true,
    build: false,
    incremental: false,
    compilerOptions: {
      declaration: true,
      declarationMap: false,
      esModuleInterop: true,
      forceConsistentCasingInFileNames: true,
      isolatedModules: true,
      module: "ES2022",
      moduleResolution: "Bundler",
      noUncheckedIndexedAccess: true,
      skipLibCheck: false,
      strict: true,
      target: "ES2022",
      verbatimModuleSyntax: true,
      types: ["node", "bun"],
    },
  },
  deps: { neverBundle: ["@angular/common/http", "@angular/core", "axios", "ky", "nuxt/app", "ofetch", "rxjs", "vue"] },
});
