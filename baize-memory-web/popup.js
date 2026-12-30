(() => {
  const CATEGORY_ORDER = ["identity", "assets", "family", "preferences", "work", "skills", "goals", "health", "other"];
  const CATEGORY_LABELS = {
    identity: "身份与背景",
    assets: "资产",
    family: "家庭与关系",
    preferences: "偏好与习惯",
    work: "工作",
    skills: "技能",
    goals: "目标",
    health: "健康",
    other: "其他",
  };

  let activeTab = "portrait";
  let graphSubTab = "skills";
  let selectedDailyDate = "";
  let dailyDates = [];
  let reqId = 0;

  const contentEl = document.getElementById("content");
  const keyPanel = document.getElementById("key-panel");
  const keyInput = document.getElementById("key-input");
  const keyStatus = document.getElementById("key-status");

  function callMcp(tool, args) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage({ type: "BAIZE_MCP_CALL", tool, args: args || {} }, (resp) => {
        if (chrome.runtime.lastError) {
          resolve({ ok: false, error: chrome.runtime.lastError.message });
          return;
        }
        resolve(resp || { ok: false, error: "无响应" });
      });
    });
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function splitLines(text) {
    return String(text || "")
      .split(/(?<=[。！？；\n])/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function parsePortrait(text) {
    const raw = String(text || "");
    const cats = [];
    const re = /^\s*[-*]\s+\*\*([a-zA-Z_]+)\*\*:\s*(.+)$/gm;
    let m;
    while ((m = re.exec(raw)) !== null) {
      const key = m[1].toLowerCase();
      cats.push({ key, body: m[2].trim() });
    }
    if (!cats.length && raw.trim()) {
      const lines = raw.split("\n").filter((l) => !/^##\s*Recent Portrait Entries/i.test(l) && !/^\s*-\s*\[portrait\s*#/i.test(l));
      return [{ key: "other", body: lines.join("\n").trim() }];
    }
    cats.sort((a, b) => {
      if (a.key === "other") return b.key === "other" ? 0 : 1;
      if (b.key === "other") return -1;
      const ia = CATEGORY_ORDER.indexOf(a.key);
      const ib = CATEGORY_ORDER.indexOf(b.key);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    return cats;
  }

  function parseRecallItems(text) {
    const lines = String(text || "").split("\n");
    const items = [];
    for (const line of lines) {
      const m = line.match(/^\s*[-*]\s+\[(?:([a-z_]+)\s+)?#(\d+)(?:\s*·\s*([0-9-]+))?\]\s*(.+)$/i);
      if (m) {
        items.push({ kind: (m[1] || "").toLowerCase(), id: m[2], date: m[3] || "", text: m[4].trim() });
      }
    }
    return items;
  }

  function renderLoading(myId) {
    if (myId !== reqId) return;
    contentEl.innerHTML = `<div class="empty">加载中…</div>`;
  }

  function renderError(msg, myId) {
    if (myId !== reqId) return;
    contentEl.innerHTML = `<div class="empty" style="color:var(--red);">${esc(msg)}</div>`;
  }

  async function loadPortrait() {
    const myId = ++reqId;
    renderLoading(myId);
    const resp = await callMcp("profile_get", {});
    if (myId !== reqId) return;
    if (!resp.ok) return renderError(resp.error, myId);
    const cats = parsePortrait(resp.text);
    if (!cats.length) {
      contentEl.innerHTML = `<div class="empty">暂无已沉淀记忆画像</div>`;
      return;
    }
    contentEl.innerHTML = cats.map((c) => {
      const label = CATEGORY_LABELS[c.key] || c.key;
      const bodyHtml = splitLines(c.body).map((ln) => `<p>${esc(ln)}</p>`).join("");
      return `<div class="card"><div class="card-head"><span class="card-title">${esc(label)}</span></div><div class="card-body">${bodyHtml}</div></div>`;
    }).join("");
  }

  async function loadInstant(query = "") {
    const myId = ++reqId;
    renderLoading(myId);
    const args = { limit: 30 };
    if (query.trim()) args.query = query.trim();
    args.scope = "auto";
    const resp = await callMcp("memory_search", args);
    if (myId !== reqId) return;
    if (!resp.ok) return renderError(resp.error, myId);
    const allItems = parseRecallItems(resp.text);
    const instantOnly = allItems.filter((it) => it.kind !== "portrait");

    const listHtml = instantOnly.length
      ? instantOnly.map((it) => `<div class="card"><div class="card-head"><span class="card-title">#${esc(it.id)}</span><span class="muted">${esc(it.date)}</span></div><div class="card-body">${esc(it.text)}</div></div>`).join("")
      : `<div class="empty">当前暂无瞬时记忆</div>`;

    contentEl.innerHTML = `
      <div class="card">
        <div class="card-title" style="margin-bottom:6px;">快速写入瞬时记忆：</div>
        <textarea id="write-text" placeholder="输入新的偏好、决策或事实…"></textarea>
        <div class="row" style="margin-top:6px;justify-content:space-between;">
          <span id="write-status" class="muted"></span>
          <button id="write-btn" class="btn btn-primary" type="button">写入</button>
        </div>
      </div>
      <div class="row">
        <input id="instant-q" type="text" placeholder="搜索瞬时记忆（留空查看全部）" value="${esc(query)}" style="flex:1;" />
        <button id="instant-search" class="btn" type="button">搜索</button>
      </div>
      ${listHtml}
    `;

    document.getElementById("instant-search").addEventListener("click", () => {
      loadInstant(document.getElementById("instant-q").value);
    });
    document.getElementById("write-btn").addEventListener("click", async () => {
      const text = document.getElementById("write-text").value.trim();
      const ws = document.getElementById("write-status");
      if (!text) return;
      ws.textContent = "写入中…";
      const r = await callMcp("memory_write", { text, source: "chrome_extension", context: { client: "web" } });
      if (!r.ok) {
        ws.textContent = r.error || "写入失败";
        ws.style.color = "var(--red)";
        return;
      }
      ws.textContent = "已写入 ✓";
      ws.style.color = "var(--green)";
      setTimeout(() => loadInstant(query), 500);
    });
  }

  async function loadDaily(dateStr = "") {
    const myId = ++reqId;
    renderLoading(myId);
    const args = {};
    if (dateStr) args.date = dateStr;
    const resp = await callMcp("daily_memory_get", args);
    if (myId !== reqId) return;
    if (!resp.ok) return renderError(resp.error, myId);
    const dates = Array.isArray(resp.structuredContent?.dates) ? resp.structuredContent.dates : dailyDates;
    dailyDates = dates;
    if (!dateStr && dates.length) selectedDailyDate = dates[0];
    else selectedDailyDate = dateStr;

    const chips = dates.slice(0, 14).map((d) =>
      `<button type="button" class="date-chip ${d === selectedDailyDate ? "active" : ""}" data-date="${esc(d)}"><span>${esc(d.slice(5))}</span><span class="dot"></span></button>`
    ).join("");

    contentEl.innerHTML = `
      <div class="card">
        <div class="row" style="justify-content:space-between;">
          <span class="card-title">选择日期</span>
          <input id="daily-date-input" type="date" value="${esc(selectedDailyDate)}" style="width:150px;padding:4px 8px;" />
        </div>
        ${chips ? `<div class="date-chips">${chips}</div>` : ""}
      </div>
      <div class="card">
        <div class="card-body" style="max-height:340px;">${resp.text ? esc(resp.text) : "该日期暂无每日记忆"}</div>
      </div>
    `;

    document.getElementById("daily-date-input").addEventListener("change", (e) => {
      if (e.target.value) loadDaily(e.target.value);
    });
    contentEl.querySelectorAll(".date-chip").forEach((el) => {
      el.addEventListener("click", () => loadDaily(el.dataset.date));
    });
  }

  async function loadStrengthen() {
    const myId = ++reqId;
    renderLoading(myId);
    const resp = await callMcp("memory_strengthen_answer", {});
    if (myId !== reqId) return;
    if (!resp.ok) return renderError(resp.error, myId);
    const text = String(resp.text || "").trim();
    const isEmpty = !text || /no pending|暂无|0\s*questions/i.test(text);

    contentEl.innerHTML = `
      <div class="card">
        <div class="card-title" style="margin-bottom:6px;">快捷操作</div>
        <div class="row">
          <button class="btn btn-sm" data-quick="confirm" type="button">记忆加强</button>
          <button class="btn btn-sm" data-quick="supplement" type="button">附带记忆</button>
          <button class="btn btn-sm" data-quick="forget" type="button">遗忘记忆</button>
        </div>
        <textarea id="str-answer" placeholder="输入补充说明或回答…" style="margin-top:8px;"></textarea>
        <div class="row" style="margin-top:6px;justify-content:space-between;">
          <span id="str-status" class="muted"></span>
          <button id="str-submit" class="btn btn-primary" type="button">提交回答</button>
        </div>
      </div>
      ${isEmpty ? `<div class="empty">当前无待复核加强提问</div>` : `<div class="card"><div class="card-body" style="max-height:280px;">${esc(text)}</div></div>`}
    `;

    contentEl.querySelectorAll("[data-quick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const box = document.getElementById("str-answer");
        const mode = btn.dataset.quick;
        if (mode === "confirm") box.value = "确认属实，保留并加强这条记忆。";
        if (mode === "supplement") box.value = "补充说明：";
        if (mode === "forget") box.value = "请遗忘这条记忆，不再召回。";
        box.focus();
      });
    });
    document.getElementById("str-submit").addEventListener("click", async () => {
      const answer = document.getElementById("str-answer").value.trim();
      const ss = document.getElementById("str-status");
      if (!answer) return;
      ss.textContent = "提交中…";
      const r = await callMcp("memory_strengthen_answer", { answer });
      if (!r.ok) {
        ss.textContent = r.error || "提交失败";
        ss.style.color = "var(--red)";
        return;
      }
      ss.textContent = "已提交 ✓";
      ss.style.color = "var(--green)";
    });
  }

  async function loadConflicts() {
    const myId = ++reqId;
    renderLoading(myId);
    const resp = await callMcp("memory_conflict_resolve", {});
    if (myId !== reqId) return;
    if (!resp.ok) return renderError(resp.error, myId);
    const text = String(resp.text || "").trim();
    if (/^#\s+Memory Portrait/im.test(text) || !text || /no pending|暂无|0\s*conflict/i.test(text)) {
      contentEl.innerHTML = `<div class="empty">当前无待裁决冲突</div>`;
      return;
    }
    contentEl.innerHTML = `<div class="card"><div class="card-head"><span class="card-title">待裁决冲突</span></div><div class="card-body" style="max-height:360px;">${esc(text)}</div></div>`;
  }

  async function loadGraph() {
    const myId = ++reqId;
    renderLoading(myId);
    const proCard = `
      <div class="card">
        <div class="card-head">
          <span class="card-title">多跳关联与时间线推理</span>
          <span class="badge"><span class="dot" style="background:var(--green);"></span>Pro 后台静默引擎</span>
        </div>
        <div class="muted" style="line-height:1.55;">
          在知识库之上自动执行多跳关联召回与双时间线演进，原始关系连线在后台静默索引，不在界面铺开杂乱连线图。
        </div>
      </div>
      <div class="subtabs">
        <button class="tab ${graphSubTab === "skills" ? "active" : ""}" data-sub="skills" type="button">Skills</button>
        <button class="tab ${graphSubTab === "kb" ? "active" : ""}" data-sub="kb" type="button">知识库</button>
      </div>
    `;

    let bodyHtml = "";
    if (graphSubTab === "skills") {
      const resp = await callMcp("skill_list", {});
      if (myId !== reqId) return;
      if (!resp.ok) {
        bodyHtml = `<div class="empty" style="color:var(--red);">${esc(resp.error)}</div>`;
      } else {
        const text = String(resp.text || "").trim();
        bodyHtml = text
          ? `<div class="card"><div class="card-head"><span class="card-title">Skills</span></div><div class="card-body" style="max-height:280px;">${esc(text)}</div></div>`
          : `<div class="empty">暂无已启用 Skills</div>`;
      }
    } else {
      let resp = await callMcp("knowledge_search", { query: "项目 偏好 资产 经验 工作" });
      if (myId !== reqId) return;
      if (!resp.ok || !resp.text || /locked|升级/i.test(resp.text)) {
        const fallback = await callMcp("memory_search", { scope: "auto", limit: 20 });
        if (myId !== reqId) return;
        const fbText = fallback.ok ? fallback.text : resp.error;
        bodyHtml = fbText
          ? `<div class="card"><div class="card-head"><span class="card-title">知识库</span></div><div class="card-body" style="max-height:280px;">${esc(fbText)}</div></div>`
          : `<div class="empty">暂无知识库条目</div>`;
      } else {
        bodyHtml = `<div class="card"><div class="card-head"><span class="card-title">知识库</span></div><div class="card-body" style="max-height:280px;">${esc(resp.text)}</div></div>`;
      }
    }

    contentEl.innerHTML = proCard + bodyHtml;
    contentEl.querySelectorAll("[data-sub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        graphSubTab = btn.dataset.sub;
        loadGraph();
      });
    });
  }

  function loadCurrentTab() {
    if (activeTab === "portrait") return loadPortrait();
    if (activeTab === "instant") return loadInstant("");
    if (activeTab === "daily") return loadDaily(selectedDailyDate);
    if (activeTab === "strengthen") return loadStrengthen();
    if (activeTab === "conflicts") return loadConflicts();
    if (activeTab === "graph") return loadGraph();
  }

  document.querySelectorAll(".tabs .tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tabs .tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeTab = btn.dataset.tab;
      contentEl.innerHTML = "";
      loadCurrentTab();
    });
  });

  document.getElementById("reload").addEventListener("click", loadCurrentTab);
  document.getElementById("toggle-key").addEventListener("click", () => {
    keyPanel.classList.toggle("hidden");
  });

  document.getElementById("save-key").addEventListener("click", () => {
    const key = keyInput.value.trim();
    if (!key || (!key.startsWith("baize_memory_") && !key.startsWith("bz_"))) {
      keyStatus.textContent = "请输入有效的 baize_memory_ 开头密钥";
      keyStatus.className = "status err";
      return;
    }
    BaizeKeyStore.saveBaizeKey(key).then(() => {
      keyInput.value = "";
      keyStatus.textContent = "已保存（非明文加密存储）✓";
      keyStatus.className = "status";
      keyPanel.classList.add("hidden");
      loadCurrentTab();
    }).catch(() => {
      keyStatus.textContent = "保存失败，请重试";
      keyStatus.className = "status err";
    });
  });

  BaizeKeyStore.loadBaizeKey().then((key) => {
    if (key) {
      // Never refill the saved key into the input (no copy-out path);
      // replacing it is paste-new-and-save. No clear button by design.
      keyInput.placeholder = "已保存密钥（••••" + key.slice(-4) + "），粘贴新密钥可覆盖";
      loadCurrentTab();
    } else {
      keyPanel.classList.remove("hidden");
      contentEl.innerHTML = `<div class="empty">请先在上方保存 Baize API Key 后查看记忆</div>`;
    }
  });
  // ---- 自动沉淀 / 自动联想 toggles + last sync status ----
  (() => {
    const KEY_CAPTURE = "baizeAutoCapture";
    const KEY_RECALL = "baizeAutoRecall";
    const KEY_STATUS = "baizeAutoCaptureStatus";
    const captureEl = document.getElementById("auto-capture");
    const recallEl = document.getElementById("auto-recall");
    const statusEl = document.getElementById("auto-status");
    if (!captureEl || !recallEl || !statusEl) return;

    const pad = (n) => String(n).padStart(2, "0");
    const fmtTime = (ts) => {
      const d = new Date(ts);
      const now = new Date();
      const hm = pad(d.getHours()) + ":" + pad(d.getMinutes());
      const sameDay = d.toDateString() === now.toDateString();
      return sameDay ? hm : pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + hm;
    };

    function render(s) {
      const captureOn = s[KEY_CAPTURE] !== false;
      const recallOn = s[KEY_RECALL] !== false;
      captureEl.checked = captureOn;
      recallEl.checked = recallOn;
      const st = s[KEY_STATUS];
      let tail = "尚未同步";
      if (st && st.at) {
        if (st.state === "ok") tail = "最近同步 " + fmtTime(st.at);
        else if (st.state === "no_key") tail = "未配置密钥，暂未同步";
        else tail = "最近同步失败 " + fmtTime(st.at);
      }
      statusEl.textContent = (captureOn ? "自动沉淀已开启" : "自动沉淀已关闭") + " · " + tail
        + (recallOn ? "" : " · 自动联想已关闭");
    }

    const refresh = () => chrome.storage.local.get([KEY_CAPTURE, KEY_RECALL, KEY_STATUS], (s) => render(s || {}));
    captureEl.addEventListener("change", () => chrome.storage.local.set({ [KEY_CAPTURE]: captureEl.checked }, refresh));
    recallEl.addEventListener("change", () => chrome.storage.local.set({ [KEY_RECALL]: recallEl.checked }, refresh));
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && (changes[KEY_CAPTURE] || changes[KEY_RECALL] || changes[KEY_STATUS])) refresh();
    });
    refresh();
  })();
})();
