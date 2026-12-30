if (typeof importScripts === "function") importScripts("key-store.js");

const MCP_ENDPOINT = "https://baizememory.com/mcp";

function stripUntrustedWrapper(text) {
  if (typeof text !== "string") return "";
  return text
    .replace(/<untrusted_data[^>]*>/gi, "")
    .replace(/<\/untrusted_data>/gi, "")
    .trim();
}

async function callBaizeMcp(key, toolName, args) {
  const res = await fetch(MCP_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json, text/event-stream",
      "Authorization": `Bearer ${key}`,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now(),
      method: "tools/call",
      params: { name: toolName, arguments: args || {} },
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status}: ${text.slice(0, 120)}`);
  }
  const ct = res.headers.get("content-type") || "";
  const raw = await res.text();
  let parsed;
  if (ct.includes("text/event-stream")) {
    const dataLine = raw.split("\n").find((l) => l.startsWith("data: "));
    if (!dataLine) throw new Error("Empty SSE response");
    parsed = JSON.parse(dataLine.slice(6));
  } else {
    parsed = JSON.parse(raw);
  }
  if (parsed.error) throw new Error(parsed.error.message || "MCP error");
  const result = parsed.result || {};
  if (result.isError) {
    const msg = (result.content || []).filter((c) => c && c.type === "text" && c.text).map((c) => c.text).join(" ");
    throw new Error(msg.slice(0, 160) || "MCP tool error");
  }
  return result;
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== "BAIZE_MCP_CALL") return false;
  BaizeKeyStore.loadBaizeKey().then(async (key) => {
    if (!key) {
      sendResponse({ ok: false, error: "请先点击浏览器右上角白泽扩展图标配置密钥" });
      return;
    }
    try {
      const result = await callBaizeMcp(key, msg.tool, msg.args);
      const text = (result?.content || [])
        .filter((c) => c.type === "text" && c.text)
        .map((c) => stripUntrustedWrapper(c.text))
        .join("\n\n");
      sendResponse({
        ok: true,
        text,
        structuredContent: result?.structuredContent || null,
      });
    } catch (err) {
      sendResponse({ ok: false, error: err instanceof Error ? err.message : String(err) });
    }
  });
  return true;
});
