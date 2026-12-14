import { appendFile, readFile } from "node:fs/promises";

const captures = await Promise.all(["linkedin-metadata", "linkedin-spec"].map(async (name) =>
  JSON.parse(await readFile(new URL("./fixtures/" + name + ".json", import.meta.url)))));
globalThis.fetch = async (input, init) => {
  const request = new Request(input, init);
  if (request.headers.has("Authorization")) throw new Error("Authentication on a public read");
  const capture = captures.find((item) => item.url === request.url);
  if (!capture) throw new Error("Unexpected request during replay");
  await appendFile("requests.jsonl", JSON.stringify(request.url) + "\n");
  return new Response(capture.bodyText, { status: capture.status, headers: capture.headers });
};
