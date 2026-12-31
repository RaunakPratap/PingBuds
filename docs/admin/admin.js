import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

// Firebase Auth ONLY — zero Firestore, zero Realtime Database!
const firebaseConfig = {
  apiKey: "AIzaSyBHREQffsq_L7l1VEu8AzxPxcErMaikD8g",
  authDomain: "mychat-fdd41.firebaseapp.com",
  projectId: "mychat-fdd41",
  messagingSenderId: "815099639619"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const $ = (id) => document.getElementById(id);

const DEFAULT_EDGE_WORKER = "https://pingbuds-backend.raunakpratap428.workers.dev";
const EDGE_URL_KEY = "pingbuds_worker_url";
const DEFAULT_ADMIN_EMAIL = "raunakpratap428@gmail.com";
const RC_HIST_KEY = "pingbuds_admin_rc_history_v1";
const USERS_PAGE_SIZE = 25;

function getEdgeBase() {
  return (localStorage.getItem(EDGE_URL_KEY) || DEFAULT_EDGE_WORKER).trim().replace(/\/$/, "");
}

async function apiFetch(path, opts = {}) {
  if (!auth.currentUser) throw new Error("Not signed in");
  let tok = await auth.currentUser.getIdToken();
  const headers = {
    Authorization: `Bearer ${tok}`,
    ...(opts.body ? { "Content-Type": "application/json" } : {}),
    ...(opts.headers || {})
  };
  let res = await fetch(`${getEdgeBase()}${path}`, { ...opts, headers });
  if (res.status === 401) {
    tok = await auth.currentUser.getIdToken(true);
    res = await fetch(`${getEdgeBase()}${path}`, {
      ...opts,
      headers: { ...headers, Authorization: `Bearer ${tok}` }
    });
  }
  const txt = await res.text();
  let data;
  try { data = JSON.parse(txt); } catch { data = { ok: false, error: `HTTP ${res.status}` }; }
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

let allUsers = [], pendingDocs = [], callDocs = [];
let adminBannedDevices = {}, appConfigCache = {};
let selectedIds = new Set(), currentFilter = "all", autoTimer = null;
let usersPage = 1, cloudAuditLogs = [];
let __allTickets = [], __ticketFilter = "all";

function normalizeUser(u) {
  return {
    ...u,
    id: String(u.uid || u.id || "").toUpperCase(),
    isBanned: !!u.is_banned || !!u.isBanned,
    fcmToken: u.has_fcm_token ? "registered" : (u.fcmToken || ""),
    lastSeenMs: Number(u.last_seen_ms || u.lastSeenMs || 0),
    adminNotice: u.admin_notice || u.adminNotice || "",
    deviceModel: u.device_model || u.deviceModel || "",
    phoneDisplay: u.phone || u.phoneDisplay || "",
    maxMediaSizeMb: Number(u.max_media_size_mb || 0),
    isDiscoverable: u.is_discoverable !== 0
  };
}

function escapeHtml(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function toast(msg) {
  const el = $("toast"); if (!el) return;
  el.textContent = msg; el.style.display = "block";
  clearTimeout(toast._t); toast._t = setTimeout(() => { el.style.display = "none"; }, 3200);
}
function formatLastSeen(ms) {
  if (!ms) return "Never";
  const d = new Date(Number(ms)), m = Math.floor((Date.now() - d.getTime()) / 60000);
  if (m < 1) return "Just now"; if (m < 60) return m + "m ago";
  const h = Math.floor(m / 60); if (h < 24) return h + "h ago";
  return d.toLocaleDateString() + " " + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
function isReallyOnline(uOrId) {
  const u = typeof uOrId === "string" ? allUsers.find((x) => x.id === uOrId.toUpperCase()) : uOrId;
  if (!u) return false;
  const last = Number(u.lastSeenMs || 0);
  return last > 0 && (Date.now() - last) <= 120000;
}

async function logAudit(msg) {
  const entry = { t: new Date().toLocaleTimeString(), ts: Date.now(), m: msg, by: auth.currentUser?.email || "admin" };
  const logs = JSON.parse(localStorage.getItem("pb_audit") || "[]");
  logs.unshift(entry);
  localStorage.setItem("pb_audit", JSON.stringify(logs.slice(0, 60)));
  if (auth.currentUser) {
    try {
      const r = await apiFetch("/api/admin/audit", { method: "POST", body: JSON.stringify(entry) });
      if (Array.isArray(r.logs)) cloudAuditLogs = r.logs;
    } catch (e) {
      toast("Audit D1 sync failed: " + (e.message || "error"));
    }
  }
  renderAudit();
}
async function loadCloudAuditLogs() {
  if (!auth.currentUser) throw new Error("Not signed in");
  const r = await apiFetch("/api/admin/audit");
  cloudAuditLogs = Array.isArray(r.logs) ? r.logs : [];
  renderAudit();
  return cloudAuditLogs;
}
function renderAudit() {
  const logs = cloudAuditLogs.length ? cloudAuditLogs : JSON.parse(localStorage.getItem("pb_audit") || "[]");
  if ($("bdgAudit")) $("bdgAudit").textContent = logs.length;
  if ($("auditList")) {
    $("auditList").innerHTML = logs.length
      ? logs.map((l) => `<div style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.08);"><span style="color:var(--cyan)">[${escapeHtml(l.t)}]</span> ${escapeHtml(l.m)} ${l.by ? `<span class="sub">(${escapeHtml(l.by)})</span>` : ""}</div>`).join("")
      : "No actions recorded yet.";
  }
}
$("syncAuditBtn")?.addEventListener("click", async () => {
  try {
    await loadCloudAuditLogs();
    toast("Audit log synced from D1");
  } catch (e) {
    toast("Audit sync failed: " + (e.message || "error"));
  }
});
$("clearAuditBtn")?.addEventListener("click", async () => {
  if (!auth.currentUser) return toast("Sign in first.");
  try {
    await apiFetch("/api/admin/audit", { method: "DELETE" });
    localStorage.removeItem("pb_audit");
    cloudAuditLogs = [];
    renderAudit();
    toast("Audit log cleared from D1");
  } catch (e) {
    toast("Failed to clear audit log: " + (e.message || "error"));
  }
});
renderAudit();

// Navigation & Theme
const openDrawer = () => { $("sidebar")?.classList.add("open"); $("drawerBackdrop")?.classList.add("open"); };
const closeDrawer = () => { $("sidebar")?.classList.remove("open"); $("drawerBackdrop")?.classList.remove("open"); };
$("hamburgerBtn")?.addEventListener("click", openDrawer);
$("drawerBackdrop")?.addEventListener("click", closeDrawer);

window.__goTab = (tab) => document.querySelector(`.nav-item[data-tab="${tab}"]`)?.click();
document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-pane").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    $("tab-" + btn.dataset.tab)?.classList.add("active");
    if ($("pageTitle")) $("pageTitle").textContent = btn.dataset.label || btn.textContent;
    closeDrawer();
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    e.preventDefault(); window.__goTab("users"); $("userSearch")?.focus();
  }
});

if ($("adminEmailFilter")) $("adminEmailFilter").value = localStorage.getItem("pb_admin_email") || DEFAULT_ADMIN_EMAIL;
const applyTheme = (t) => {
  document.body.classList.remove("theme-midnight", "theme-emerald", "theme-light");
  if (t === "midnight") document.body.classList.add("theme-midnight");
  if (t === "emerald") document.body.classList.add("theme-emerald");
  if (t === "light") document.body.classList.add("theme-light");
  if ($("themeSelect")) $("themeSelect").value = t;
  localStorage.setItem("pb_admin_theme", t);
};
applyTheme(localStorage.getItem("pb_admin_theme") || "cyber");
$("themeSelect")?.addEventListener("change", (e) => applyTheme(e.target.value));
$("quickThemeBtn")?.addEventListener("click", () => applyTheme((localStorage.getItem("pb_admin_theme") || "cyber") === "light" ? "cyber" : "light"));

function showAuthError(err) {
  const code = (err && err.code) || "";
  $("authFixBanner")?.classList.remove("hidden");
  if (code === "auth/unauthorized-domain") {
    if ($("authFixTitle")) $("authFixTitle").textContent = "Domain not authorized in Firebase (" + location.hostname + ")";
    if ($("authFixBody")) $("authFixBody").innerHTML = `Open Firebase Auth → <strong>Authorized domains → Add domain</strong> → paste <strong class="mono">${escapeHtml(location.hostname)}</strong>.`;
  } else {
    if ($("authFixTitle")) $("authFixTitle").textContent = "Sign-in error (" + (code || "error") + ")";
    if ($("authFixBody")) $("authFixBody").textContent = (err && err.message) || "Verify Firebase Auth settings.";
  }
  toast("Sign-in error: " + (code || "see banner"));
}

// GitHub Releases
async function loadGitHubReleases() {
  try {
    const res = await fetch("https://api.github.com/repos/RaunakPratap/PingBuds/releases?per_page=20");
    const releases = await res.json();
    if (!Array.isArray(releases)) return;
    let total = 0, maxRel = 1;
    const rows = releases.map((r) => {
      const asset = (r.assets || [])[0];
      const dl = (r.assets || []).reduce((a, x) => a + (x.download_count || 0), 0);
      total += dl; if (dl > maxRel) maxRel = dl;
      return { tag: r.tag_name || "?", dl, sizeMb: asset ? ((asset.size || 0) / 1048576).toFixed(1) + " MB" : "", date: (r.published_at || "").slice(0, 10), url: asset ? asset.browser_download_url : r.html_url };
    });
    if ($("kpiDownloads")) $("kpiDownloads").textContent = total.toLocaleString();
    if ($("bdgDl")) $("bdgDl").textContent = total.toLocaleString();
    if ($("dlTabTotal")) $("dlTabTotal").textContent = total.toLocaleString();
    if ($("dlTabUsers")) $("dlTabUsers").textContent = allUsers.length.toLocaleString();
    if (rows[0]) {
      if ($("kpiLatestVer")) $("kpiLatestVer").textContent = "Latest: " + rows[0].tag + " (" + rows[0].sizeMb + ")";
      if ($("dlTabLatest")) $("dlTabLatest").textContent = rows[0].dl.toLocaleString();
      if ($("dlTabLatestSub")) $("dlTabLatestSub").textContent = rows[0].tag + " • " + rows[0].sizeMb + " • " + rows[0].date;
    }
    const html = (list) => list.map((r) => `
      <div class="rel-card">
        <div class="rel-meta">
          <span><strong style="font-size:15px;">${escapeHtml(r.tag)}</strong> <span class="sub" style="margin-left:6px;">${escapeHtml(r.date)} • ${escapeHtml(r.sizeMb)}</span></span>
          <span class="controls">
            <strong style="color:var(--cyan);font-size:14px;">${r.dl.toLocaleString()} downloads</strong>
            <a class="btn btn-sm btn-primary" href="${escapeHtml(r.url)}" target="_blank" rel="noopener">APK</a>
            <button class="btn btn-sm" onclick="window.__copyText('${escapeHtml(r.url)}')">Copy Link</button>
          </span>
        </div>
        <div class="bar-bg"><div class="bar-fill" style="width:${Math.max(3, Math.round((r.dl / maxRel) * 100))}%"></div></div>
      </div>`).join("");
    if ($("overviewReleases")) $("overviewReleases").innerHTML = html(rows.slice(0, 5));
    if ($("releasesList")) $("releasesList").innerHTML = html(rows);
    const topChart = rows.slice(0, 6).reverse();
    if (topChart.length && $("chartDownloadsSvg")) {
      const w = 360, h = 128, bw = Math.floor((w - 24) / topChart.length) - 8;
      const bars = topChart.map((r, i) => {
        const bh = Math.max(8, Math.round((r.dl / maxRel) * 84));
        const x = 16 + i * (bw + 8), y = 98 - bh;
        return `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="url(#pbGrad)"/><text x="${x + bw/2}" y="114" fill="currentColor" font-size="9.5" text-anchor="middle" opacity="0.75">${escapeHtml(r.tag.replace(/^v/, ""))}</text><text x="${x + bw/2}" y="${y - 4}" fill="var(--cyan)" font-size="9.5" font-weight="700" text-anchor="middle">${r.dl}</text>`;
      }).join("");
      $("chartDownloadsSvg").innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;"><defs><linearGradient id="pbGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#22d3ee"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs>${bars}</svg>`;
    }
  } catch { if ($("releasesList")) $("releasesList").textContent = "Unable to load GitHub Releases."; }
}

function updateBulkBar() {
  const n = selectedIds.size;
  $("bulkBar")?.classList.toggle("hidden", n === 0);
  if ($("bulkCount")) $("bulkCount").textContent = n + " selected";
}

function renderUsersAndOverview() {
  const onlineList = allUsers.filter((u) => isReallyOnline(u));
  const banned = allUsers.filter((u) => u.isBanned).length;
  const fcm = allUsers.filter((u) => !!u.fcmToken).length;
  if ($("kpiOnline")) $("kpiOnline").textContent = onlineList.length;
  if ($("bdgOnline")) $("bdgOnline").textContent = onlineList.length;
  if ($("kpiUsers")) $("kpiUsers").textContent = allUsers.length;
  if ($("bdgUsers")) $("bdgUsers").textContent = allUsers.length;
  if ($("dlTabUsers")) $("dlTabUsers").textContent = allUsers.length.toLocaleString();
  if ($("kpiBannedSub")) $("kpiBannedSub").textContent = `Banned: ${banned} • FCM: ${fcm}`;
  populateRcUserSelect();

  if ($("livePresenceList")) {
    $("livePresenceList").innerHTML = onlineList.length
      ? onlineList.map((u) => `<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid rgba(255,255,255,0.08);"><span><span class="dot dot-on"></span><strong>${escapeHtml(u.name || u.id)}</strong> <span class="mono sub">${escapeHtml(u.id)}</span></span><span class="sub">${escapeHtml(formatLastSeen(u.lastSeenMs))}</span></div>`).join("")
      : `<div class="sub">No devices active in the last 2 minutes.</div>`;
  }

  const q = ($("userSearch")?.value || "").trim().toLowerCase();
  const sortBy = $("userSort")?.value || "recent";
  const filtered = allUsers.filter((u) => {
    if (currentFilter === "online" && !isReallyOnline(u)) return false;
    if (currentFilter === "banned" && !u.isBanned) return false;
    if (currentFilter === "nofcm" && u.fcmToken) return false;
    if (currentFilter === "hidden" && u.isDiscoverable !== false) return false;
    return !q || [u.name, u.id, u.username, u.email].some((v) => String(v || "").toLowerCase().includes(q));
  }).sort((a, b) => {
    if (sortBy === "name") return String(a.name || "").localeCompare(String(b.name || ""));
    if (sortBy === "id") return String(a.id).localeCompare(String(b.id));
    return (b.lastSeenMs || 0) - (a.lastSeenMs || 0);
  });

  const active24h = allUsers.filter((u) => u.lastSeenMs > 0 && (Date.now() - u.lastSeenMs) <= 86400000).length;
  if ($("chartUsersSvg")) {
    const maxU = Math.max(1, allUsers.length);
    const series = [
      { lbl: "Total", v: allUsers.length, c: "#22d3ee" },
      { lbl: "24h", v: active24h, c: "#a78bfa" },
      { lbl: "Online", v: onlineList.length, c: "#34d399" },
      { lbl: "FCM", v: fcm, c: "#60a5fa" },
      { lbl: "Banned", v: banned, c: "#fb7185" }
    ];
    $("chartUsersSvg").innerHTML = `<svg viewBox="0 0 360 128" style="width:100%;height:auto;">${series.map((s, i) => {
      const bw = 50, x = 22 + i * 66, bh = Math.max(6, Math.round((s.v / maxU) * 82)), y = 98 - bh;
      return `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="${s.c}" opacity="0.88"/><text x="${x + bw/2}" y="${y - 4}" fill="${s.c}" font-size="10.5" font-weight="800" text-anchor="middle">${s.v}</text><text x="${x + bw/2}" y="114" fill="currentColor" font-size="10" text-anchor="middle" opacity="0.75">${s.lbl}</text>`;
    }).join("")}</svg>`;
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / USERS_PAGE_SIZE));
  if (usersPage > totalPages) usersPage = totalPages;
  if (usersPage < 1) usersPage = 1;
  const startIdx = (usersPage - 1) * USERS_PAGE_SIZE;
  const paged = filtered.slice(startIdx, startIdx + USERS_PAGE_SIZE);
  if ($("usersPageInfo")) $("usersPageInfo").textContent = `Page ${usersPage} of ${totalPages} • ${filtered.length} users`;
  if ($("usersPrevBtn")) $("usersPrevBtn").disabled = usersPage <= 1;
  if ($("usersNextBtn")) $("usersNextBtn").disabled = usersPage >= totalPages;

  if ($("usersTbody")) {
    $("usersTbody").innerHTML = paged.length ? paged.map((u) => {
      const online = isReallyOnline(u);
      const chk = selectedIds.has(u.id) ? "checked" : "";
      return `<tr class="click-row" onclick="window.__openUser('${escapeHtml(u.id)}')">
        <td onclick="event.stopPropagation()"><input type="checkbox" ${chk} onchange="window.__toggleSel('${escapeHtml(u.id)}', this.checked)" /></td>
        <td><strong>${escapeHtml(u.name || "(No name)")}</strong>${u.isBanned ? ' <span class="tag tag-ban">Banned</span>' : ''}${u.maxMediaSizeMb > 0 ? ` <span class="tag tag-warn">${u.maxMediaSizeMb}MB cap</span>` : ''}<div class="sub">${escapeHtml(u.email || (u.username ? "@" + u.username : ""))}${u.phoneDisplay ? ' • 📞 ' + escapeHtml(u.phoneDisplay) : ''}${u.deviceModel ? ' • 📱 ' + escapeHtml(u.deviceModel) : ''}</div></td>
        <td class="mono">${escapeHtml(u.id)}</td>
        <td>${u.fcmToken ? '<span class="tag tag-ok">OK</span>' : '<span class="tag tag-warn">Miss</span>'}</td>
        <td>${online ? '<span class="dot dot-on"></span><strong style="color:var(--green)">Online</strong>' : '<span class="dot dot-off"></span><span class="sub">' + escapeHtml(formatLastSeen(u.lastSeenMs)) + '</span>'}</td>
        <td onclick="event.stopPropagation()"><div class="actions-cell">
          <button class="btn btn-sm btn-primary" onclick="window.__sendUserNotice('${escapeHtml(u.id)}')">Notice</button>
          <button class="btn btn-sm ${u.isBanned ? "btn-primary" : "btn-warn"}" onclick="window.__toggleBan('${escapeHtml(u.id)}', ${!u.isBanned})">${u.isBanned ? "Unban" : "Ban"}</button>
          <button class="btn btn-sm btn-danger" onclick="window.__deleteUser('${escapeHtml(u.id)}')">Del</button>
        </div></td>
      </tr>`;
    }).join("") : `<tr><td colspan="6" class="sub">No matching users in Cloudflare D1.</td></tr>`;
  }
  updateBulkBar();
}

function renderRelayTables() {
  if ($("kpiPending")) $("kpiPending").textContent = pendingDocs.length;
  if ($("kpiQueue")) $("kpiQueue").textContent = pendingDocs.length;
  if ($("bdgQueue")) $("bdgQueue").textContent = pendingDocs.length;
  if ($("bdgRelay")) $("bdgRelay").textContent = pendingDocs.length + callDocs.length;
  if ($("kpiCallsSub")) $("kpiCallsSub").textContent = "Active Calls: " + callDocs.length;
  if ($("kpiQueueSub")) $("kpiQueueSub").textContent = `Offline D1: ${pendingDocs.length}`;
  if ($("pendingTbody")) {
    $("pendingTbody").innerHTML = pendingDocs.length ? pendingDocs.slice(0, 60).map((d) =>
      `<tr><td class="mono">${escapeHtml(String(d.msg_id || "").slice(0, 14))}</td><td>${escapeHtml(d.type || "?")}</td><td class="mono sub">${escapeHtml(d.from_uid || "")}→${escapeHtml(d.to_uid || "")}</td><td><button class="btn btn-danger btn-sm" onclick="window.__chDeleteOffline('${escapeHtml(d.msg_id)}')">Del</button></td></tr>`
    ).join("") : `<tr><td colspan="4" class="sub">Clean! Zero pending D1 messages.</td></tr>`;
  }
  if ($("callsTbody")) {
    $("callsTbody").innerHTML = callDocs.length ? callDocs.slice(0, 60).map((d) =>
      `<tr><td class="mono">${escapeHtml(String(d.call_id || "").slice(0, 16))}</td><td>${escapeHtml(d.status || "?")}</td><td><button class="btn btn-danger btn-sm" onclick="window.__deleteCall('${escapeHtml(d.call_id)}')">Del</button></td></tr>`
    ).join("") : `<tr><td colspan="3" class="sub">Clean! Zero active calls.</td></tr>`;
  }
}

async function loadAllAdminData() {
  if (!auth.currentUser) return;
  try {
    const d = await apiFetch("/api/admin/dashboard?usersLimit=500&usersOffset=0");
    let loadedUsers = (d.users || []).map(normalizeUser);
    const totalUsers = Number(d.totalUsers || loadedUsers.length);
    if (d.usersTruncated && loadedUsers.length < totalUsers) {
      let offset = loadedUsers.length;
      while (offset < totalUsers) {
        const page = await apiFetch(`/api/admin/users?limit=500&offset=${offset}`);
        const batch = (page.users || []).map(normalizeUser);
        if (!batch.length) break;
        loadedUsers = loadedUsers.concat(batch);
        offset += batch.length;
      }
    }
    allUsers = loadedUsers;
    const ovR = d.overview || {};
    pendingDocs = ovR.offlineList || [];
    callDocs = d.calls || [];
    appConfigCache = d.config || {};
    cloudAuditLogs = Array.isArray(d.audit) ? d.audit : cloudAuditLogs;
    __allTickets = d.tickets || [];
    if ($("bdgTickets")) $("bdgTickets").textContent = __allTickets.filter((t) => t.status !== "RESOLVED" && t.status !== "CLOSED").length;
    if ($("lastRefreshed")) $("lastRefreshed").textContent = new Date().toLocaleTimeString();

    applyConfigToForms(appConfigCache);
    renderDiagnostics({ diagnostics: d.diagnostics || {} });
    renderUsersAndOverview();
    renderRelayTables();
    renderCloudHub(ovR);
    renderFilteredTickets();
    renderAudit();
  } catch (e) {
    toast("Cloudflare Admin API error: " + (e.message || e));
  }
}

function applyConfigToForms(cfg) {
  const ac = cfg.admin_config || {};
  const st = ac.appState || {};
  if ($("cfgThrottleMedia")) $("cfgThrottleMedia").checked = !!ac.throttleMedia;
  if ($("throttleBadge")) {
    $("throttleBadge").textContent = ac.throttleMedia ? "TEXT-ONLY THROTTLE" : "Media: Normal";
    $("throttleBadge").className = ac.throttleMedia ? "tag tag-ban" : "tag tag-ok";
  }
  if ($("cfgMaintMode")) $("cfgMaintMode").checked = !!st.maintenanceMode;
  if ($("cfgMinVer")) $("cfgMinVer").value = st.minVersionCode || 30;
  if ($("cfgApkUrl")) $("cfgApkUrl").value = st.latestApkUrl || "https://github.com/RaunakPratap/PingBuds/releases/latest";
  if ($("cfgMaintMsg")) $("cfgMaintMsg").value = st.maintenanceMessage || "";
  adminBannedDevices = ac.bannedDevices || {};
  const ids = Object.keys(adminBannedDevices).filter((k) => adminBannedDevices[k]);
  if ($("bannedDevicesList")) {
    $("bannedDevicesList").innerHTML = ids.length
      ? ids.map((id) => `<span class="tag tag-ban" style="margin:3px;">${escapeHtml(id)} <button class="btn btn-sm" style="padding:1px 5px;margin-left:4px;" onclick="window.__unbanDevice('${escapeHtml(id)}')">✕</button></span>`).join("")
      : "No banned devices.";
  }
  const ff = cfg.feature_flags || {};
  if ($("flagSignups")) $("flagSignups").checked = ff.allowNewSignups !== false;
  if ($("flagChat")) $("flagChat").checked = ff.allowChat !== false;
  if ($("flagCalls")) $("flagCalls").checked = ff.allowCalls !== false;
  if ($("flagWalkie")) $("flagWalkie").checked = ff.allowWalkieTalkie !== false;
  if ($("flagMedia")) $("flagMedia").checked = ff.allowMediaRelay !== false;
  if ($("flagMaxMediaMb")) $("flagMaxMediaMb").value = ff.maxMediaSizeMb || 50;
  if ($("flagMinVer")) $("flagMinVer").value = ff.minVersionCode || 0;

  const gn = cfg.global_notice || {};
  if ($("noticeEnabled")) $("noticeEnabled").checked = !!gn.enabled;
  if ($("noticeMaintenance")) $("noticeMaintenance").checked = !!gn.maintenance;
  if ($("noticeShowCount")) $("noticeShowCount").value = String(gn.maxShowCount || 1);
  if ($("noticeTitle")) $("noticeTitle").value = gn.title || "";
  if ($("noticeBody")) $("noticeBody").value = gn.body || "";

  const um = cfg.update_manifest || cfg.app_update || {};
  if ($("updVersionCode") && (um.latest_version_code !== undefined || um.versionCode !== undefined)) $("updVersionCode").value = um.latest_version_code || um.versionCode || "";
  if ($("updVersionName") && um.versionName !== undefined) $("updVersionName").value = um.versionName || "";
  if ($("updApkUrl") && (um.apk_download_url || um.apkUrl)) $("updApkUrl").value = um.apk_download_url || um.apkUrl || "";
  if ($("updChangelog") && (um.update_message || um.changelog)) $("updChangelog").value = um.update_message || um.changelog || "";
}

function renderDiagnostics(diagR) {
  const dMap = diagR?.diagnostics || {};
  const lastCall = dMap.lastCallDiag;
  if ($("hLastCallDiag")) {
    if (lastCall && lastCall.step && (!lastCall.ts || (Date.now() - Number(lastCall.ts)) <= 30 * 60 * 1000)) {
      const ago = lastCall.ts ? Math.max(0, Math.round((Date.now() - Number(lastCall.ts)) / 1000)) + "s ago" : "";
      $("hLastCallDiag").textContent = `[${lastCall.role || "?"}] ${lastCall.step}${lastCall.detail ? " • " + lastCall.detail : ""}${ago ? " (" + ago + ")" : ""}`;
    } else {
      $("hLastCallDiag").textContent = "No recent call diagnostic (auto-expires after 30m).";
    }
  }
  if ($("hLastCrashWrap")) {
    const c = dMap.lastCrash;
    if (c && c.stack) {
      const ago = c.ts ? Math.max(0, Math.round((Date.now() - Number(c.ts)) / 1000)) + "s ago" : "";
      $("hLastCrashWrap").innerHTML = `<details class="ticket-card" style="padding:8px 10px;border-radius:10px;background:rgba(255,70,85,0.10);border:1px solid rgba(255,70,85,0.28);"><summary style="cursor:pointer;font-size:12px;font-weight:700;color:var(--red);">Last Crash: ${escapeHtml(c.model || "Device")} • ${escapeHtml(c.version || "")} ${ago ? "(" + ago + ")" : ""}</summary><pre class="mono" style="margin-top:8px;white-space:pre-wrap;font-size:10.5px;max-height:200px;overflow:auto;color:#ffd3d8;">${escapeHtml(c.android || "")}\n${escapeHtml(c.stack)}</pre></details>`;
    } else {
      $("hLastCrashWrap").innerHTML = "";
    }
  }
}

function renderCloudHub(cfData) {
  const sumBox = $("chSummaryGrid");
  const mediaBox = $("chMediaTable");
  const offBox = $("chOfflineTable");
  const stBox = $("chStatusTable");
  const mb = cfData?.ok ? ((cfData.mediaBytes || 0) / (1024 * 1024)).toFixed(2) : "—";
  const card = (l, v, c = "#38bdf8") => `<div style="padding:11px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.10);"><div style="font-size:10px;opacity:0.7;text-transform:uppercase;font-weight:700;">${l}</div><div style="font-size:16px;font-weight:800;color:${c};margin-top:3px;">${v}</div></div>`;
  if (sumBox) sumBox.innerHTML = [
    card("CF Worker", cfData?.ok ? "LIVE ✅" : "ERR", cfData?.ok ? "#10b981" : "#fb7185"),
    card("D1 Users", cfData?.ok ? cfData.users : "—", "#10b981"),
    card("D1 Offline Msgs", cfData?.ok ? cfData.offlineMessages : "—", "#38bdf8"),
    card("Active Calls", cfData?.ok ? (cfData.activeCalls || 0) : "—", "#a855f7"),
    card("B2 Media", cfData?.ok ? `${cfData.mediaCount} (${mb} MB)` : "—", "#f59e0b"),
    card("D1 Status (24h)", cfData?.ok ? cfData.activeStatuses : "—", "#a855f7"),
    card("Remote Queue", cfData?.ok ? cfData.remoteQueue : "—", "#fb7185"),
    card("B2 Retry Queue", cfData?.ok ? (cfData.cleanupRetries || 0) : "—", cfData?.cleanupRetries > 0 ? "#f59e0b" : "#10b981"),
    card("Secrets", cfData?.ok ? `${cfData.b2Configured ? "B2 ✅" : "B2 ❌"} • ${cfData.fcmConfigured ? "FCM ✅" : "FCM ❌"} • ${cfData.turnConfigured ? "TURN ✅" : "TURN ❌"}` : "—", "#10b981")
  ].join("");

  const mList = cfData?.mediaList || [];
  if (mediaBox) mediaBox.innerHTML = mList.length ? mList.map((m) =>
    `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 9px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);"><span><b>${escapeHtml(m.kind)}</b> ${escapeHtml(m.media_id)} • ${((m.total_size || 0)/1024).toFixed(1)} KB • ${escapeHtml(m.status)}</span><button class="btn btn-sm btn-danger" onclick="window.__chDeleteMedia('${escapeHtml(m.media_id)}')">Delete</button></div>`
  ).join("") : `<div class="sub">No B2 media objects stored (0 bytes used).</div>`;

  const oList = cfData?.offlineList || [];
  if (offBox) offBox.innerHTML = oList.length ? oList.map((m) =>
    `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 9px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);"><span><b>${escapeHtml(m.type)}</b> ${escapeHtml(m.from_uid)} → ${escapeHtml(m.to_uid)} • ${new Date(m.timestamp_ms || 0).toLocaleString()}</span><button class="btn btn-sm btn-danger" onclick="window.__chDeleteOffline('${escapeHtml(m.msg_id)}')">Delete</button></div>`
  ).join("") : `<div class="sub">No pending D1 offline messages.</div>`;

  const sList = cfData?.statusList || [];
  if (stBox) stBox.innerHTML = sList.length ? sList.map((s) =>
    `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 9px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);"><span><b>${escapeHtml(s.type)}</b> ${escapeHtml(s.owner_name || s.owner_uid)} • ${escapeHtml(s.privacy_mode)}</span><button class="btn btn-sm btn-danger" onclick="window.__chDeleteD1Status('${escapeHtml(s.status_id)}')">Delete</button></div>`
  ).join("") : `<div class="sub">No active 24h statuses on Cloudflare D1.</div>`;

  const ovGrid = $("ovCfQuotaGrid");
  const ovTag = $("ovCfStatusTag");
  if (ovTag) {
    ovTag.innerHTML = cfData?.ok ? `<span class="cf-status-dot"></span>Cloudflare Edge LIVE` : "Offline / Err";
    ovTag.className = cfData?.ok ? "tag tag-ok" : "tag tag-warn";
  }
  if (ovGrid) {
    const clickCard = (label, val, color, tab) => `<div class="ov-card-click" onclick="window.__goTab('${tab}')" style="padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:rgba(255,255,255,0.03);"><div class="kpi-label">${label}</div><div style="font-size:17px;font-weight:900;color:${color};margin-top:3px;">${val}</div></div>`;
    ovGrid.innerHTML = [
      clickCard("D1 Users", cfData?.ok ? `${cfData.users}` : "—", "#10b981", "users"),
      clickCard("Offline Queue", cfData?.ok ? `${cfData.offlineMessages}` : "—", cfData?.offlineMessages > 0 ? "#f59e0b" : "#38bdf8", "cloudhub"),
      clickCard("Active Calls", cfData?.ok ? `${cfData.activeCalls || 0}` : "—", "#a855f7", "cloudhub"),
      clickCard("24h Status", cfData?.ok ? `${cfData.activeStatuses}` : "—", "#a855f7", "cloudhub"),
      clickCard("B2 Media", cfData?.ok ? `${cfData.mediaCount} (${mb} MB)` : "—", "#f59e0b", "cloudhub"),
      clickCard("Remote Queue", cfData?.ok ? `${cfData.remoteQueue}` : "—", cfData?.remoteQueue > 0 ? "#fb7185" : "#10b981", "remotecontrol"),
      clickCard("Secrets", cfData?.ok ? `${cfData.b2Configured ? "B2 ✅" : "B2 ❌"} ${cfData.fcmConfigured ? "FCM ✅" : "FCM ❌"} ${cfData.turnConfigured ? "TURN ✅" : "TURN ❌"}` : "—", "#10b981", "cloudhub"),
      clickCard("Cleanup Retries", cfData?.ok ? `${cfData.cleanupRetries || 0}` : "—", cfData?.cleanupRetries > 0 ? "#f59e0b" : "#10b981", "cloudhub")
    ].join("") +
    `<div class="cf-limits-strip" style="grid-column:1 / -1;">
      <div class="cf-limit-pill"><strong>Workers Free</strong>100,000 req/day • 10ms CPU</div>
      <div class="cf-limit-pill"><strong>D1 SQLite Free</strong>5 GB • 5M reads / 100K writes/day</div>
      <div class="cf-limit-pill"><strong>Durable Objects</strong>Sharded per-user • Free SQLite tier</div>
      <div class="cf-limit-pill"><strong>Backblaze B2 Free</strong>10 GB storage • $0 egress via CF</div>
    </div>`;
  }
  if ($("ovB2BarTxt") && cfData?.ok) {
    const mbNum = (cfData.mediaBytes || 0) / (1024 * 1024);
    $("ovB2BarTxt").textContent = `${mbNum.toFixed(2)} MB / 10240 MB (${((mbNum / 10240) * 100).toFixed(2)}%)`;
    if ($("ovB2Bar")) $("ovB2Bar").style.width = `${Math.max(1, Math.min(100, (mbNum / 10240) * 100))}%`;
  }
}

// Admin Actions
$("btnClearDiag")?.addEventListener("click", async () => {
  try { await apiFetch("/api/admin/diagnostics", { method: "DELETE" }); renderDiagnostics({ diagnostics: {} }); toast("Diagnostics cleared from D1."); }
  catch (e) { toast("Clear failed: " + e.message); }
});
window.__banDevice = async (devId) => {
  const clean = (devId || "").trim(); if (!clean) return;
  const ac = appConfigCache.admin_config || {};
  const next = { ...ac, bannedDevices: { ...(ac.bannedDevices || {}), [clean]: true } };
  await apiFetch("/api/admin/config/admin_config", { method: "POST", body: JSON.stringify(next) });
  appConfigCache.admin_config = next; applyConfigToForms(appConfigCache);
  logAudit(`Banned deviceId ${clean}`); toast(`Banned device ${clean}`);
};
window.__unbanDevice = async (devId) => {
  const ac = appConfigCache.admin_config || {};
  const bd = { ...(ac.bannedDevices || {}) }; delete bd[devId];
  const next = { ...ac, bannedDevices: bd };
  await apiFetch("/api/admin/config/admin_config", { method: "POST", body: JSON.stringify(next) });
  appConfigCache.admin_config = next; applyConfigToForms(appConfigCache);
  logAudit(`Unbanned deviceId ${devId}`); toast(`Unbanned ${devId}`);
};
$("manualBanDeviceBtn")?.addEventListener("click", () => {
  const id = $("manualBanDeviceId")?.value.trim();
  if (id) { window.__banDevice(id); $("manualBanDeviceId").value = ""; }
});
$("saveAdminCfgBtn")?.addEventListener("click", async () => {
  const ac = appConfigCache.admin_config || {};
  const next = {
    ...ac,
    throttleMedia: !!$("cfgThrottleMedia")?.checked,
    appState: {
      minVersionCode: Number($("cfgMinVer")?.value || 30),
      latestApkUrl: ($("cfgApkUrl")?.value || "https://github.com/RaunakPratap/PingBuds/releases/latest").trim(),
      maintenanceMode: !!$("cfgMaintMode")?.checked,
      maintenanceMessage: ($("cfgMaintMsg")?.value || "").trim(),
      updatedAtMs: Date.now()
    }
  };
  await apiFetch("/api/admin/config/admin_config", { method: "POST", body: JSON.stringify(next) });
  appConfigCache.admin_config = next;
  if ($("adminCfgStatus")) $("adminCfgStatus").textContent = "✅ Saved admin_config to Cloudflare D1 & pushed live!";
  logAudit("Updated admin_config"); toast("Saved to Cloudflare D1!");
});
$("loadAdminCfgBtn")?.addEventListener("click", () => loadAllAdminData());
$("cfgThrottleMedia")?.addEventListener("change", async (e) => {
  if (!auth.currentUser) { e.target.checked = !e.target.checked; return toast("Sign in first."); }
  const next = { ...(appConfigCache.admin_config || {}), throttleMedia: e.target.checked };
  await apiFetch("/api/admin/config/admin_config", { method: "POST", body: JSON.stringify(next) });
  appConfigCache.admin_config = next; applyConfigToForms(appConfigCache);
  logAudit(`throttleMedia -> ${e.target.checked}`);
  toast(e.target.checked ? "Text-Only Throttle ON" : "Media Relay Restored");
});

window.__sendUserNotice = async (id) => {
  const u = allUsers.find((x) => x.id === id);
  const note = prompt(`Send notice to ${u?.name || id} (${id}):\n(Leave empty to clear notice)`, u?.adminNotice || "");
  if (note === null) return;
  const clean = note.trim();
  await apiFetch(`/api/admin/users/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ adminNotice: clean }) });
  if (u) u.adminNotice = clean;
  logAudit(clean ? `Sent notice to ${id}` : `Cleared notice for ${id}`);
  toast(clean ? `Notice sent live to ${id}!` : `Notice cleared for ${id}`);
  renderUsersAndOverview();
};
window.__copyText = (txt) => { navigator.clipboard?.writeText(txt); toast("Copied!"); };
window.__toggleSel = (id, on) => { if (on) selectedIds.add(id); else selectedIds.delete(id); updateBulkBar(); };
$("selectAllUsers")?.addEventListener("change", (e) => {
  if (e.target.checked) allUsers.forEach((u) => selectedIds.add(u.id)); else selectedIds.clear();
  renderUsersAndOverview();
});
$("bulkClearBtn")?.addEventListener("click", () => { selectedIds.clear(); if ($("selectAllUsers")) $("selectAllUsers").checked = false; renderUsersAndOverview(); });
$("bulkBanBtn")?.addEventListener("click", async () => {
  for (const id of [...selectedIds]) { await apiFetch(`/api/admin/users/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ isBanned: true }) }); }
  logAudit(`Bulk banned ${selectedIds.size} users`); selectedIds.clear(); loadAllAdminData(); toast("Bulk ban done");
});
$("bulkUnbanBtn")?.addEventListener("click", async () => {
  for (const id of [...selectedIds]) { await apiFetch(`/api/admin/users/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ isBanned: false }) }); }
  logAudit(`Bulk unbanned ${selectedIds.size} users`); selectedIds.clear(); loadAllAdminData(); toast("Bulk unban done");
});
$("bulkDelBtn")?.addEventListener("click", async () => {
  if (!confirm(`Permanently delete ${selectedIds.size} selected users?`)) return;
  for (const id of [...selectedIds]) { await apiFetch(`/api/admin/users/${encodeURIComponent(id)}`, { method: "DELETE" }); }
  logAudit(`Bulk deleted ${selectedIds.size} users`); selectedIds.clear(); loadAllAdminData(); toast("Bulk delete done");
});

window.__toggleBan = async (id, nextBan) => {
  await apiFetch(`/api/admin/users/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ isBanned: nextBan }) });
  const u = allUsers.find((x) => x.id === id); if (u) u.isBanned = nextBan;
  renderUsersAndOverview(); logAudit(`${nextBan ? "Banned" : "Unbanned"} ${id}`); toast(nextBan ? `Banned ${id}` : `Unbanned ${id}`);
};
window.__deleteUser = async (id) => {
  if (!confirm(`Delete user ${id} permanently (cascades media, blocks, queues)?`)) return;
  await apiFetch(`/api/admin/users/${encodeURIComponent(id)}`, { method: "DELETE" });
  allUsers = allUsers.filter((x) => x.id !== id); renderUsersAndOverview(); logAudit("Deleted user " + id); toast("Deleted " + id);
};
window.__deleteCall = async (cid) => {
  await apiFetch(`/api/admin/calls/${encodeURIComponent(cid)}`, { method: "DELETE" });
  callDocs = callDocs.filter((c) => c.call_id !== cid); renderRelayTables(); toast("Call cleared");
};
window.__chDeleteMedia = async (id) => {
  await apiFetch(`/api/admin/media/${encodeURIComponent(id)}`, { method: "DELETE" });
  toast("Deleted B2 media " + id); loadAllAdminData();
};
window.__chDeleteOffline = async (id) => {
  await apiFetch(`/api/admin/offline/${encodeURIComponent(id)}`, { method: "DELETE" });
  toast("Deleted offline msg " + id); loadAllAdminData();
};
window.__chDeleteD1Status = async (id) => {
  await apiFetch(`/api/status/${encodeURIComponent(id)}`, { method: "DELETE" });
  toast("Deleted D1 status " + id); loadAllAdminData();
};

const runCleanup = async (purgeAllOffline = false) => {
  const d = await apiFetch("/api/admin/cleanup", { method: "POST", body: JSON.stringify({ purgeAllOffline }) });
  toast(`Cleaned: ${d.deletedStatuses || 0} status, ${d.deletedMedia || 0} media, ${d.deletedOffline || 0} msgs, ${d.deletedCalls || 0} calls`);
  logAudit(`Cleanup: s=${d.deletedStatuses}, m=${d.deletedMedia}, o=${d.deletedOffline}, c=${d.deletedCalls}`);
  loadAllAdminData();
};
$("ovQuickCleanBtn")?.addEventListener("click", () => runCleanup(false));
$("chRunCronBtn")?.addEventListener("click", () => runCleanup(false));
$("deepCleanBtn")?.addEventListener("click", () => { if (confirm("Run full Cloudflare D1 + B2 cleanup sweep now?")) runCleanup(false); });
$("chPurgeOfflineBtn")?.addEventListener("click", () => { if (confirm("Delete ALL pending D1 offline messages?")) runCleanup(true); });
$("chRefreshAllBtn")?.addEventListener("click", () => loadAllAdminData());
$("cleanupBtn")?.addEventListener("click", () => runCleanup(false));
$("wipeEndedCallsBtn")?.addEventListener("click", () => runCleanup(false));

// User Modal
window.__openUser = (id) => {
  const u = allUsers.find((x) => x.id === id); if (!u) return;
  $("mName").textContent = u.name || "(No name)"; $("mId").textContent = id;
  $("mAvatar").innerHTML = escapeHtml((u.name || id).slice(0, 1).toUpperCase());
  $("mEditName").value = u.name || ""; $("mAdminNote").value = u.adminNotice || "";
  $("mDetails").innerHTML = `
    <div class="k">Status</div><div>${isReallyOnline(u) ? "🟢 Online" : "⚪ " + escapeHtml(formatLastSeen(u.lastSeenMs))}</div>
    <div class="k">Username</div><div>${escapeHtml(u.username ? "@" + u.username : "—")}</div>
    <div class="k">Email</div><div>${escapeHtml(u.email || "—")}</div>
    <div class="k">Media Cap</div><div>${u.maxMediaSizeMb > 0 ? u.maxMediaSizeMb + " MB (custom)" : "Global default"}</div>
    <div class="k">FCM Push</div><div>${u.fcmToken ? "✅ Registered" : "⚠️ Missing"}</div>
    <div class="k">Banned</div><div>${u.isBanned ? "🚫 Yes" : "No"}</div>`;
  $("mActions").innerHTML = `
    <button class="btn btn-primary btn-sm" onclick="window.__saveUserMeta('${escapeHtml(id)}')">Save Name/Alert</button>
    <button class="btn btn-sm" onclick="window.__jumpToRemoteControl('${escapeHtml(id)}')">🧑‍💻 Remote Control</button>
    <button class="btn btn-sm ${u.isBanned ? "btn-primary" : "btn-warn"}" onclick="window.__toggleBan('${escapeHtml(id)}', ${!u.isBanned});document.getElementById('userModalBg').classList.remove('open');">${u.isBanned ? "Unban" : "Ban"}</button>
    <button class="btn btn-sm btn-danger" onclick="window.__deleteUser('${escapeHtml(id)}');document.getElementById('userModalBg').classList.remove('open');">Delete</button>`;
  window.__activeSettingsUid = id;
  $("userModalBg")?.classList.add("open");
};
window.__saveUserMeta = async (id) => {
  const name = $("mEditName")?.value.trim();
  const adminNotice = $("mAdminNote")?.value.trim();
  await apiFetch(`/api/admin/users/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ name, adminNotice }) });
  const u = allUsers.find((x) => x.id === id); if (u) { u.name = name; u.adminNotice = adminNotice; }
  renderUsersAndOverview(); logAudit(`Updated ${id} name/notice`); toast("Saved user changes");
};
$("mCloseBtn")?.addEventListener("click", () => $("userModalBg")?.classList.remove("open"));
$("userModalBg")?.addEventListener("click", (e) => { if (e.target === $("userModalBg")) $("userModalBg").classList.remove("open"); });

// Feature Flags, Global Notice, Update Manifest
$("loadFlagsBtn")?.addEventListener("click", () => loadAllAdminData());
$("saveFlagsBtn")?.addEventListener("click", async () => {
  const flagsObj = {
    allowNewSignups: !!$("flagSignups")?.checked,
    allowChat: !!$("flagChat")?.checked,
    allowCalls: !!$("flagCalls")?.checked,
    allowWalkieTalkie: !!$("flagWalkie")?.checked,
    allowMediaRelay: !!$("flagMedia")?.checked,
    maxMediaSizeMb: Math.max(1, Math.min(500, Number($("flagMaxMediaMb")?.value || 50))),
    minVersionCode: Number($("flagMinVer")?.value || 0),
    updatedAtMs: Date.now()
  };
  await apiFetch("/api/admin/config/feature_flags", { method: "POST", body: JSON.stringify(flagsObj) });
  appConfigCache.feature_flags = flagsObj;
  if ($("flagsStatus")) $("flagsStatus").textContent = "✅ Live synced to Cloudflare D1 & pushed via DO!";
  logAudit("Updated feature_flags"); toast("Feature flags LIVE!");
});

$("loadNoticeBtn")?.addEventListener("click", () => loadAllAdminData());
$("saveNoticeBtn")?.addEventListener("click", async () => {
  const targetId = ($("noticeTargetUser")?.value || "").trim().toUpperCase();
  const title = ($("noticeTitle")?.value || "").trim();
  const body = ($("noticeBody")?.value || "").trim();
  if (targetId) {
    const msg = title ? `${title}: ${body}` : body;
    await apiFetch(`/api/admin/users/${encodeURIComponent(targetId)}`, { method: "PATCH", body: JSON.stringify({ adminNotice: msg }) });
    if ($("noticeStatus")) $("noticeStatus").textContent = `Sent directly to ${targetId}!`;
    logAudit(`Targeted notice sent to ${targetId}`); toast(`Notice sent to ${targetId}`); return;
  }
  const noticeObj = { enabled: !!$("noticeEnabled")?.checked, maintenance: !!$("noticeMaintenance")?.checked, maxShowCount: Math.max(1, parseInt($("noticeShowCount")?.value || "1", 10)), title, body, updatedAtMs: Date.now() };
  await apiFetch("/api/admin/config/global_notice", { method: "POST", body: JSON.stringify(noticeObj) });
  appConfigCache.global_notice = noticeObj;
  if ($("noticeStatus")) $("noticeStatus").textContent = "✅ Broadcast saved globally in D1!";
  logAudit("Updated global_notice"); toast("Notice saved!");
});

$("loadUpdateManifestBtn")?.addEventListener("click", () => loadAllAdminData());
$("saveUpdateManifestBtn")?.addEventListener("click", async () => {
  const payload = {
    versionCode: Number($("updVersionCode")?.value || 0),
    latest_version_code: Number($("updVersionCode")?.value || 0),
    versionName: ($("updVersionName")?.value || "").trim(),
    apkUrl: ($("updApkUrl")?.value || "").trim(),
    apk_download_url: ($("updApkUrl")?.value || "").trim(),
    changelog: ($("updChangelog")?.value || "").trim(),
    update_message: ($("updChangelog")?.value || "").trim(),
    updatedAtMs: Date.now()
  };
  await apiFetch("/api/admin/config/app_update", { method: "POST", body: JSON.stringify(payload) });
  await apiFetch("/api/admin/config/update_manifest", { method: "POST", body: JSON.stringify(payload) });
  if ($("updManifestStatus")) $("updManifestStatus").textContent = `✅ Saved app_update v${payload.versionName} to D1!`;
  logAudit(`Published app_update v${payload.versionName}`); toast("Update manifest LIVE!");
});
$("copyCliBroadcastBtn")?.addEventListener("click", () => {
  const msg = ($("updChangelog")?.value || "New PingBuds update available!").replace(/"/g, "'");
  window.__copyText(`node scripts/publish_release.mjs --no-bump --skip-build -m "${msg}"`);
});

// Remote Control (100% Cloudflare DO + D1 remote_queue!)
const RC_SELECT_IDS = [
  "rcAppLock","rcPinAction","rcShake","rcShakeScope","rcShakeSens",
  "rcDisappear","rcBlur","rcScreenshot","rcHideNotif","rcReceipts",
  "rcTyping","rcSaveMedia","rcDpPriv","rcLsPriv","rcStatusPriv","rcLang","rcTheme",
  "rcThemeStyle","rcAccent","rcReducedMotion","rcNoiseSupp","rcAutoAgc",
  "rcEchoCancel","rcEchoGuard","rcMicBoost","rcSpkLevel","rcCallVib","rcAutoAns","rcKeepBackup","rcMaxMediaMb","rcPermPrompt"
];
function populateRcUserSelect() {
  const sel = $("rcUserSelect"); if (!sel) return;
  const q = ($("rcUserSearch")?.value || "").trim().toLowerCase();
  const prevVal = sel.value || window.__activeSettingsUid || "";
  const filtered = allUsers.filter((u) => !q || [u.name, u.id, u.email, u.username, u.phoneDisplay].some((f) => String(f || "").toLowerCase().includes(q)));
  sel.innerHTML = `<option value="">— Select User (${filtered.length}) —</option>` + filtered.map((u) => `<option value="${escapeHtml(u.id)}">${isReallyOnline(u) ? "🟢" : "⚪"} ${escapeHtml(u.name || u.id)} — ${escapeHtml(u.email || u.id)}</option>`).join("");
  if (prevVal && filtered.some((u) => u.id === prevVal)) sel.value = prevVal;
  populateRcBlockPeerSelect();
}
function populateRcBlockPeerSelect() {
  const bSel = $("rcBlockPeerSelect"); if (!bSel) return;
  const q = String($("rcBlockPeerSearch")?.value || "").trim().toLowerCase();
  const targetUid = String($("rcUserSelect")?.value || "").trim().toUpperCase();
  const list = allUsers.filter((u) => u.id !== targetUid && (!q || [u.name, u.id, u.email, u.username].some((f) => String(f || "").toLowerCase().includes(q))));
  bSel.innerHTML = `<option value="">— Select user to block (${list.length}) —</option>` + list.map((u) => `<option value="${escapeHtml(u.id)}">${escapeHtml(u.name || u.id)} (@${escapeHtml(u.id)})</option>`).join("");
}
function resetRemoteControlFields(silent = false) {
  RC_SELECT_IDS.forEach((k) => { if ($(k)) $(k).value = ""; });
  window.__rcBaseline = {};
  if ($("rcPinVal")) $("rcPinVal").value = "";
  if ($("rcPinRow")) $("rcPinRow").style.display = "none";
  if (!silent && $("rcStatus")) $("rcStatus").textContent = "All fields reset.";
}
$("rcUserSearch")?.addEventListener("input", populateRcUserSelect);
$("rcBlockPeerSearch")?.addEventListener("input", populateRcBlockPeerSelect);
$("rcResetBtn")?.addEventListener("click", () => resetRemoteControlFields(false));
$("rcUserSelect")?.addEventListener("change", () => {
  window.__activeSettingsUid = ($("rcUserSelect").value || "").trim().toUpperCase();
  resetRemoteControlFields(true);
  if (window.__activeSettingsUid) { window.__autoFetchRcSettings(window.__activeSettingsUid); window.__loadRcBlockList(window.__activeSettingsUid); }
});
window.__jumpToRemoteControl = (id) => {
  $("userModalBg")?.classList.remove("open");
  window.__activeSettingsUid = String(id || "").toUpperCase();
  window.__goTab("remotecontrol"); populateRcUserSelect();
  if ($("rcUserSelect")) $("rcUserSelect").value = window.__activeSettingsUid;
  window.__autoFetchRcSettings(window.__activeSettingsUid); window.__loadRcBlockList(window.__activeSettingsUid);
};
window.__autoFetchRcSettings = async (uid) => {
  if (!uid) return;
  try {
    const data = await apiFetch(`/api/admin/settings/${encodeURIComponent(uid)}`);
    if (!data.settings) { if ($("rcStatus")) $("rcStatus").textContent = `No snapshot saved yet for ${uid}.`; return; }
    const s = data.settings;
    const setSel = (id, v) => { if ($(id) && v !== undefined && v !== null) $(id).value = String(v); };
    setSel("rcAppLock", s.appLockEnabled); setSel("rcShake", s.shakeToDelete); setSel("rcShakeScope", s.shakeScope);
    setSel("rcBlur", s.blurMessages); setSel("rcScreenshot", s.preventScreenshot); setSel("rcHideNotif", s.hideNotifPreview);
    setSel("rcReceipts", s.readReceipts); setSel("rcTyping", s.typingIndicator); setSel("rcSaveMedia", s.saveMediaToGallery);
    setSel("rcKeepBackup", s.keepBackupAfterUninstall); setSel("rcMaxMediaMb", s.maxMediaSizeMb > 0 ? s.maxMediaSizeMb : "");
    setSel("rcReducedMotion", s.reducedMotion); setSel("rcEchoCancel", s.callEchoCancel); setSel("rcCallVib", s.callVibration);
    setSel("rcAutoAns", s.callAutoAnswerEarbuds);
    setSel("rcDpPriv", s.dpPrivacy); setSel("rcLsPriv", s.lastSeenPrivacy); setSel("rcStatusPriv", s.statusPrivacy);
    setSel("rcThemeStyle", s.themeStyle); setSel("rcAccent", s.accentPreset); setSel("rcShakeSens", s.shakeSensitivity);
    if ($("rcLang") && s.lang) $("rcLang").value = (s.lang === "ENGLISH" || s.lang === "EN") ? "EN" : "HI";
    if ($("rcTheme") && s.themeMode) $("rcTheme").value = s.themeMode;
    window.__rcBaseline = {}; RC_SELECT_IDS.forEach((id) => { if ($(id)) window.__rcBaseline[id] = String($(id).value || ""); });
    if ($("rcStatus")) $("rcStatus").textContent = `✅ Loaded ${uid} (D1 Live • ${new Date(data.updatedAtMs || Date.now()).toLocaleString()})`;
  } catch (e) { if ($("rcStatus")) $("rcStatus").textContent = "Fetch failed: " + e.message; }
};
$("rcApplyBtn")?.addEventListener("click", async () => {
  const uid = ($("rcUserSelect")?.value || window.__activeSettingsUid || "").trim().toUpperCase();
  if (!uid) { if ($("rcStatus")) $("rcStatus").textContent = "Select a user first."; return; }
  const base = window.__rcBaseline || {};
  const changed = (id) => $(id) && $(id).value !== "" && String($(id).value) !== String(base[id] ?? "");
  const payload = {};
  if (changed("rcAppLock")) payload.appLockEnabled = $("rcAppLock").value === "true";
  const pinAct = $("rcPinAction")?.value;
  if (pinAct === "CLEAR") payload.clearChatLockPin = true;
  else if (pinAct === "CLEAR_UNLOCK_ALL") { payload.clearChatLockPin = true; payload.unlockAllChats = true; }
  else if (pinAct === "SET" || pinAct === "SET_LOCK_ALL") {
    const pin = ($("rcPinVal")?.value || "").trim();
    if (!/^\d{4,6}$/.test(pin)) { if ($("rcStatus")) $("rcStatus").textContent = "Enter valid 4-6 digit PIN."; return; }
    payload.chatLockPin = pin; if (pinAct === "SET_LOCK_ALL") payload.lockAllChats = true;
  }
  if (changed("rcShake")) payload.shakeToDelete = $("rcShake").value === "true";
  if (changed("rcShakeScope")) payload.shakeScope = $("rcShakeScope").value;
  if (changed("rcShakeSens")) payload.shakeSensitivity = parseFloat($("rcShakeSens").value);
  if (changed("rcDisappear")) payload.disappearMinutes = parseInt($("rcDisappear").value, 10);
  if (changed("rcBlur")) payload.blurMessages = $("rcBlur").value === "true";
  if (changed("rcScreenshot")) payload.preventScreenshot = $("rcScreenshot").value === "true";
  if (changed("rcHideNotif")) payload.hideNotifPreview = $("rcHideNotif").value === "true";
  if (changed("rcReceipts")) payload.readReceipts = $("rcReceipts").value === "true";
  if (changed("rcTyping")) payload.typingIndicator = $("rcTyping").value === "true";
  if (changed("rcSaveMedia")) payload.saveMediaToGallery = $("rcSaveMedia").value === "true";
  if (changed("rcDpPriv")) payload.dpPrivacy = $("rcDpPriv").value;
  if (changed("rcLsPriv")) payload.lastSeenPrivacy = $("rcLsPriv").value;
  if (changed("rcStatusPriv")) payload.statusPrivacy = $("rcStatusPriv").value;
  if (changed("rcLang")) payload.lang = $("rcLang").value;
  if (changed("rcTheme")) payload.themeMode = $("rcTheme").value;
  if (changed("rcThemeStyle")) payload.themeStyle = $("rcThemeStyle").value;
  if (changed("rcAccent")) payload.accentPreset = $("rcAccent").value;
  if (changed("rcReducedMotion")) payload.reducedMotion = $("rcReducedMotion").value === "true";
  if (changed("rcEchoCancel")) payload.callEchoCancel = $("rcEchoCancel").value === "true";
  if (changed("rcCallVib")) payload.callVibration = $("rcCallVib").value === "true";
  if (changed("rcAutoAns")) payload.callAutoAnswerEarbuds = $("rcAutoAns").value === "true";
  if (changed("rcKeepBackup")) payload.keepBackupAfterUninstall = $("rcKeepBackup").value === "true";
  if (changed("rcMaxMediaMb")) payload.maxMediaSizeMb = parseInt($("rcMaxMediaMb").value, 10);
  if (changed("rcPermPrompt")) payload.promptPermissions = $("rcPermPrompt").value;
  if (!Object.keys(payload).length) { if ($("rcStatus")) $("rcStatus").textContent = "Change at least one field first."; return; }
  const r = await apiFetch(`/api/admin/remote/${encodeURIComponent(uid)}`, { method: "POST", body: JSON.stringify(payload) });
  if (payload.maxMediaSizeMb !== undefined) {
    await apiFetch(`/api/admin/users/${encodeURIComponent(uid)}`, { method: "PATCH", body: JSON.stringify({ maxMediaSizeMb: payload.maxMediaSizeMb }) });
  }
  saveRcHistoryEntry({ uid, label: uid, ts: Date.now(), actions: Object.keys(payload) });
  if ($("rcStatus")) $("rcStatus").textContent = r.deliveredLive ? `✅ Applied LIVE via DO to ${uid}!` : `⏳ Queued in D1 for ${uid} (applies on next open).`;
  logAudit(`Remote control -> ${uid}: ${Object.keys(payload).join(", ")}`); toast(`Sent to ${uid}!`);
  // Keep applied current values visible! Only advance baseline & clear one-shot action fields.
  window.__rcBaseline = {};
  RC_SELECT_IDS.forEach((id) => { if ($(id)) window.__rcBaseline[id] = String($(id).value || ""); });
  if ($("rcPinAction")) $("rcPinAction").value = "";
  if ($("rcPinVal")) $("rcPinVal").value = "";
  if ($("rcPermPrompt")) $("rcPermPrompt").value = "";
  if ($("rcPinRow")) $("rcPinRow").style.display = "none";
  if (r.deliveredLive) {
    setTimeout(() => { if (window.__activeSettingsUid === uid) window.__autoFetchRcSettings(uid); }, 1200);
  }
});

function loadRcHistory() { try { return JSON.parse(localStorage.getItem(RC_HIST_KEY) || "[]"); } catch { return []; } }
function saveRcHistoryEntry(entry) { localStorage.setItem(RC_HIST_KEY, JSON.stringify([entry, ...loadRcHistory()].slice(0, 50))); renderRcHistory(); }
function renderRcHistory() {
  const box = $("rcLockHistoryBox"); if (!box) return;
  const list = loadRcHistory();
  box.innerHTML = list.length ? list.map((it) => `<div style="padding:7px 10px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.10);"><b>${escapeHtml(it.label || it.uid)}</b><div class="sub">${new Date(it.ts).toLocaleString()} • ${escapeHtml((it.actions || []).join(", "))}</div></div>`).join("") : `<div class="sub">No remote actions yet.</div>`;
}
$("rcClearHistoryBtn")?.addEventListener("click", () => { localStorage.removeItem(RC_HIST_KEY); renderRcHistory(); });
renderRcHistory();

// Admin Blocks (D1)
window.__loadRcBlockList = async (uid) => {
  const wrap = $("rcBlockListWrap"); if (!wrap) return;
  if (!auth.currentUser) { wrap.innerHTML = '<div class="sub">Sign in first.</div>'; return; }
  const d = await apiFetch(uid ? `/api/admin/blocks?uid=${encodeURIComponent(uid)}` : "/api/admin/blocks");
  const rows = d.blocks || [];
  wrap.innerHTML = rows.length ? rows.map((r) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border:1px solid var(--border);border-radius:10px;margin-bottom:6px;"><div><b>${escapeHtml(r.owner_name || r.owner_uid)} → ${escapeHtml(r.resolved_peer_name || r.peer_name || r.peer_uid)}</b><div class="sub mono">@${escapeHtml(r.owner_uid)} / @${escapeHtml(r.peer_uid)}</div></div><button class="btn btn-sm" style="color:var(--green);" onclick="window.__adminUnblockPeer('${escapeHtml(r.owner_uid)}','${escapeHtml(r.peer_uid)}')">Unblock</button></div>`).join("") : `<div class="sub">No active blocks.</div>`;
};
window.__adminUnblockPeer = async (owner, peer) => {
  await apiFetch(`/api/admin/blocks/${encodeURIComponent(owner)}/${encodeURIComponent(peer)}`, { method: "DELETE" });
  toast(`Unblocked ${peer} for ${owner}`); window.__loadRcBlockList($("rcUserSelect")?.value || "");
};
$("rcReloadBlockBtn")?.addEventListener("click", () => window.__loadRcBlockList($("rcUserSelect")?.value || ""));
$("rcLoadAllBlocksBtn")?.addEventListener("click", () => window.__loadRcBlockList(""));
$("rcAddBlockBtn")?.addEventListener("click", async () => {
  const uid = ($("rcUserSelect")?.value || "").trim().toUpperCase();
  const peer = ($("rcBlockPeerSelect")?.value || "").trim().toUpperCase();
  if (!uid || !peer) return toast("Select target & peer user first.");
  await apiFetch("/api/admin/blocks", { method: "POST", body: JSON.stringify({ ownerUid: uid, peerUid: peer }) });
  toast(`Blocked ${peer} for ${uid}`); window.__loadRcBlockList(uid);
});

// RC Category Pills
$("rcCatBar")?.querySelectorAll(".rc-cat-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const cat = btn.getAttribute("data-rc-cat") || "all";
    $("rcCatBar").querySelectorAll(".rc-cat-btn").forEach((b) => b.classList.toggle("active", b === btn));
    $("rcCardsGrid")?.querySelectorAll(":scope > details.rc-acc").forEach((card) => {
      const match = cat === "all" || card.getAttribute("data-rc-cat") === cat;
      card.style.display = match ? "" : "none";
      card.open = match && cat !== "all";
    });
  });
});

// Tickets (Cloudflare D1)
function renderFilteredTickets() {
  const q = ($("ticketSearch")?.value || "").trim().toLowerCase();
  const filtered = __allTickets.filter((t) => {
    const isRes = t.status === "RESOLVED" || t.status === "CLOSED";
    if (__ticketFilter === "open" && isRes) return false;
    if (__ticketFilter === "resolved" && !isRes) return false;
    if (!q) return true;
    return [t.name, t.uid, t.category, t.message, t.device_model].some((v) => String(v || "").toLowerCase().includes(q));
  });
  if ($("ticketsList")) {
    $("ticketsList").innerHTML = filtered.length ? filtered.map((t) => {
      const msg = String(t.message || "");
      const preview = msg.length > 72 ? msg.slice(0, 72) + "…" : msg;
      const isRes = t.status === "RESOLVED" || t.status === "CLOSED";
      return `<details class="ticket-card"><summary><div><strong>${escapeHtml(t.name || t.uid)}</strong><div class="mono sub">${escapeHtml(t.uid)} • ${new Date(t.created_at_ms || 0).toLocaleString()}</div></div><span class="tag tag-warn">${escapeHtml(t.category || "HELP")}</span><div class="ticket-preview">${escapeHtml(preview)}</div>${isRes ? '<span class="tag tag-ok">Resolved</span>' : '<span class="tag tag-ban">Open</span>'}<span class="ticket-chev">▾</span></summary><div class="ticket-body"><div class="ticket-msg">${escapeHtml(msg)}</div>${t.admin_reply ? `<div class="sub" style="color:var(--green);font-weight:700;">Reply: ${escapeHtml(t.admin_reply)}</div>` : ""}<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;"><div class="sub">${escapeHtml(t.device_model || "")} • ${escapeHtml(t.app_version || "")}</div><div class="actions-cell">${!isRes ? `<button class="btn btn-primary btn-sm" onclick="window.__replyResolveTicket('${escapeHtml(t.ticket_id)}','${escapeHtml(t.uid)}')">Reply &amp; Resolve</button><button class="btn btn-sm" onclick="window.__resolveTicket('${escapeHtml(t.ticket_id)}')">Mark Resolved</button>` : ""}<button class="btn btn-danger btn-sm" onclick="window.__deleteTicket('${escapeHtml(t.ticket_id)}')">Delete</button></div></div></div></details>`;
    }).join("") : `<div class="sub">No matching support tickets in D1.</div>`;
  }
}
async function loadTickets() {
  const r = await apiFetch("/api/admin/tickets");
  __allTickets = r.tickets || [];
  if ($("bdgTickets")) $("bdgTickets").textContent = __allTickets.filter((t) => t.status !== "RESOLVED" && t.status !== "CLOSED").length;
  renderFilteredTickets();
}
window.__replyResolveTicket = async (id, uid) => {
  const reply = prompt("Write short reply for user:"); if (reply === null) return;
  const clean = reply.trim();
  await apiFetch(`/api/admin/tickets/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status: "RESOLVED", adminReply: clean }) });
  if (uid && clean) { await apiFetch(`/api/admin/users/${encodeURIComponent(uid)}`, { method: "PATCH", body: JSON.stringify({ adminNotice: `Support Reply: ${clean}` }) }); }
  logAudit(`Replied & resolved ticket ${id}`); toast("Reply sent!"); loadTickets();
};
window.__resolveTicket = async (id) => {
  await apiFetch(`/api/admin/tickets/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status: "RESOLVED" }) });
  toast("Ticket resolved"); loadTickets();
};
window.__deleteTicket = async (id) => {
  await apiFetch(`/api/admin/tickets/${encodeURIComponent(id)}`, { method: "DELETE" });
  toast("Ticket deleted"); loadTickets();
};
document.querySelectorAll("[data-tfilter]").forEach((btn) => btn.addEventListener("click", () => {
  document.querySelectorAll("[data-tfilter]").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active"); __ticketFilter = btn.dataset.tfilter || "all"; renderFilteredTickets();
}));
$("ticketSearch")?.addEventListener("input", renderFilteredTickets);

// Export & Backup
$("exportCsvBtn")?.addEventListener("click", () => {
  const rows = ["id,name,username,email,isBanned,hasFcm"].concat(allUsers.map((u) => [u.id, JSON.stringify(u.name || ""), u.username || "", u.email || "", !!u.isBanned, !!u.fcmToken].join(",")));
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" })); a.download = "pingbuds_users.csv"; a.click();
});
$("exportJsonBtn")?.addEventListener("click", () => {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(allUsers, null, 2)], { type: "application/json" })); a.download = "pingbuds_users.json"; a.click();
});
$("backupConfigBtn")?.addEventListener("click", async () => {
  const cfg = await apiFetch("/api/config");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), config: cfg.config || {} }, null, 2)], { type: "application/json" })); a.download = `pingbuds-cf-config-${new Date().toISOString().slice(0,10)}.json`; a.click();
  if ($("backupStatus")) $("backupStatus").textContent = "Backup downloaded!";
});
$("restoreConfigBtn")?.addEventListener("click", () => $("restoreConfigFile")?.click());
$("restoreConfigFile")?.addEventListener("change", async (ev) => {
  const f = ev.target.files?.[0]; if (!f) return;
  const data = JSON.parse(await f.text());
  const map = data.config || data;
  for (const [k, v] of Object.entries(map)) {
    if (k === "exportedAt") continue;
    await apiFetch(`/api/admin/config/${encodeURIComponent(k)}`, { method: "POST", body: JSON.stringify(v) });
  }
  toast("Restored config to Cloudflare D1!"); loadAllAdminData();
  ev.target.value = "";
});

// Filters, Refresh & Auth
$("userSearch")?.addEventListener("input", renderUsersAndOverview);
$("userSort")?.addEventListener("change", renderUsersAndOverview);
document.querySelectorAll(".pill").forEach((pill) => pill.addEventListener("click", () => {
  document.querySelectorAll(".pill").forEach((p) => p.classList.remove("active")); pill.classList.add("active");
  currentFilter = pill.dataset.filter; renderUsersAndOverview();
}));
$("usersPrevBtn")?.addEventListener("click", () => { if (usersPage > 1) { usersPage--; renderUsersAndOverview(); } });
$("usersNextBtn")?.addEventListener("click", () => { usersPage++; renderUsersAndOverview(); });
$("autoRefreshSelect")?.addEventListener("change", (e) => {
  clearInterval(autoTimer); const ms = Number(e.target.value || 0);
  if (ms > 0) autoTimer = setInterval(() => { loadGitHubReleases(); loadAllAdminData(); }, ms);
});
$("saveAdminEmailBtn")?.addEventListener("click", () => { localStorage.setItem("pb_admin_email", ($("adminEmailFilter")?.value || "").trim().toLowerCase()); toast("Saved email filter"); });
$("refreshBtn")?.addEventListener("click", () => { loadGitHubReleases(); loadAllAdminData(); toast("Synced from Cloudflare D1"); });

if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
$("pwaAlertBtn")?.addEventListener("click", async () => {
  if (!("Notification" in window)) return;
  const perm = await Notification.requestPermission();
  if ($("pwaAlertBtn")) $("pwaAlertBtn").textContent = perm === "granted" ? "🔔 Alerts ON" : "🔔 Alerts";
});

$("signInBtn")?.addEventListener("click", async () => {
  $("authFixBanner")?.classList.add("hidden");
  const provider = new GoogleAuthProvider();
  try { await signInWithPopup(auth, provider); }
  catch (e) {
    if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") {
      try { await signInWithRedirect(auth, provider); } catch (e2) { showAuthError(e2); }
    } else showAuthError(e);
  }
});
getRedirectResult(auth).catch((e) => { if (e) showAuthError(e); });
$("signOutBtn")?.addEventListener("click", () => signOut(auth));

let __adminWs = null;
let __adminWsRetry = 1500;
let __adminWsTimer = null;
let __adminRefreshDeb = null;

function scheduleAdminRefresh() {
  clearTimeout(__adminRefreshDeb);
  __adminRefreshDeb = setTimeout(() => { if (auth.currentUser) loadAllAdminData(); }, 350);
}

async function connectAdminWebSocket() {
  if (!auth.currentUser || (__adminWs && (__adminWs.readyState === WebSocket.OPEN || __adminWs.readyState === WebSocket.CONNECTING))) return;
  try {
    // Request a 60s single-purpose HMAC ticket so the Firebase ID token never appears in WebSocket URLs
    const ticketRes = await apiFetch("/api/ws-ticket", { method: "POST", body: JSON.stringify({ uid: "ADMIN_MONITOR" }) });
    if (!ticketRes.ticket) throw new Error("Missing WS ticket");
    const wsBase = getEdgeBase().replace(/^https:/, "wss:").replace(/^http:/, "ws:");
    const ws = new WebSocket(`${wsBase}/api/ws?ticket=${encodeURIComponent(ticketRes.ticket)}&uid=ADMIN_MONITOR`);
    __adminWs = ws;
    ws.onopen = () => {
      __adminWsRetry = 1500;
      const ovTag = $("ovCfStatusTag");
      if (ovTag) { ovTag.innerHTML = `<span class="cf-status-dot"></span>Cloudflare WS LIVE`; ovTag.className = "tag tag-ok"; }
    };
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data || "{}");
        if (msg.type === "pong") return;
        if (msg.type === "admin_refresh" && msg.reason === "ticket_created") {
          toast(`New ${msg.category || "Support"} ticket received!`);
        }
        scheduleAdminRefresh();
      } catch {
        scheduleAdminRefresh();
      }
    };
    ws.onerror = () => {};
    ws.onclose = () => {
      __adminWs = null;
      if (!auth.currentUser) return;
      clearTimeout(__adminWsTimer);
      __adminWsTimer = setTimeout(connectAdminWebSocket, __adminWsRetry);
      __adminWsRetry = Math.min(20000, Math.round(__adminWsRetry * 1.6));
    };
  } catch {}
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && auth.currentUser) {
    if (!__adminWs || __adminWs.readyState !== WebSocket.OPEN) connectAdminWebSocket();
    loadAllAdminData();
  }
});

onAuthStateChanged(auth, (user) => {
  const f = (localStorage.getItem("pb_admin_email") || DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
  if (user) {
    if (f && (user.email || "").toLowerCase() !== f) { signOut(auth); toast("Unauthorized account."); return; }
    $("authFixBanner")?.classList.add("hidden");
    if ($("authStatus")) $("authStatus").textContent = `${user.email || user.uid} • Cloudflare D1`;
    $("signInBtn")?.classList.add("hidden"); $("signOutBtn")?.classList.remove("hidden");
    loadAllAdminData();
    connectAdminWebSocket();
  } else {
    if (__adminWs) { try { __adminWs.close(); } catch {} __adminWs = null; }
    clearTimeout(__adminWsTimer);
    if ($("authStatus")) $("authStatus").textContent = "Not signed in • GitHub stats live";
    $("signInBtn")?.classList.remove("hidden"); $("signOutBtn")?.classList.add("hidden");
  }
});

loadGitHubReleases();
