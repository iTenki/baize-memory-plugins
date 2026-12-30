(() => {
  if (document.getElementById("baize-memory-web-pill")) return;

  // ---------- settings & state ----------
  const KEY_CAPTURE = "baizeAutoCapture";
  const KEY_RECALL = "baizeAutoRecall";
  const KEY_STATUS = "baizeAutoCaptureStatus";
  const KEY_RECENT = "baizeAutoCaptureRecent";
  const SETTLE_MS = 3000;          // wait after a send before reading the turn
  const MIN_CAPTURE_INTERVAL_MS = 15000; // gentle cap between auto writes
  const RECENT_MAX = 60;
  const RECALL_DEBOUNCE_MS = 1200;
  const RECALL_MIN_INTERVAL_MS = 4000;
  const INJECT_HEADER = "【白泽记忆参考】";
  const INJECT_FOOTER = "【/白泽记忆参考】";

  const settings = { capture: true, recall: true };
  let recentFingerprints = [];
  let lastCaptureAt = 0;
  const queue = [];
  let flushTimer = null;
  let flushing = false;

  const storageGet = (keys) => new Promise((resolve) => {
    try { chrome.storage.local.get(keys, (r) => resolve(r || {})); } catch { resolve({}); }
  });
  const storageSet = (obj) => new Promise((resolve) => {
    try { chrome.storage.local.set(obj, () => resolve()); } catch { resolve(); }
  });

  function sendMcp(tool, args) {
    return new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage({ type: "BAIZE_MCP_CALL", tool, args: args || {} }, (resp) => {
          if (chrome.runtime.lastError) { resolve({ ok: false, error: chrome.runtime.lastError.message }); return; }
          resolve(resp || { ok: false, error: "无响应" });
        });
      } catch (err) {
        resolve({ ok: false, error: String(err) });
      }
    });
  }

  async function loadSettings() {
    const r = await storageGet([KEY_CAPTURE, KEY_RECALL, KEY_RECENT]);
    settings.capture = r[KEY_CAPTURE] !== false;
    settings.recall = r[KEY_RECALL] !== false;
    if (Array.isArray(r[KEY_RECENT])) recentFingerprints = r[KEY_RECENT].filter((x) => typeof x === "string").slice(-RECENT_MAX);
  }

  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;
      if (changes[KEY_CAPTURE]) settings.capture = changes[KEY_CAPTURE].newValue !== false;
      if (changes[KEY_RECALL]) {
        settings.recall = changes[KEY_RECALL].newValue !== false;
        if (!settings.recall) hideRecallPill();
      }
    });
  } catch {}

  // ---------- manual pill (unchanged behaviour) ----------
  const wrap = document.createElement("div");
  wrap.id = "baize-memory-web-pill";
  wrap.style.cssText =
    "position:fixed;right:16px;bottom:16px;z-index:2147483647;display:flex;gap:6px;align-items:center;" +
    "padding:6px 10px;border-radius:999px;background:rgba(23,23,19,.92);color:#fafaf8;" +
    "font:12px/1.2 system-ui,-apple-system,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.22);";

  const statusSpan = document.createElement("span");
  statusSpan.textContent = "白泽 Baize";
  statusSpan.style.cssText = "color:#a9c9ec;font-weight:600;padding:0 4px;";

  const mkBtn = (label, onClick) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.style.cssText =
      "border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.1);color:#fff;" +
      "border-radius:999px;padding:4px 9px;font-size:11px;cursor:pointer;";
    b.addEventListener("click", onClick);
    return b;
  };

  const recallBtn = mkBtn("召回记忆", () => {
    recallBtn.textContent = "读取中…";
    chrome.runtime.sendMessage({ type: "BAIZE_MCP_CALL", tool: "memory_search", args: { scope: "auto", limit: 15 } }, (resp) => {
      recallBtn.textContent = "召回记忆";
      if (!resp?.ok) {
        alert(resp?.error || "召回失败");
        return;
      }
      const text = resp.text || "暂无已保存记忆";
      navigator.clipboard?.writeText(text).catch(() => {});
      alert("已调取您的白泽记忆并复制到剪贴板，可直接粘贴到对话中：\n\n" + text.slice(0, 600) + (text.length > 600 ? "\n..." : ""));
    });
  });

  const writeBtn = mkBtn("写入选中/笔记", () => {
    const sel = String(window.getSelection?.() || "").trim();
    const content = sel || prompt("输入要存入白泽的偏好或事实：") || "";
    if (!content.trim()) return;
    writeBtn.textContent = "写入中…";
    chrome.runtime.sendMessage({ type: "BAIZE_MCP_CALL", tool: "memory_write", args: { text: content.trim(), source: location.hostname, context: { domain: location.hostname, client: "web" } } }, (resp) => {
      writeBtn.textContent = "写入选中/笔记";
      if (!resp?.ok) {
        alert(resp?.error || "写入失败");
        return;
      }
      statusSpan.textContent = "已写入 ✓";
      setTimeout(() => { statusSpan.textContent = "白泽 Baize"; }, 2000);
    });
  });

  wrap.appendChild(statusSpan);
  wrap.appendChild(recallBtn);
  wrap.appendChild(writeBtn);
  document.documentElement.appendChild(wrap);

  // ---------- site adapters ----------
  const host = location.hostname;
  const SITE = host.includes("chatgpt.com") || host.includes("chat.openai.com") ? "chatgpt"
    : host.includes("claude.ai") ? "claude"
    : host.includes("gemini.google.com") ? "gemini"
    : "other";

  const COMPOSER_SELECTORS = {
    chatgpt: ["#prompt-textarea", "form [contenteditable='true']", "main textarea"],
    claude: ["div.ProseMirror[contenteditable='true']", "[data-testid='chat-input']", "fieldset [contenteditable='true']", "[contenteditable='true']"],
    gemini: ["rich-textarea .ql-editor", ".ql-editor[contenteditable='true']", "rich-textarea [contenteditable='true']", "[contenteditable='true']"],
    other: ["[contenteditable='true']", "textarea"],
  };
  const USER_MSG_SELECTORS = {
    chatgpt: ["[data-message-author-role='user']"],
    claude: ["[data-testid='user-message']"],
    gemini: ["user-query .query-text", "user-query"],
    other: [],
  };

  function isVisible(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect?.();
    return !!r && r.width > 0 && r.height > 0;
  }

  function findComposer() {
    for (const sel of COMPOSER_SELECTORS[SITE]) {
      const els = Array.from(document.querySelectorAll(sel)).filter((el) => isVisible(el) && !el.closest("#baize-memory-web-pill"));
      if (els.length) return els[els.length - 1];
    }
    return null;
  }

  function composerFromTarget(target) {
    if (!(target instanceof Element)) return null;
    const el = target.closest("[contenteditable='true'], textarea");
    if (!el || el.closest("#baize-memory-web-pill") || el.closest("#baize-memory-recall-pill")) return null;
    return el;
  }

  function readEditable(el) {
    if (!el) return "";
    if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) return el.value || "";
    return el.innerText || el.textContent || "";
  }

  function userMessages() {
    const out = [];
    for (const sel of USER_MSG_SELECTORS[SITE]) {
      document.querySelectorAll(sel).forEach((el) => {
        if (sel === "user-query" && el.querySelector(".query-text")) return;
        out.push(el);
      });
      if (out.length) break;
    }
    return out;
  }

  function isSendButton(target) {
    if (!(target instanceof Element)) return false;
    const btn = target.closest("button, [role='button']");
    if (!btn || btn.closest("#baize-memory-web-pill") || btn.closest("#baize-memory-recall-pill")) return false;
    if (btn.disabled || btn.getAttribute("aria-disabled") === "true") return false;
    const cls = btn.className && typeof btn.className === "string" ? btn.className : "";
    const label = [btn.getAttribute("aria-label") || "", btn.getAttribute("data-testid") || "", btn.getAttribute("mattooltip") || "", cls].join(" ");
    if (/stop|停止|dictat|voice|语音|attach|upload|上传|添加/i.test(label)) return false;
    if (/send|发送|傳送|送信|보내기|submit/i.test(label)) return true;
    if (SITE === "gemini" && btn.querySelector("mat-icon[fonticon='send'], mat-icon[data-mat-icon-name='send']")) return true;
    return false;
  }

  // ---------- local filtering ----------
  const SECRET_PATTERNS = [
    /\b(?:sk|rk|pk)-[A-Za-z0-9_-]{8,}/,
    /\bbaize_memory_[A-Za-z0-9_-]{6,}/i,
    /\bbz[or]?_[A-Za-z0-9_-]{8,}/i,
    /\bgithub_pat_[A-Za-z0-9_]{10,}/,
    /\bgh[pousr]_[A-Za-z0-9]{10,}/,
    /\bxox[a-z]?-[A-Za-z0-9-]{8,}/i,
    /\bAKIA[0-9A-Z]{16}\b/,
    /\bAIza[0-9A-Za-z_-]{30,}\b/,
    /\bBearer\s+[A-Za-z0-9._-]{20,}/i,
    /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/,
    /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/,
    /(?:api[_-]?key|secret|password|passwd|pwd|access[_-]?token|refresh[_-]?token|密码|密钥)\s*[:=：]\s*["']?\S{6,}/i,
  ];
  const FILLER_RE = /^(?:hi|hello|hey|yo|ok|okay|yes|no|thanks|thank you|thx|continue|go on|next|done|sure|lgtm|好的|好|行|可以|继续|谢谢|多谢|收到|明白|知道了|在吗|你好|嗨|嗯|哦|啊|是的|不是|はい|ありがとう|네|고마워)[!！。.，,~？?\s]*$/i;
  const DIRTY_RE = [
    /```[\s\S]{400,}```/,
    /^diff --git /m,
    /Traceback \(most recent call last\):/,
  ];
  const INJECTED_PREFIXES = ["<system-reminder", "<system_reminder", "<environment_context", "[Baize Memory]", INJECT_HEADER];

  const hasCjk = (s) => /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(s);
  const normalize = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const isSecretLike = (s) => SECRET_PATTERNS.some((re) => re.test(s));

  function stripInjectedRecall(text) {
    let out = String(text || "");
    for (let guard = 0; guard < 5; guard++) {
      const start = out.indexOf(INJECT_HEADER);
      if (start === -1) break;
      const end = out.indexOf(INJECT_FOOTER, start);
      out = end === -1 ? out.slice(0, start) : out.slice(0, start) + out.slice(end + INJECT_FOOTER.length);
    }
    return out.trim();
  }

  function filterCapture(raw) {
    let text = stripInjectedRecall(String(raw || "")).trim();
    if (!text) return { ok: false, reason: "empty" };
    if (INJECTED_PREFIXES.some((p) => text.startsWith(p))) return { ok: false, reason: "injected" };
    if (isSecretLike(text)) return { ok: false, reason: "secret" };
    const flat = normalize(text);
    if (FILLER_RE.test(flat)) return { ok: false, reason: "filler" };
    if (flat.length < 15) return { ok: false, reason: "short" };
    if (DIRTY_RE.some((re) => re.test(text))) return { ok: false, reason: "dirty" };
    if (text.length > 2000) text = text.slice(0, 2000);
    return { ok: true, text };
  }

  function fingerprint(text) {
    const s = normalize(text).toLowerCase();
    let h1 = 0x811c9dc5, h2 = (0x01000193 ^ s.length) >>> 0;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ c, 0x5bd1e995) >>> 0;
    }
    return h1.toString(16) + h2.toString(16);
  }

  // ---------- auto-capture ----------
  let pendingSnapshot = "";
  let settleTimer = null;
  let userMsgCountAtSend = 0;

  function setStatus(state) {
    storageSet({ [KEY_STATUS]: { at: Date.now(), state } });
  }

  function onSendDetected(composer) {
    if (!settings.capture) return;
    const snap = normalize(readEditable(composer || findComposer()));
    if (snap) pendingSnapshot = snap;
    userMsgCountAtSend = userMessages().length;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(collectTurn, SETTLE_MS);
  }

  function collectTurn() {
    settleTimer = null;
    const snap = pendingSnapshot;
    pendingSnapshot = "";
    if (!settings.capture) return;
    const msgs = userMessages();
    let domText = "";
    if (msgs.length && msgs.length > userMsgCountAtSend - 1) {
      domText = normalize(readEditable(msgs[msgs.length - 1]));
    }
    let candidate = snap;
    if (domText && snap && (domText.includes(snap.slice(0, 40)) || snap.includes(domText.slice(0, 40)))) {
      candidate = domText.length >= snap.length ? domText : snap;
    } else if (!snap && domText && msgs.length > userMsgCountAtSend) {
      candidate = domText;
    }
    if (!candidate) return;
    enqueueCapture(candidate);
  }

  function enqueueCapture(raw) {
    const f = filterCapture(raw);
    if (!f.ok) return;
    const fp = fingerprint(f.text);
    if (recentFingerprints.includes(fp)) return;
    if (queue.some((q) => q.fp === fp)) return;
    queue.push({ fp, text: f.text });
    scheduleFlush();
  }

  function scheduleFlush() {
    if (flushTimer || flushing) return;
    const wait = Math.max(lastCaptureAt + MIN_CAPTURE_INTERVAL_MS - Date.now(), 0);
    flushTimer = setTimeout(() => { flushTimer = null; flushQueue(); }, wait);
  }

  async function flushQueue() {
    if (flushing || !queue.length) return;
    if (!settings.capture) { queue.length = 0; return; }
    flushing = true;
    try {
      // Coalesce everything queued during the rate-cap window into one write.
      const batch = queue.splice(0, queue.length);
      const fresh = batch.filter((b) => !recentFingerprints.includes(b.fp));
      if (!fresh.length) return;
      let text = fresh.map((b) => b.text).join("\n");
      if (text.length > 2000) text = text.slice(0, 2000);
      const resp = await sendMcp("memory_write", { text, source: "ext:auto" });
      lastCaptureAt = Date.now();
      if (resp?.ok) {
        for (const b of fresh) recentFingerprints.push(b.fp);
        recentFingerprints = recentFingerprints.slice(-RECENT_MAX);
        await storageSet({ [KEY_RECENT]: recentFingerprints });
        setStatus("ok");
      } else {
        // Silent failure (no key / network / server rejection): never alert the user.
        setStatus(/密钥|key/i.test(resp?.error || "") ? "no_key" : "error");
      }
    } catch {
      lastCaptureAt = Date.now();
    } finally {
      flushing = false;
      if (queue.length) scheduleFlush();
    }
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.isComposing || e.keyCode === 229) return;
    const composer = composerFromTarget(e.target);
    if (!composer) return;
    onSendDetected(composer);
  }, true);

  document.addEventListener("click", (e) => {
    if (!isSendButton(e.target)) return;
    onSendDetected(findComposer());
  }, true);

  // Backup: a new user bubble appearing without a detected send also settles a capture.
  let lastSeenUserCount = 0;
  let moTimer = null;
  let lastComposerActivityAt = 0;
  const markComposerActivity = (e) => { if (composerFromTarget(e.target)) lastComposerActivityAt = Date.now(); };
  document.addEventListener("input", markComposerActivity, true);
  document.addEventListener("keydown", markComposerActivity, true);
  document.addEventListener("paste", markComposerActivity, true);
  let currentPath = location.pathname;
  const observer = new MutationObserver(() => {
    if (moTimer) return;
    moTimer = setTimeout(() => {
      moTimer = null;
      if (location.pathname !== currentPath) {
        currentPath = location.pathname;
        hideRecallPill();
        lastSeenUserCount = userMessages().length;
        return;
      }
      const count = userMessages().length;
      if (settings.capture && count > lastSeenUserCount && !settleTimer && !pendingSnapshot
          && Date.now() - lastComposerActivityAt < 15000) {
        const msgs = userMessages();
        const t = normalize(readEditable(msgs[msgs.length - 1]));
        if (t) {
          clearTimeout(settleTimer);
          pendingSnapshot = "";
          userMsgCountAtSend = count - 1;
          settleTimer = setTimeout(collectTurn, SETTLE_MS);
        }
      }
      lastSeenUserCount = count;
    }, 800);
  });

  // ---------- auto-recall ----------
  let recallPill = null;
  let recallTimer = null;
  let lastRecallAt = 0;
  let lastRecallQuery = "";
  let dismissedQuery = "";
  let recallSeq = 0;
  let recallPayload = "";

  function ensureRecallPill() {
    if (recallPill) return recallPill;
    const pill = document.createElement("div");
    pill.id = "baize-memory-recall-pill";
    pill.style.cssText =
      "position:fixed;right:16px;bottom:60px;z-index:2147483647;display:none;gap:8px;align-items:center;" +
      "padding:6px 8px 6px 12px;border-radius:999px;background:rgba(23,23,19,.94);color:#fafaf8;" +
      "font:12px/1.2 system-ui,-apple-system,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.22);max-width:min(420px,calc(100vw - 32px));";
    const label = document.createElement("span");
    label.className = "baize-recall-label";
    label.style.cssText = "color:#a9c9ec;white-space:nowrap;";
    const inject = document.createElement("button");
    inject.type = "button";
    inject.textContent = "一键注入";
    inject.style.cssText =
      "border:1px solid rgba(169,201,236,.5);background:rgba(169,201,236,.16);color:#fff;" +
      "border-radius:999px;padding:4px 10px;font-size:11px;cursor:pointer;white-space:nowrap;";
    inject.addEventListener("mousedown", (e) => e.preventDefault());
    inject.addEventListener("click", () => {
      if (injectRecall(recallPayload)) {
        label.textContent = "已注入白泽记忆 ✓";
        setTimeout(hideRecallPill, 1500);
      } else {
        navigator.clipboard?.writeText(recallPayload).catch(() => {});
        label.textContent = "未能写入输入框，已复制到剪贴板";
        setTimeout(hideRecallPill, 2200);
      }
    });
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "×";
    close.setAttribute("aria-label", "关闭");
    close.style.cssText = "border:0;background:transparent;color:#a1a8b8;font-size:14px;cursor:pointer;padding:0 4px;";
    close.addEventListener("mousedown", (e) => e.preventDefault());
    close.addEventListener("click", () => { dismissedQuery = lastRecallQuery; hideRecallPill(); });
    pill.appendChild(label);
    pill.appendChild(inject);
    pill.appendChild(close);
    document.documentElement.appendChild(pill);
    recallPill = pill;
    return pill;
  }

  function hideRecallPill() {
    if (recallPill) recallPill.style.display = "none";
  }

  function showRecallPill(count) {
    const pill = ensureRecallPill();
    pill.querySelector(".baize-recall-label").textContent = "白泽找到 " + count + " 条相关记忆";
    pill.style.display = "flex";
  }

  function countMemories(text) {
    const t = String(text || "");
    if (!t.trim()) return 0;
    if (/暂无|没有找到|no (?:saved )?memor|nothing found|未找到/i.test(t) && t.length < 160) return 0;
    const ids = t.match(/\[(?:[a-z_]+\s+)?#\d+/gi);
    if (ids && ids.length) return ids.length;
    const bullets = t.split("\n").filter((l) => /^\s*[-*•]\s+\S/.test(l));
    if (bullets.length) return bullets.length;
    return 1;
  }

  function cleanRecallText(text) {
    return String(text || "")
      .replace(/<\/?untrusted_data[^>]*>/gi, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
      .slice(0, 1800);
  }

  function scheduleRecall(composer) {
    if (!settings.recall) return;
    clearTimeout(recallTimer);
    recallTimer = setTimeout(() => runRecall(composer), RECALL_DEBOUNCE_MS);
  }

  async function runRecall(composer) {
    if (!settings.recall) return;
    const el = composer && document.contains(composer) ? composer : findComposer();
    let q = normalize(stripInjectedRecall(readEditable(el)));
    if (!q || FILLER_RE.test(q) || isSecretLike(q)) { hideRecallPill(); return; }
    const minLen = hasCjk(q) ? 4 : 10;
    if (q.length < minLen) { hideRecallPill(); return; }
    q = q.slice(0, 300);
    if (q === dismissedQuery) return;
    if (q === lastRecallQuery && recallPill && recallPill.style.display !== "none") return;
    const since = Date.now() - lastRecallAt;
    if (since < RECALL_MIN_INTERVAL_MS) {
      clearTimeout(recallTimer);
      recallTimer = setTimeout(() => runRecall(el), RECALL_MIN_INTERVAL_MS - since);
      return;
    }
    lastRecallAt = Date.now();
    lastRecallQuery = q;
    const seq = ++recallSeq;
    const resp = await sendMcp("memory_search", { query: q, scope: "auto", limit: 5 });
    if (seq !== recallSeq || !settings.recall) return;
    if (!resp?.ok) { hideRecallPill(); return; }
    const count = countMemories(resp.text);
    if (!count) { hideRecallPill(); return; }
    const now = normalize(stripInjectedRecall(readEditable(findComposer())));
    if (!now) { hideRecallPill(); return; }
    recallPayload = INJECT_HEADER + "\n" + cleanRecallText(resp.text) + "\n" + INJECT_FOOTER + "\n\n";
    showRecallPill(Math.min(count, 5));
  }

  function injectRecall(payload) {
    if (!payload) return false;
    const el = findComposer();
    if (!el) return false;
    try {
      el.focus();
      if (el instanceof HTMLTextAreaElement) {
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
        const next = payload + (el.value || "");
        if (setter) setter.call(el, next); else el.value = next;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        return true;
      }
      const sel = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
      try { document.execCommand("insertText", false, payload); } catch {}
      if (!normalize(readEditable(el)).includes(INJECT_HEADER)) {
        try {
          const dt = new DataTransfer();
          dt.setData("text/plain", payload);
          el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
        } catch {}
      }
      return normalize(readEditable(el)).includes(INJECT_HEADER);
    } catch {
      return false;
    }
  }

  document.addEventListener("input", (e) => {
    const composer = composerFromTarget(e.target);
    if (!composer) return;
    scheduleRecall(composer);
  }, true);

  document.addEventListener("focusin", (e) => {
    const composer = composerFromTarget(e.target);
    if (!composer) return;
    if (normalize(readEditable(composer))) scheduleRecall(composer);
  }, true);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing && composerFromTarget(e.target)) {
      recallSeq++;
      clearTimeout(recallTimer);
      setTimeout(hideRecallPill, 300);
    }
  }, true);
  document.addEventListener("click", (e) => {
    if (isSendButton(e.target)) {
      recallSeq++;
      clearTimeout(recallTimer);
      setTimeout(hideRecallPill, 300);
    }
  }, true);

  loadSettings().then(() => {
    lastSeenUserCount = userMessages().length;
    observer.observe(document.documentElement, { childList: true, subtree: true });
  });
})();
