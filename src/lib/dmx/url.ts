const ALLOWED_DMX_HOSTS = new Set(["www.dmxapi.cn", "dmxapi.cn", "api.dmxapi.cn"]);

export function validateDmxBaseUrl(input: string | null | undefined) {
  if (!input) return null;
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw Response.json({ error: "无效的 DMX Base URL" }, { status: 400 });
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw Response.json({ error: "DMX Base URL 必须使用 http(s)" }, { status: 400 });
  }
  const host = url.hostname.toLowerCase();
  if (!ALLOWED_DMX_HOSTS.has(host)) {
    throw Response.json({ error: "DMX Base URL 仅允许 dmxapi.cn 域名" }, { status: 400 });
  }
  const path = url.pathname.replace(/\/+$/, "");
  return path ? `${url.origin}${path}` : url.origin;
}
