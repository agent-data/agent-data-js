# Package the native comparator

The source-generation tool uses [oasdiff 1.41.0](https://github.com/oasdiff/oasdiff/releases/tag/v1.41.0) to compare API contracts. Each native package contains an unmodified executable and its license notices. The SDK client library does not require these packages.

## Package a selected target

Use Node.js, npm, `tar`, and a POSIX shell. From `components/sdk-codegen`, set these shell variables before running the packer.

| Variable | Value |
| --- | --- |
| `TARGET` | `darwin` for either macOS architecture, `linux-x64`, `linux-arm64`, `win32-x64`, or `win32-arm64` |
| `ARCHIVES` | Directory containing the official archive from `native/<target>/upstream.json`. Keep the filename in the `archive` field. |
| `OUTPUT` | A new directory for the package and logs. The packer removes its `stage-<target>` subdirectory after packing. |

```sh
node scripts/pack-native.mjs --archives "$ARCHIVES" --output "$OUTPUT" --target "$TARGET"
```

The packer checks the archive’s SHA-256 digest before extraction. It records the executable’s digest, copies the notices, and runs `npm pack`. It does not download files or run during installation.

Check the `.tgz` in `OUTPUT` for the executable, `upstream.json`, `LICENSE`, and `THIRD_PARTY_NOTICES`. Each package explicitly lists both notices under [`files`](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#files) because npm does not automatically include arbitrary notice filenames.

## Check target coverage

npm uses operating system and CPU metadata to select [optional dependencies](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#optionaldependencies), as in [esbuild’s distribution](https://esbuild.github.io/getting-started/#additional-npm-flags). Run the installed comparator on each target and record the results. Inspecting the archive alone cannot establish that the executable runs.

The build information in all five archives identifies source commit `33c3366e92be502a27bb412638dbbeab6db7ccf6` and `CGO_ENABLED=0`. The macOS archive includes both architectures.

| Targets | Go toolchain | Included modules |
| --- | --- | --- |
| macOS and Linux on x64 and arm64 | 1.27.4 | The same 31 module versions |
| Windows on x64 and arm64 | 1.27.4 | Those 31 versions plus `github.com/inconshreveable/mousetrap` 1.1.0 |

For a new oasdiff version, check each binary’s identity, included modules, license text, and behavior on the target platform.

## Included legal text

Each package preserves the upstream Apache-2.0 `LICENSE`. `THIRD_PARTY_NOTICES` includes the exact license text for Go and the included modules. Identical texts appear once with their source URLs.

The shared notice includes the Go runtime, standard library vendor files, and Sun permission notices for Go’s math implementation. It excludes material used only by the compiler or tests.

The YAML notices retain Apache and MIT attribution, including the original libyaml copyright and MIT permission text. Windows packages append the `mousetrap` notice. Separately installed JavaScript dependencies retain their own licenses.

This coverage follows [Apache-2.0 redistribution terms](https://www.apache.org/licenses/LICENSE-2.0#redistribution), the [Go 1.27.4 license](https://github.com/golang/go/blob/go1.27.4/LICENSE), and the exact upstream files cited in the notices. The packaging approach preserves legal text beside incorporated code, as in [Next.js's compiled-dependency packaging](https://github.com/vercel/next.js/blob/3eaf68b09b2b6b8c0c8e080a9713e131a78dc529/packages/next/taskfile-ncc.js#L60-L123).
