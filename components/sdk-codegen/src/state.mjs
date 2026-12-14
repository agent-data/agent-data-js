import path from "node:path";
import { constants, lstat, mkdir, open, readFile, writeFile } from "node:fs/promises";

// Scope the patterns to this source. stateDir can also contain project files.
// https://git-scm.com/docs/gitignore#_pattern_format
const records = `# Private agent-data codegen records
/selected.json
/last-check.json
/revisions/
/replaced-output/
`;

export async function prepareState(state) {
  await mkdir(state, { recursive: true });
  const ignore = path.join(state, ".gitignore");
  // Only a new, tool-owned .gitignore should ignore itself.
  // https://nodejs.org/api/fs.html#file-system-flags
  try {
    await writeFile(ignore, "/.gitignore\n" + records, { flag: "wx" });
    return;
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }

  // Git skips symlinked ignore files. Appending through a hard link would
  // also change the rules in another directory. https://git-scm.com/docs/gitignore#_notes
  const entry = await lstat(ignore);
  const recovery = `Cannot isolate private records. Use a separate, regular file at ${ignore} or choose a different stateDir.`;
  if (!entry.isFile()) throw new Error(recovery);

  // The last matching rule wins. Preserve existing bytes even without a final newline.
  const existing = await readFile(ignore, "utf8");
  if (existing.endsWith(records)) return;

  // Windows lacks O_NOFOLLOW. Check the open file before appending on every platform.
  // https://nodejs.org/api/fs.html#file-open-constants
  const file = await open(ignore, constants.O_WRONLY | constants.O_APPEND | (constants.O_NOFOLLOW ?? 0));
  try {
    const opened = await file.stat();
    if (opened.nlink > 1 || opened.dev !== entry.dev || opened.ino !== entry.ino)
      throw new Error(recovery);
    await file.appendFile("\n" + records);
  } finally {
    await file.close();
  }
}
