// Apply only to settings and transport evidence. OpenAPI documents include
// legitimate property and security scheme names such as "token".
// https://yarnpkg.com/configuration/yarnrc#npmAuthToken
// https://opentelemetry.io/docs/specs/semconv/http/http-spans/#http-client
const credentials = new Set([
  "npmauthtoken", "npmauthident", "auth", "authorization", "authtoken",
  "proxyauthorization", "cookie", "setcookie", "apikey", "xapikey", "xauthtoken",
  "agentdataapikey", "npmtoken", "token", "accesstoken", "refreshtoken", "bearertoken", "password", "secret",
  "clientsecret", "privatekey", "sig", "signature", "awsaccesskeyid",
  "xamzsignature", "xamzcredential", "xamzsecuritytoken",
  "xgoogsignature", "xgoogcredential",
]);
const sensitive = (name) => credentials.has(name.replace(/[-_]/g, "").toLowerCase());
const redacted = "[redacted]";

// Fetch may echo userinfo in errors before sending anything. Keep nonsecret
// query arguments, including on relative spec URLs and Link targets.
// https://fetch.spec.whatwg.org/#dom-request
// https://nodejs.org/api/url.html#class-urlsearchparams
export function publicLocation(value) {
  let address = value;
  // Native URL parsing also recognizes credentials after whitespace.
  // https://url.spec.whatwg.org/#concept-basic-url-parser
  const absolute = URL.parse(value);
  const parsed = absolute ?? URL.parse(value, "https://localhost/");
  if (!parsed && /^(?:https?:|\/\/)/i.test(value.trimStart())) return "[invalid URL]";
  if (parsed?.username || parsed?.password) {
    parsed.username = parsed.password = "";
    address = absolute ? parsed.href : parsed.href.slice(parsed.protocol.length);
  }
  return address.replace(/([?#&])([^?#&=\s]+)=([^&#]*)/g, (field, sep, name) => {
    const [key] = new URLSearchParams(name).keys();
    return key && sensitive(key) ? sep + name + "=" + redacted : field;
  });
}

export function diagnosticText(text) {
  // A diagnostic may contain only the path and signed query of a spec URL.
  return text.replace(/(?:https?:\/\/|[?#&])[^\s"<>]+/gi, publicLocation)
    .replace(/\b(Bearer|Basic)\s+[^\s"',<>]+/gi, "$1 [redacted]")
    .replace(/(^|[\s"',{])([-\w]+)(["']?[ \t]*[:=][ \t]*)(?:"[^"\r\n]*"|'[^'\r\n]*'|[^\s"',}]+)/g,
      (field, prefix, key, delimiter) => sensitive(key)
        ? prefix + key + delimiter + (field.endsWith('"') ? JSON.stringify(redacted) : redacted) : field);
}

const credentialFlag = (arg) => arg?.startsWith("-") && sensitive(arg);

export function recordedArguments(args) {
  return args.map((arg, index) =>
    credentialFlag(args[index - 1]) ? redacted : diagnosticText(arg));
}

// A pipe chunk can end inside a credential. Filter complete lines before
// persistence and leave nonsecret bytes (including line endings) untouched.
// https://nodejs.org/api/stream.html#streampipelinesource-transforms-destination-options
export async function* diagnosticLog(source) {
  const pending = [];
  const state = { redactNext: false };
  for await (const chunk of source) {
    const end = chunk.lastIndexOf(10);
    if (end === -1) {
      pending.push(chunk);
      continue;
    }
    pending.push(chunk.subarray(0, end + 1));
    yield filteredBytes(Buffer.concat(pending), state);
    pending.length = 0;
    if (end + 1 < chunk.length) pending.push(chunk.subarray(end + 1));
  }
  if (pending.length) yield filteredBytes(Buffer.concat(pending), state);
}

// JSON.stringify with indentation puts each argument on its own line. A
// comma after a sensitive flag binds the following string across whitespace
// and stream chunks. Keep only that decision, never the previous argument.
// https://www.rfc-editor.org/rfc/rfc8259#section-5
function diagnosticLine(line, state) {
  const trimmed = line.trim();
  if (!trimmed) return line;
  const hide = state.redactNext;
  state.redactNext = false;
  const comma = trimmed.endsWith(",");
  const token = comma ? trimmed.slice(0, -1).trimEnd() : trimmed;
  const argument = token.startsWith('"') && token.endsWith('"') && (hide || token.startsWith('"-'));
  if (!argument && !(token.startsWith("{") && token.endsWith("}"))) return diagnosticText(line);
  let data;
  try {
    data = JSON.parse(token);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return diagnosticText(line);
  }
  if (typeof data === "string") {
    if (hide) return line.replace(token, JSON.stringify(redacted));
    state.redactNext = comma && credentialFlag(data);
    return diagnosticText(line);
  }
  const filtered = JSON.stringify(data, setting);
  return filtered === JSON.stringify(data) ? line : line.replace(token, () => filtered);
}

function filteredBytes(bytes, state) {
  const text = bytes.toString("utf8");
  const filtered = text.split("\n").map((line) => diagnosticLine(line, state)).join("\n");
  return filtered === text ? bytes : Buffer.from(filtered);
}

export function responseHeaders(headers) {
  const retained = {};
  for (const [name, value] of headers) {
    if (sensitive(name)) continue;
    // Link targets may be relative. https://www.rfc-editor.org/rfc/rfc8288#section-3
    retained[name] = name === "link"
      ? value.replace(/<([^>]*)>/g, (_, target) => `<${publicLocation(target)}>`)
      : name === "location" ? publicLocation(value) : diagnosticText(value);
  }
  return retained;
}

export function setting(key, value) {
  if (key === "checks" && Array.isArray(value))
    return value.map((command) =>
      Array.isArray(command) && command.every((arg) => typeof arg === "string")
        ? recordedArguments(command) : command);
  if (sensitive(key) && (typeof value === "string" || Array.isArray(value))) return redacted;
  if (typeof value !== "string") return value;
  if (/url$/i.test(key)) {
    const address = publicLocation(value);
    // Composition uses baseUrl at runtime. A redaction marker must not become
    // a request parameter. The SDK authenticates separately with Authorization.
    if (key === "baseUrl" && address !== value) {
      const url = URL.parse(address);
      if (url) {
        for (const name of [...url.searchParams.keys()])
          if (sensitive(name)) url.searchParams.delete(name);
        if (url.hash.includes(redacted)) url.hash = "";
        return url.href;
      }
    }
    return address;
  }
  return diagnosticText(value);
}

export function retainedSettings(value) {
  return JSON.parse(JSON.stringify(value, setting));
}
