// =====================================================================
//  STATE & STORAGE KEYS & GLOBAL CONFIG
// =====================================================================
const rootEl = document.documentElement;
const chartMeta = {};
const liquidGlassInstances = {};

function initLiquidGlass() {
  if (typeof window.liquidGlass !== 'function') return;
  const sidebar = document.querySelector('.left-nav');
  const drawer = document.getElementById('mobileDrawer');
  const header = document.querySelector('.shell-header');
  if (sidebar) liquidGlassInstances.sidebar = window.liquidGlass(sidebar, { scale: -54, chroma: 4, border: 0.055, mapBlur: 10, blur: 2, saturate: 1.2, fallbackBlur: 10 });
  if (drawer) liquidGlassInstances.drawer = window.liquidGlass(drawer, { scale: -42, chroma: 3, border: 0.06, mapBlur: 9, blur: 2, saturate: 1.15, fallbackBlur: 10 });
  if (header) liquidGlassInstances.header = window.liquidGlass(header, { scale: -34, chroma: 2, border: 0.045, mapBlur: 8, blur: 2, saturate: 1.08, fallbackBlur: 14 });
}

function applySidebarState(collapsed) {
  const frame = document.querySelector('.shell-frame');
  const toggle = document.getElementById('sidebarToggleBtn');
  if (!frame || !toggle) return;
  frame.classList.toggle('sidebar-collapsed', collapsed);
  toggle.setAttribute('aria-expanded', String(!collapsed));
  toggle.setAttribute('aria-label', collapsed ? 'Buka sidebar' : 'Tutup sidebar');
  toggle.setAttribute('title', collapsed ? 'Buka sidebar' : 'Tutup sidebar');
  saveJSON(STORE_KEYS.SIDEBAR, collapsed);
  requestAnimationFrame(() => liquidGlassInstances.sidebar?.refresh());
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
}
function saveJSON(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
}

const STORE_KEYS = {
  CFG: 'egg_iot_cfg_v1',
  SUPABASE: 'egg_iot_sb_cfg_v1',
  TELEGRAM: 'egg_iot_telegram_subs_v1',
  SAMPLES: 'egg_iot_samples_v1',
  HOURLY: 'egg_iot_hourly_v1',
  DAILY: 'egg_iot_daily_v1',
  EVENTS: 'egg_iot_events_v1',
  OUTAGES: 'egg_iot_outages_v1',
  RACK: 'egg_iot_rack_v1',
  LAST_SEEN: 'egg_iot_last_seen_v1',
  THEME: 'egg_iot_theme_v1',
  SIDEBAR: 'egg_iot_sidebar_collapsed_v1'
};

const TELEGRAM_CONFIG = {
  botToken: '9108932039:AAF9Ealepz6TLidw0P0GZO-X5aT8TLikG34',
  botUsername: 'tetastelor_bot',
  apiUrl: 'https://api.telegram.org/bot9108932039:AAF9Ealepz6TLidw0P0GZO-X5aT8TLikG34'
};

let cfg = Object.assign({
  host: 'w88bb287.ala.asia-southeast1.emqxsl.com',
  port: 8084,
  prefix: 'andrian/inkubator',
  user: 'web_dashboard',
  pass: 'dashboard2026'
}, loadJSON(STORE_KEYS.CFG, {}));
if (!cfg.pass) cfg.pass = 'dashboard2026';

const DEFAULT_DEVICE_ID = 'a311a9fb-b8a7-4e48-b857-bdd19f92a070';

let supabaseCfg = Object.assign({
  url: 'https://pgduktuaczxhwguyxqnl.supabase.co',
  publishableKey: 'sb_publishable_iYTm3C65XIvaBKs-o0bCHg_23HKNGDH',
  deviceId: DEFAULT_DEVICE_ID,
  tableDeviceStatus: 'device_status',
  tableTelemetry: 'telemetry',
  tableHourly: 'hourly_stats',
  tableDaily: 'daily_stats',
  tableEvents: 'events',
  tableRack: 'rack_state',
  tableRackTurns: 'rack_turns',
  tableOutages: 'outages',
  tableSubscribers: 'telegram_subscribers'
}, loadJSON(STORE_KEYS.SUPABASE, {}));

if (!supabaseCfg.url || supabaseCfg.url.trim() === '' || supabaseCfg.url.includes('[YOUR_PROJECT_REF]')) {
  supabaseCfg.url = 'https://pgduktuaczxhwguyxqnl.supabase.co';
}
if (!supabaseCfg.deviceId) supabaseCfg.deviceId = DEFAULT_DEVICE_ID;
if (!supabaseCfg.tableDeviceStatus) supabaseCfg.tableDeviceStatus = 'device_status';
if (!supabaseCfg.tableTelemetry || supabaseCfg.tableTelemetry === 'incubator_telemetry') supabaseCfg.tableTelemetry = 'telemetry';
if (!supabaseCfg.tableHourly) supabaseCfg.tableHourly = 'hourly_stats';
if (!supabaseCfg.tableDaily) supabaseCfg.tableDaily = 'daily_stats';
if (!supabaseCfg.tableEvents || supabaseCfg.tableEvents === 'incubator_events') supabaseCfg.tableEvents = 'events';
if (!supabaseCfg.tableRack || supabaseCfg.tableRack === 'incubator_rack_state') supabaseCfg.tableRack = 'rack_state';
if (!supabaseCfg.tableRackTurns) supabaseCfg.tableRackTurns = 'rack_turns';
if (!supabaseCfg.tableOutages || supabaseCfg.tableOutages === 'incubator_outages') supabaseCfg.tableOutages = 'outages';
if (!supabaseCfg.tableSubscribers) supabaseCfg.tableSubscribers = 'telegram_subscribers';

let telegramSubscribers = loadJSON(STORE_KEYS.TELEGRAM, []);

// State lokal
let samples = loadJSON(STORE_KEYS.SAMPLES, []);
let hourlyLogs = loadJSON(STORE_KEYS.HOURLY, {});
let dailyLogs = loadJSON(STORE_KEYS.DAILY, {});
let eventLogs = loadJSON(STORE_KEYS.EVENTS, []);
let outageLogs = loadJSON(STORE_KEYS.OUTAGES, []);
let rackState = Object.assign({
  intervalHours: 6,
  lastTurnTs: 0,
  nextDir: 'Kiri (Sisi X)',
  todayDate: '',
  todayCount: 0
}, loadJSON(STORE_KEYS.RACK, {}));

let lastKnownDeviceId = supabaseCfg.deviceId || DEFAULT_DEVICE_ID;
let supabaseClient = null;
let dbConnected = false;
let supabaseSynced = false;
let isSyncingDb = false;
let lastDbPushTs = 0;

let mqttClient = null;
let wsConnected = false;
let espLwtStatus = 'unknown';
let lastPayloadTs = 0;
let latestData = null;
let activeOutageStart = null;

// Cooldown Notifikasi Telegram
const notifCooldowns = {
  esp_offline: 0,
  esp_online: 0,
  overheat: 0,
  sensor_error: 0,
  rack_due: 0
};

// Telegram Poll Offset
let lastTelegramUpdateId = 0;
let telegramConflict = false;

try { setInterval(updateRealtimeClock, 1000); updateRealtimeClock(); } catch(e){}

// =====================================================================
//  TOAST NOTIFICATION HELPER
// =====================================================================
function showToast(message, type = 'info') {
  const box = document.getElementById('toastBox');
  if (!box) return;
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = message;
  box.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateY(-10px)';
    t.style.transition = 'all 0.25s ease';
    setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, 300);
  }, 3500);
}

// =====================================================================
//  REALTIME WIB CLOCK
// =====================================================================
function updateRealtimeClock() {
  const now = new Date();
  const timeStr = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false
  }).format(now).replace(/\./g, ':');

  const dateStr = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long', day: 'numeric', month: 'short', year: 'numeric'
  }).format(now);

  const clockEl = document.getElementById('d-jam-wib');
  if (clockEl) clockEl.textContent = `${timeStr} WIB`;
  const dateEl = document.getElementById('d-clock-date');
  if (dateEl) dateEl.textContent = dateStr;
}

// =====================================================================
//  THEME & NAVIGATION
// =====================================================================
function applyTheme(t) {
  rootEl.setAttribute('data-theme', t);
  saveJSON(STORE_KEYS.THEME, t);
  const icon = document.getElementById('themeIcon');
  if (icon) {
    icon.replaceChildren();
    const ns = 'http://www.w3.org/2000/svg';
    const nodes = t === 'dark'
      ? [['circle', { cx: 12, cy: 12, r: 5 }], ['line', { x1: 12, y1: 1, x2: 12, y2: 3 }], ['line', { x1: 12, y1: 21, x2: 12, y2: 23 }], ['line', { x1: 1, y1: 12, x2: 3, y2: 12 }], ['line', { x1: 21, y1: 12, x2: 23, y2: 12 }]]
      : [['path', { d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' }]];
    nodes.forEach(([tag, attrs]) => { const el = document.createElementNS(ns, tag); Object.entries(attrs).forEach(([name, value]) => el.setAttribute(name, value)); icon.appendChild(el); });
  }
  if (typeof renderAllCharts === 'function') renderAllCharts();
}

function switchPage(pageName) {
  document.querySelectorAll('.nav-item, .d-nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.page === pageName);
    b.setAttribute('data-active', b.dataset.page === pageName ? 'true' : 'false');
    if (b.dataset.page === pageName) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  document.querySelectorAll('.page').forEach(p => {
    p.classList.toggle('active', p.id === 'page-' + pageName);
  });
  if (pageName === 'monitoring' || pageName === 'dashboard') {
    setTimeout(renderAllCharts, 40);
  }
  const drawer = document.getElementById('mobileDrawer');
  if (drawer && drawer.open) drawer.close();
}

// =====================================================================
//  WIB TIME HELPERS
// =====================================================================
function getWibParts(dateObj = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false
  });
  const parts = {};
  fmt.formatToParts(dateObj).forEach(p => { parts[p.type] = p.value; });
  const dateStr = `${parts.year}-${parts.month}-${parts.day}`;
  const hourStr = `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:00`;
  const timeStr = `${parts.hour}:${parts.minute}:${parts.second}`;
  const hmStr = `${parts.hour}:${parts.minute}`;
  return { dateStr, hourStr, timeStr, hmStr };
}

function formatDurationMs(ms) {
  const totalMin = Math.max(1, Math.round(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0 && m > 0) return `${h} jam ${m} menit`;
  if (h > 0) return `${h} jam`;
  return `${m} menit`;
}

// =====================================================================
//  NOTIFIKASI TELEGRAM MULTI-USER & DUA ARAH
// =====================================================================
async function muatDaftarTelegram() {
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from(supabaseCfg.tableSubscribers || 'telegram_subscribers')
        .select('*');
      if (!error && data && data.length > 0) {
        telegramSubscribers = data.map(sub => ({
          id: sub.id,
          chat_id: sub.chat_id,
          catatan: sub.first_name || sub.catatan || 'Penerima',
          role: sub.role || 'admin',
          is_active: sub.is_active !== false,
          created_at: sub.subscribed_at || sub.created_at || new Date().toISOString()
        }));
        saveJSON(STORE_KEYS.TELEGRAM, telegramSubscribers);
      }
    } catch (e) {
      console.warn('Gagal memuat telegram_subscribers dari Supabase:', e);
    }
  }
  renderTelegramSubscribersList();
}

function renderTelegramSubscribersList() {
  const container = document.getElementById('tgSubscriberList');
  const countBadge = document.getElementById('tgCountBadge');
  if (!container) return;
  if (countBadge) countBadge.textContent = `${telegramSubscribers.length} Penerima`;
  if (!telegramSubscribers || telegramSubscribers.length === 0) {
    container.innerHTML = '<p class="muted" style="padding:10px 0">Belum ada Chat ID tersimpan. Masukkan Chat ID di atas untuk mulai menerima notifikasi.</p>';
    return;
  }
  container.innerHTML = telegramSubscribers.map(sub => {
    const note = sub.catatan || 'Tanpa Catatan';
    const cid = sub.chat_id;
    return `
      <div class="tg-sub-item">
        <div class="tg-sub-info">
          <div class="tg-sub-title">${escapeHtml(note)}</div>
          <div class="tg-sub-id">Chat ID: ${escapeHtml(String(cid))}</div>
        </div>
        <div style="display:flex;align-items:center;gap:6px">
          <button class="btn btn-secondary btn-sm" onclick="kirimTesKeSatu('${escapeHtml(String(cid))}')">Tes</button>
          <button class="btn btn-danger btn-sm" onclick="hapusChatIdTelegram('${escapeHtml(String(cid))}')">Hapus</button>
        </div>
      </div>
    `;
  }).join('');
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

async function tambahChatIdTelegram() {
  const inputId = document.getElementById('tgChatId');
  const inputNote = document.getElementById('tgCatatan');
  if (!inputId) return;
  const chatId = inputId.value.trim();
  const catatan = (inputNote ? inputNote.value : '').trim();
  if (!chatId) { showToast('Harap masukkan Chat ID Telegram!', 'error'); return; }
  const exists = telegramSubscribers.some(s => String(s.chat_id) === String(chatId));
  if (exists) { showToast('Chat ID ini sudah ada dalam daftar!', 'warn'); return; }
  const newSub = { chat_id: chatId, catatan: catatan || 'Penerima', is_active: true, created_at: new Date().toISOString() };
  const deviceId = (latestData && latestData.device_id) || lastKnownDeviceId || DEFAULT_DEVICE_ID;
  let savedToCloud = false;
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from(supabaseCfg.tableSubscribers || 'telegram_subscribers')
        .insert([{ device_id: deviceId, chat_id: Number(chatId) || chatId, first_name: catatan || 'Penerima', role: 'admin', is_active: true }])
        .select();
      if (error) {
        console.warn('Supabase insert subscriber error:', error);
        showToast('Disimpan lokal (Supabase telegram_subscribers belum siap: ' + error.message + ')', 'warn');
      } else {
        savedToCloud = true;
        if (data && data[0] && data[0].id) newSub.id = data[0].id;
      }
    } catch (e) { console.warn('Supabase insert subscriber exception:', e); }
  }
  telegramSubscribers.unshift(newSub);
  saveJSON(STORE_KEYS.TELEGRAM, telegramSubscribers);
  renderTelegramSubscribersList();
  inputId.value = '';
  if (inputNote) inputNote.value = '';
  if (savedToCloud || !supabaseClient) showToast(`Chat ID ${chatId} berhasil ditambahkan!`, 'success');
  kirimPesanTelegram(chatId, `🎉 <b>Selamat!</b> Anda telah terdaftar sebagai penerima notifikasi Smart Egg Incubator. Ketik /status kapan saja untuk memantau suhu telur.`);
}

async function hapusChatIdTelegram(chatId) {
  if (!confirm(`Hapus Chat ID ${chatId} dari daftar notifikasi?`)) return;
  if (supabaseClient) {
    try {
      const { error } = await supabaseClient.from(supabaseCfg.tableSubscribers || 'telegram_subscribers').delete().eq('chat_id', Number(chatId) || chatId);
      if (error) { console.warn('Supabase delete subscriber error:', error); showToast('Gagal menghapus Chat ID dari Supabase: ' + error.message, 'error'); return; }
    } catch (e) { console.warn('Supabase delete subscriber exception:', e); }
  }
  telegramSubscribers = telegramSubscribers.filter(s => String(s.chat_id) !== String(chatId));
  saveJSON(STORE_KEYS.TELEGRAM, telegramSubscribers);
  renderTelegramSubscribersList();
  showToast(`Chat ID ${chatId} telah dihapus.`, 'info');
}

async function deteksiChatIdDariBot() {
  showToast('Memeriksa pesan masuk di @tetastelor_bot...', 'info');
  try {
    const url = `${TELEGRAM_CONFIG.apiUrl}/getUpdates?limit=10`;
    const res = await fetch(url);
    if (res.status === 409) { showToast('Bot sedang dipakai sesi lain (409). Tutup tab/hosting lain yang memakai bot ini, lalu coba lagi.', 'warn'); return; }
    const json = await res.json();
    if (!json.ok || !json.result || json.result.length === 0) { showToast('Belum ada pesan baru. Kirim chat apa saja ke @tetastelor_bot di Telegram terlebih dahulu!', 'warn'); return; }
    const lastUpdate = json.result[json.result.length - 1];
    const msg = lastUpdate.message || lastUpdate.edited_message;
    if (msg && msg.chat) {
      const detectedId = msg.chat.id;
      const name = msg.from ? `${msg.from.first_name || ''} ${msg.from.last_name || ''}`.trim() : 'User Telegram';
      document.getElementById('tgChatId').value = String(detectedId);
      document.getElementById('tgCatatan').value = `HP ${name}`;
      showToast(`Terdeteksi Chat ID: ${detectedId} (${name})`, 'success');
    } else { showToast('Tidak ada pesan baru yang valid.', 'warn'); }
  } catch (err) { console.error('Error getUpdates:', err); showToast('Gagal memeriksa bot. Pastikan internet aktif.', 'error'); }
}

async function kirimPesanTelegram(chatId, textHtml) {
  try {
    const url = `${TELEGRAM_CONFIG.apiUrl}/sendMessage`;
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: textHtml, parse_mode: 'HTML' }) });
    const json = await res.json();
    return json.ok;
  } catch (err) { console.error(`Gagal kirim telegram ke ${chatId}:`, err); return false; }
}

async function kirimTelegramKeSemua(pesan) {
  let daftar = telegramSubscribers || [];
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from(supabaseCfg.tableSubscribers || 'telegram_subscribers')
        .select('chat_id, is_active').eq('is_active', true);
      if (!error && Array.isArray(data)) {
        daftar = data;
        telegramSubscribers = data.map(d => ({ chat_id: d.chat_id, is_active: d.is_active !== false, catatan: (telegramSubscribers.find(s => String(s.chat_id) === String(d.chat_id)) || {}).catatan || '' }));
        renderTelegramSubscribersList();
      }
    } catch (e) { console.warn('Gagal ambil subscriber Supabase, pakai cache lokal:', e); }
  }
  if (!daftar || daftar.length === 0) return 0;
  let successCount = 0;
  for (const sub of daftar) {
    if (sub.is_active === false) continue;
    const ok = await kirimPesanTelegram(sub.chat_id, pesan);
    if (ok) successCount++;
  }
  return successCount;
}

async function kirimTesKeSatu(chatId) {
  const sub = (telegramSubscribers || []).find(s => String(s.chat_id) === String(chatId));
  const catatan = (sub && sub.catatan) || 'Penerima';
  showToast(`Mengirim pesan tes ke ${catatan}...`, 'info');
  const wib = getWibParts();
  const pesan = `🔔 <b>Uji Coba Notifikasi Inkubator Telur</b>\n\nWaktu: ${wib.timeStr} WIB\nStatus: Sistem notifikasi aktif & berfungsi dengan baik.`;
  const ok = await kirimPesanTelegram(chatId, pesan);
  if (ok) { showToast(`Pesan tes berhasil terkirim ke ${chatId}!`, 'success'); }
  else { showToast(`Gagal mengirim ke ${chatId}. Pastikan sudah klik Start di @${TELEGRAM_CONFIG.botUsername}`, 'error'); }
}

async function kirimTesSemuaTelegram() {
  if (!telegramSubscribers.length) { showToast('Belum ada Chat ID tersimpan!', 'warn'); return; }
  showToast('Mengirim pesan tes ke seluruh penerima...', 'info');
  const wib = getWibParts();
  const pesan = `📢 <b>Broadcast Tes Smart Egg Incubator</b>\n\nWaktu: ${wib.timeStr} WIB\nStatus: Bot terhubung ke semua subscriber aktif.`;
  const count = await kirimTelegramKeSemua(pesan);
  showToast(`Berhasil mengirim pesan ke ${count} penerima!`, 'success');
}

// ---------------------------------------------------------------------
// KONTROL DUA ARAH: POLLING PERINTAH TELEGRAM
// ---------------------------------------------------------------------
async function pollTelegramBot() {
  try {
    const url = `${TELEGRAM_CONFIG.apiUrl}/getUpdates?offset=${lastTelegramUpdateId + 1}&timeout=3`;
    const res = await fetch(url);
    if (res.status === 409) { telegramConflict = true; return; }
    const json = await res.json();
    if (json.ok && Array.isArray(json.result)) {
      for (const upd of json.result) {
        lastTelegramUpdateId = Math.max(lastTelegramUpdateId, upd.update_id);
        const msg = upd.message;
        if (!msg || !msg.text) continue;
        const senderChatId = String(msg.chat.id);
        const text = msg.text.trim();
        const isSubscriber = telegramSubscribers.some(s => String(s.chat_id) === senderChatId);
        if (!isSubscriber) {
          if (text.startsWith('/start')) {
            kirimPesanTelegram(senderChatId, `Halo! Chat ID Anda adalah: <code>${senderChatId}</code>.\n\nSalin Chat ID ini dan masukkan ke menu Settings pada Website Inkubator untuk mengaktifkan notifikasi & kontrol.`);
          }
          continue;
        }
        handleTelegramCommand(senderChatId, text);
      }
    }
  } catch (err) {}
  finally {
    const delay = telegramConflict ? 30000 : 4000;
    telegramConflict = false;
    setTimeout(pollTelegramBot, delay);
  }
}

function handleTelegramCommand(chatId, cmdText) {
  const parts = cmdText.split(' ');
  const cmd = parts[0].toLowerCase();
  const arg1 = parts[1];
  if (cmd === '/start' || cmd === '/help') {
    kirimPesanTelegram(chatId, `🥚 <b>Smart Egg Incubator Bot</b>\n\nPerintah yang dapat digunakan:\n• <b>/status</b> — Cek suhu, kelembaban, dimmer & rak\n• <b>/suhu 37.8</b> — Mengatur target suhu (°C)\n• <b>/hum 55</b> — Mengatur target kelembapan (%)\n• <b>/geser</b> — Catat aktivitas pemutaran rak\n• <b>/alat on</b> atau <b>/alat off</b> — Kontrol daya pemanas`);
  } else if (cmd === '/status') {
    const d = latestData || {};
    const cd = document.getElementById('rackCountdown') ? document.getElementById('rackCountdown').textContent : '--';
    const msg = `📊 <b>Status Terkini Inkubator Telur</b>\n\n` +
      `📅 <b>Hari:</b> ${d.hari || 1} / 21 (${d.fase_nama || 'Pengeraman'})\n` +
      `🌡️ <b>Suhu:</b> <b>${d.suhu !== undefined ? Number(d.suhu).toFixed(1) : '--'}°C</b> (Target: ${d.tgtSuhu ?? d.target_suhu ?? 37.8}°C)\n` +
      `💧 <b>Kelembaban:</b> <b>${(d.hum ?? d.kelembaban) !== undefined && (d.hum ?? d.kelembaban) !== null ? Math.round(Number(d.hum ?? d.kelembaban)) : '--'}%</b> (Target: ${d.tgtHum ?? d.target_hum ?? 55}%)\n` +
      `💡 <b>Dimmer Pemanas:</b> ${d.dimmer ?? '--'}%\n` +
      `🔄 <b>Pengingat Rak:</b> ${cd} (${rackState.nextDir || 'Kiri'})\n` +
      `📡 <b>Koneksi ESP32:</b> ${espLwtStatus === 'online' ? '🟢 Online' : '🔴 Offline'}`;
    kirimPesanTelegram(chatId, msg);
  } else if (cmd === '/suhu') {
    const v = parseFloat(arg1);
    if (isNaN(v) || v < 35.0 || v > 40.0) { kirimPesanTelegram(chatId, `⚠️ Masukkan target suhu yang valid antara 35.0 sampai 40.0 °C. Contoh: <code>/suhu 37.8</code>`); return; }
    kirimPerintah({ cmd: 'target', val: v });
    kirimPesanTelegram(chatId, `✅ <b>Target suhu berhasil diubah ke ${v.toFixed(1)}°C!</b>`);
    pushEventLog(getWibParts().timeStr, `Target suhu diubah via Telegram ke ${v.toFixed(1)}°C`, 'info');
  } else if (cmd === '/hum') {
    const v = parseInt(arg1, 10);
    if (isNaN(v) || v < 40 || v > 80) { kirimPesanTelegram(chatId, `⚠️ Masukkan target kelembaban antara 40 sampai 80 %. Contoh: <code>/hum 55</code>`); return; }
    kirimPerintah({ cmd: 'target_hum', val: v });
    kirimPesanTelegram(chatId, `✅ <b>Target kelembapan berhasil diubah ke ${v}%!</b>`);
    pushEventLog(getWibParts().timeStr, `Target kelembaban diubah via Telegram ke ${v}%`, 'info');
  } else if (cmd === '/geser') {
    catatGeserRak();
    kirimPesanTelegram(chatId, `✅ <b>Rak geser telur berhasil dicatat telah digeser!</b> Hitung mundur diperbarui.`);
  } else if (cmd === '/alat') {
    if (arg1 === 'on' || arg1 === '1') { kirimPerintah({ cmd: 'power', val: 'on' }); kirimPesanTelegram(chatId, `✅ <b>Pemanas inkubator dinyalakan (ON).</b>`); }
    else if (arg1 === 'off' || arg1 === '0') { kirimPerintah({ cmd: 'power', val: 'off' }); kirimPesanTelegram(chatId, `⚠️ <b>Pemanas inkubator dimatikan manual (OFF).</b>`); }
    else { kirimPesanTelegram(chatId, `Format salah. Gunakan <code>/alat on</code> atau <code>/alat off</code>`); }
  }
}

// =====================================================================
//  SUPABASE DATABASE INTEGRATION & DATA RESUMPTION
// =====================================================================
function syncSupabaseInputs() {
  const sUrl = document.getElementById('cfgSbUrl');
  const sKey = document.getElementById('cfgSbKey');
  const sTbl = document.getElementById('cfgSbTable');
  const mUrl = document.getElementById('mSbUrl');
  const mKey = document.getElementById('mSbKey');
  const mTbl = document.getElementById('mSbTable');
  if (sUrl) sUrl.value = supabaseCfg.url || '';
  if (sKey) sKey.value = supabaseCfg.publishableKey || '';
  if (sTbl) sTbl.value = supabaseCfg.tableTelemetry || 'telemetry';
  if (mUrl) mUrl.value = supabaseCfg.url || '';
  if (mKey) mKey.value = supabaseCfg.publishableKey || '';
  if (mTbl) mTbl.value = supabaseCfg.tableTelemetry || 'telemetry';
}
function bukaModalDB() { syncSupabaseInputs(); const modal = document.getElementById('dbModal'); if (modal && !modal.open) modal.showModal(); }
function tutupModalDB() { const modal = document.getElementById('dbModal'); if (modal && modal.open) modal.close(); }
function simpanDariModalDB() {
  supabaseCfg.url = (document.getElementById('mSbUrl').value || '').trim();
  supabaseCfg.publishableKey = (document.getElementById('mSbKey').value || '').trim();
  supabaseCfg.tableTelemetry = (document.getElementById('mSbTable').value || 'telemetry').trim();
  saveJSON(STORE_KEYS.SUPABASE, supabaseCfg); syncSupabaseInputs(); tutupModalDB(); initSupabase(true);
}
function simpanKonfigurasiSupabase() {
  supabaseCfg.url = (document.getElementById('cfgSbUrl').value || '').trim();
  supabaseCfg.publishableKey = (document.getElementById('cfgSbKey').value || '').trim();
  supabaseCfg.tableTelemetry = (document.getElementById('cfgSbTable').value || 'telemetry').trim();
  saveJSON(STORE_KEYS.SUPABASE, supabaseCfg); syncSupabaseInputs(); initSupabase(true);
}
function tarikDataLamaSupabaseManual() {
  if (!supabaseCfg.url) { showToast('Harap masukkan Supabase Project URL terlebih dahulu!', 'warn'); bukaModalDB(); return; }
  loadHistoricalDataFromSupabase(true);
}
function updateDbStatusUI(state, text) {
  const dot = document.getElementById('dbDot');
  const txt = document.getElementById('dbStatusText');
  const sBadge = document.getElementById('s-db-badge');
  const sStatus = document.getElementById('s-db-status');
  if (dot) dot.className = 'dot ' + state;
  if (txt) txt.textContent = text;
  if (sBadge) {
    sBadge.className = 'pill ' + (state === 'online' ? 'ok' : (state === 'warn' ? 'warn' : 'bad'));
    sBadge.textContent = state === 'online' ? 'ONLINE' : (state === 'warn' ? 'PERIKSA' : 'OFFLINE');
  }
  if (sStatus) {
    const pillClass = state === 'online' ? 'ok' : (state === 'warn' ? 'warn' : 'bad');
    sStatus.innerHTML = `<span class="pill ${pillClass}">${text}</span>`;
  }
}
function initSupabase(isManual = false) {
  if (!supabaseCfg.url) { updateDbStatusUI('warn', 'Butuh Project URL'); if (isManual) showToast('Harap isi Supabase Project URL (contoh: https://xxxx.supabase.co)!', 'warn'); return; }
  if (typeof window.supabase === 'undefined' || !window.supabase.createClient) { updateDbStatusUI('warn', 'SDK Supabase Menunggu'); return; }
  try {
    supabaseClient = window.supabase.createClient(supabaseCfg.url, supabaseCfg.publishableKey, { auth: { persistSession: false } });
    updateDbStatusUI('warn', 'Memuat Cloud...');
    loadHistoricalDataFromSupabase(isManual);
    muatDaftarTelegram();
  } catch (err) { console.error('Supabase init error:', err); updateDbStatusUI('offline', 'Gagal Koneksi'); if (isManual) showToast('Gagal menghubungkan ke Supabase: ' + err.message, 'error'); }
}
function normalizeTelemetryRow(r) {
  const ts = r.ts ? (typeof r.ts === 'number' ? r.ts : new Date(r.ts).getTime()) :
             (r.recorded_at ? new Date(r.recorded_at).getTime() :
             (r.created_at ? new Date(r.created_at).getTime() : Date.now()));
  const wibParts = getWibParts(new Date(ts));
  const wib = r.wib || (r.recorded_at_wib ? r.recorded_at_wib.slice(11, 16) : (r.jam_wib ? r.jam_wib.slice(0, 5) : wibParts.hmStr));
  const date = r.date || (r.recorded_at_wib ? r.recorded_at_wib.slice(0, 10) : (r.tanggal || wibParts.dateStr));
  const suhu = Number(r.suhu ?? r.temperature ?? r.temp ?? 0);
  const tgtSuhu = Number(r.tgtSuhu ?? r.target_suhu ?? r.target_temp ?? 37.8);
  const hum = Number(r.hum ?? r.kelembaban ?? r.humidity ?? 0);
  const tgtHum = Number(r.tgtHum ?? r.target_hum ?? r.target_humidity ?? 55);
  const dimmer = Number(r.dimmer ?? r.power ?? 0);
  const servo = Number(r.servo ?? r.sudut_servo ?? 0);
  const hari = Number(r.hari ?? r.day ?? 1);
  return {
    ts, wib, date, hari, suhu, tgtSuhu, hum, tgtHum, dimmer, servo,
    alat_on: r.alat_on !== undefined ? Boolean(r.alat_on) : true,
    mode: r.mode || 'OTOMATIS',
    status: r.status || r.status_sistem || '',
    status_suhu: r.status_suhu || 'Normal',
    status_hum: r.status_hum || 'Normal',
    sensor_ok: r.sensor_ok !== undefined ? Boolean(r.sensor_ok) : true,
    ntp_ok: r.ntp_ok !== undefined ? Boolean(r.ntp_ok) : true,
    fase_nama: r.fase_nama || (hari >= 19 ? 'Fase 2 (Lockdown)' : 'Fase 1 (Pengeraman)'),
    mulai_wib: r.mulai_wib || '',
    bias: r.bias,
    jam_wib: r.jam_wib || (r.recorded_at_wib && r.recorded_at_wib.length >= 19 ? r.recorded_at_wib.slice(11, 19) : (wib + ':00')),
    jam_ke: r.jam_ke || 0,
    total: r.total || r.total_hari || 21
  };
}
function recomputeAggregationsFromSamples() {
  hourlyLogs = {}; dailyLogs = {};
  for (const s of samples) {
    const d = new Date(s.ts); const wib = getWibParts(d);
    const hk = wib.hourStr;
    if (!hourlyLogs[hk]) {
      hourlyLogs[hk] = { hourKey: hk, date: s.date || wib.dateStr, hari: s.hari || 1, count: 0, sumT: 0, minT: s.suhu, maxT: s.suhu, sumH: 0, minH: s.hum, maxH: s.hum, sumDim: 0, tgtT: s.tgtSuhu, tgtH: s.tgtHum };
    }
    const hObj = hourlyLogs[hk];
    hObj.count++; hObj.sumT += s.suhu; hObj.minT = Math.min(hObj.minT, s.suhu); hObj.maxT = Math.max(hObj.maxT, s.suhu);
    hObj.sumH += s.hum; hObj.minH = Math.min(hObj.minH, s.hum); hObj.maxH = Math.max(hObj.maxH, s.hum);
    hObj.sumDim += (s.dimmer || 0);
    const dk = `Hari-${s.hari || 1}_${s.date || wib.dateStr}`;
    if (!dailyLogs[dk]) {
      dailyLogs[dk] = { hari: s.hari || 1, date: s.date || wib.dateStr, count: 0, sumT: 0, minT: s.suhu, maxT: s.suhu, sumH: 0, minH: s.hum, maxH: s.hum, sumDim: 0 };
    }
    const dObj = dailyLogs[dk];
    dObj.count++; dObj.sumT += s.suhu; dObj.minT = Math.min(dObj.minT, s.suhu); dObj.maxT = Math.max(dObj.maxT, s.suhu);
    dObj.sumH += s.hum; dObj.minH = Math.min(dObj.minH, s.hum); dObj.maxH = Math.max(dObj.maxH, s.hum);
    dObj.sumDim += (s.dimmer || 0);
  }
  saveJSON(STORE_KEYS.HOURLY, hourlyLogs); saveJSON(STORE_KEYS.DAILY, dailyLogs);
}
function applyLatestDataToUI(d) {
  d.hum = d.hum ?? d.kelembaban ?? null;
  d.kelembaban = d.hum;
  d.target_suhu = d.tgtSuhu ?? d.target_suhu ?? 37.8;
  d.target_hum = d.tgtHum ?? d.target_hum ?? 55;
  d.tgtSuhu = d.tgtSuhu ?? d.target_suhu ?? 37.8;
  d.tgtHum = d.tgtHum ?? d.target_hum ?? 55;
  d.status = d.status || d.status_sistem || '';
  latestData = d;
  const suhuEl = document.getElementById('d-suhu');
  if (suhuEl) suhuEl.textContent = d.suhu !== null && d.suhu !== undefined ? Number(d.suhu).toFixed(1) : '--.-';
  document.getElementById('d-hum').textContent = d.hum !== null && d.hum !== undefined ? Math.round(Number(d.hum)) + '%' : '--%';
  document.getElementById('d-target-suhu').textContent = `Target: ${Number(d.tgtSuhu).toFixed(1)}°C`;
  document.getElementById('d-target-hum').textContent = Math.round(Number(d.tgtHum));
  document.getElementById('d-fase-nama').textContent = d.fase_nama || (d.hari >= 19 ? 'Fase 2 (Lockdown)' : 'Fase 1 (Pengeraman)');
  document.getElementById('d-mulai-info').textContent = d.mulai_wib ? `Mulai: ${d.mulai_wib} WIB` : 'Sinkronisasi aktif';
  document.getElementById('d-dimmer').textContent = (d.dimmer ?? '--') + '%';
  document.getElementById('d-servo').textContent = (d.servo ?? '--') + '°';
  const alatChip = document.getElementById('d-alat');
  if (alatChip) {
    alatChip.className = `chip ${d.alat_on ? 'ok' : 'bad'}`;
    alatChip.textContent = d.alat_on ? 'AKTIF (ON)' : 'MATI (OFF)';
  }
  document.getElementById('d-mode').textContent = d.mode || 'OTOMATIS';
  const hari = d.hari || 1; const total = d.total || 21;
  document.getElementById('d-hari').textContent = `Hari ${hari} / ${total}` + (hari >= 21 ? ' (Selesai)' : '');
  document.getElementById('d-jam-ke').textContent = `Jam ke-${d.jam_ke ?? 0} hari ini`;
  document.getElementById('d-bar').style.width = Math.min(100, (hari / total) * 100) + '%';
  const ntpBadge = document.getElementById('d-ntp-badge');
  if (ntpBadge) { ntpBadge.textContent = d.ntp_ok ? 'NTP WIB Akurat' : 'RTC Cadangan'; ntpBadge.className = 'pill ' + (d.ntp_ok ? 'ok' : 'warn'); }
  const pSuhu = document.getElementById('d-status-suhu');
  if (pSuhu) { pSuhu.textContent = `Suhu: ${d.status_suhu || '—'}`; pSuhu.className = 'pill ' + getStatusPillClass(d.status_suhu); }
  const pHum = document.getElementById('d-status-hum');
  if (pHum) { pHum.textContent = `Kelembapan: ${d.status_hum || '—'}`; pHum.className = 'pill ' + getStatusPillClass(d.status_hum); }
  const tech = document.getElementById('d-status-teknis');
  if (tech) tech.textContent = `Kendali: ${d.status || '—'}`;
  const cAlat = document.getElementById('c-alat-status');
  if (cAlat) cAlat.textContent = `Status: ${d.alat_on ? 'ON (Menyala)' : 'OFF (Dimatikan)'}`;
  const lblSuhu = document.getElementById('lblChartTgtSuhu');
  if (lblSuhu) lblSuhu.textContent = `Target: ${Number(d.tgtSuhu || 37.8).toFixed(1)}°C`;
  const lblHum = document.getElementById('lblChartTgtHum');
  if (lblHum) lblHum.textContent = `Target: ${Math.round(d.tgtHum || 55)}%`;
  const sNtp = document.getElementById('s-ntp');
  if (sNtp) sNtp.textContent = d.ntp_ok ? 'Tersinkronisasi (WIB)' : 'Mode RTC Offline';
  const sBias = document.getElementById('s-bias');
  if (sBias) sBias.textContent = d.bias !== undefined && d.bias !== null ? `${d.bias}°` : '—';
  const sSensor = document.getElementById('s-sensor');
  if (sSensor) sSensor.innerHTML = d.sensor_ok ? '<span class="pill ok">DHT22 Normal</span>' : '<span class="pill bad">DHT22 Error</span>';
  const sMulai = document.getElementById('s-mulai');
  if (sMulai) sMulai.textContent = d.mulai_wib ? `${d.mulai_wib} WIB` : '—';
}

function mapHourlyRow(r) {
  const cnt = Math.max(1, Number(r.sample_count || 1));
  const avgT = Number(r.suhu_avg || 0);
  const avgH = Number(r.hum_avg || 0);
  const avgD = Number(r.dimmer_avg || 0);
  return {
    hourKey: r.hour_key,
    date: r.date_wib,
    hari: Number(r.hari || 1),
    count: cnt,
    sumT: avgT * cnt,
    minT: Number(r.suhu_min ?? avgT),
    maxT: Number(r.suhu_max ?? avgT),
    sumH: avgH * cnt,
    minH: Number(r.hum_min ?? avgH),
    maxH: Number(r.hum_max ?? avgH),
    sumDim: avgD * cnt,
    tgtT: Number(r.target_suhu || 37.8),
    tgtH: Number(r.target_hum || 55)
  };
}

function mapDailyRow(r) {
  const cnt = Math.max(1, Number(r.sample_count || 1));
  const avgT = Number(r.suhu_avg || 0);
  const avgH = Number(r.hum_avg || 0);
  const avgD = Number(r.dimmer_avg || 0);
  return {
    hari: Number(r.hari || 1),
    date: r.date_wib,
    count: cnt,
    sumT: avgT * cnt,
    minT: Number(r.suhu_min ?? avgT),
    maxT: Number(r.suhu_max ?? avgT),
    sumH: avgH * cnt,
    minH: Number(r.hum_min ?? avgH),
    maxH: Number(r.hum_max ?? avgH),
    sumDim: avgD * cnt,
    totalOutageMin: Number(r.total_outage_min || 0)
  };
}

function extractWibHm(strVal, fallbackIso) {
  if (typeof strVal === 'string' && strVal.trim()) {
    const s = strVal.trim();
    if (s.length >= 16) return s.slice(11, 16);
    if (s.length >= 5) return s.slice(0, 5);
  }
  if (fallbackIso) return getWibParts(new Date(fallbackIso)).hmStr;
  return '';
}

async function loadHistoricalDataFromSupabase(isManual = false) {
  if (!supabaseClient) return;
  isSyncingDb = true;
  try {
    let dev = lastKnownDeviceId || supabaseCfg.deviceId || DEFAULT_DEVICE_ID;
    try {
      const stRes = await supabaseClient
        .from(supabaseCfg.tableDeviceStatus || 'device_status')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1);
      if (!stRes.error && stRes.data && stRes.data.length > 0) {
        const st = stRes.data[0];
        if (st.device_id) {
          lastKnownDeviceId = st.device_id;
          dev = st.device_id;
        }
        const statusSnapshot = {
          ts: st.last_payload_at ? new Date(st.last_payload_at).getTime() : Date.now(),
          device_id: st.device_id,
          suhu: Number(st.suhu),
          tgtSuhu: Number(st.target_suhu || 37.8),
          hum: Number(st.kelembaban),
          tgtHum: Number(st.target_hum || 55),
          dimmer: Number(st.dimmer || 0),
          servo: Number(st.servo || 0),
          alat_on: st.alat_on !== undefined ? Boolean(st.alat_on) : true,
          mode: st.mode || 'OTOMATIS',
          hari: Number(st.hari || 1),
          jam_ke: Number(st.jam_ke || 0),
          total: 21,
          fase_nama: st.fase_nama || (st.hari >= 19 ? 'Fase 2 (Lockdown)' : 'Fase 1 (Pengeraman)'),
          mulai_wib: st.mulai_wib || '',
          sensor_ok: st.sensor_ok !== false,
          ntp_ok: st.ntp_ok !== false,
          status_suhu: st.status_suhu || 'Normal',
          status_hum: st.status_hum || 'Normal',
          status: st.status_sistem || 'Stabil di target',
          bias: st.bias
        };
        if (!latestData) {
          applyLatestDataToUI(statusSnapshot);
          if (st.is_online !== undefined) { espLwtStatus = st.is_online ? 'online' : 'offline'; updateConnectionUI(); }
        }
      }
    } catch (eDev) { console.warn('Gagal memuat device_status:', eDev); }

    const tblTelemetry = supabaseCfg.tableTelemetry || 'telemetry';
    const tblHourly = supabaseCfg.tableHourly || 'hourly_stats';
    const tblDaily = supabaseCfg.tableDaily || 'daily_stats';
    const tblEvents = supabaseCfg.tableEvents || 'events';
    const tblOutages = supabaseCfg.tableOutages || 'outages';
    const tblRack = supabaseCfg.tableRack || 'rack_state';

    const [telRes, hrRes, dayRes, evRes, outRes, rackRes] = await Promise.all([
      supabaseClient.from(tblTelemetry).select('recorded_at,recorded_at_wib,hari,suhu,target_suhu,kelembaban,target_hum,dimmer,servo,bias,ntp_ok,sensor_ok,status_suhu,status_hum,status_sistem,mode,alat_on,jam_ke,fase_nama').eq('device_id', dev).order('recorded_at', { ascending: false }).limit(120),
      supabaseClient.from(tblHourly).select('*').eq('device_id', dev).order('hour_key', { ascending: false }).limit(550),
      supabaseClient.from(tblDaily).select('*').eq('device_id', dev).order('date_wib', { ascending: false }).limit(60),
      supabaseClient.from(tblEvents).select('*').eq('device_id', dev).order('event_time', { ascending: false }).limit(150),
      supabaseClient.from(tblOutages).select('*').eq('device_id', dev).order('started_at', { ascending: false }).limit(60),
      supabaseClient.from(tblRack).select('*').eq('device_id', dev).limit(1)
    ]);

    if (!telRes.error && Array.isArray(telRes.data) && telRes.data.length > 0) {
      const normalized = telRes.data.map(normalizeTelemetryRow).filter(r => !isNaN(r.suhu) && r.suhu > 0);
      normalized.sort((a, b) => a.ts - b.ts);
      if (normalized.length > 0) {
        const latestDbTs = normalized[normalized.length - 1].ts;
        const newerLocal = samples.filter(s => s.ts > latestDbTs + 15000);
        samples = normalized.concat(newerLocal).slice(-2000);
        saveJSON(STORE_KEYS.SAMPLES, samples);
        const latestFromDb = normalized[normalized.length - 1];
        if (latestData && latestData.mulai_wib && !latestFromDb.mulai_wib) latestFromDb.mulai_wib = latestData.mulai_wib;
        if (!latestData || latestFromDb.ts >= (latestData.ts || 0)) { applyLatestDataToUI(latestFromDb); }
      }
    }

    if (!hrRes.error && Array.isArray(hrRes.data) && hrRes.data.length > 0) {
      const nextHourly = {};
      hrRes.data.forEach(r => { if (r.hour_key) nextHourly[r.hour_key] = mapHourlyRow(r); });
      hourlyLogs = nextHourly;
      saveJSON(STORE_KEYS.HOURLY, hourlyLogs);
    } else if (samples.length > 0 && Object.keys(hourlyLogs).length === 0) {
      recomputeAggregationsFromSamples();
    }

    if (!dayRes.error && Array.isArray(dayRes.data) && dayRes.data.length > 0) {
      const nextDaily = {};
      dayRes.data.forEach(r => { if (r.date_wib) nextDaily[`Hari-${r.hari || 1}_${r.date_wib}`] = mapDailyRow(r); });
      dailyLogs = nextDaily;
      saveJSON(STORE_KEYS.DAILY, dailyLogs);
    }

    if (!evRes.error && Array.isArray(evRes.data)) {
      eventLogs = evRes.data.map(e => {
        const refTs = e.event_time || e.created_at || Date.now();
        return {
          date: e.date_wib || e.date || getWibParts(new Date(refTs)).dateStr,
          jam: e.event_time_wib || e.jam || getWibParts(new Date(refTs)).timeStr,
          msg: e.message || e.msg || '',
          type: e.type || 'info'
        };
      });
      saveJSON(STORE_KEYS.EVENTS, eventLogs);
    }

    if (!outRes.error && Array.isArray(outRes.data)) {
      outageLogs = outRes.data
        .filter(o => o.is_ongoing !== true)
        .map(o => ({
          date: o.date_wib || (o.started_at ? getWibParts(new Date(o.started_at)).dateStr : ''),
          startStr: extractWibHm(o.started_at_wib, o.started_at),
          endStr: extractWibHm(o.ended_at_wib, o.ended_at),
          durMin: Number(o.duration_minutes || 0),
          durText: o.duration_text || `${o.duration_minutes || 0} menit`
        }));
      saveJSON(STORE_KEYS.OUTAGES, outageLogs);
    }

    if (!rackRes.error && Array.isArray(rackRes.data) && rackRes.data.length > 0) {
      const rk = rackRes.data[0];
      const cloudTurnTs = rk.last_turn_at ? new Date(rk.last_turn_at).getTime() : (rk.last_turn_ts ? Number(rk.last_turn_ts) : 0);
      if (!rackState.lastTurnTs || (cloudTurnTs && cloudTurnTs >= rackState.lastTurnTs)) {
        rackState.intervalHours = Number(rk.interval_hours || rackState.intervalHours || 6);
        rackState.lastTurnTs = cloudTurnTs || 0;
        rackState.nextDir = rk.next_direction || rk.next_dir || 'Kiri (Sisi X)';
        if (rk.today_date) rackState.todayDate = rk.today_date;
        if (rk.today_count !== undefined) rackState.todayCount = Number(rk.today_count);
        saveJSON(STORE_KEYS.RACK, rackState);
        const rackSel = document.getElementById('rackIntervalSelect');
        if (rackSel) rackSel.value = String(rackState.intervalHours);
      }
    }

    dbConnected = true;
    supabaseSynced = true;
    updateDbStatusUI('online', `Tersinkron (${Object.keys(hourlyLogs).length} jam)`);
    renderAllCharts();
    renderHistoryTables();
    updateRackUI(latestData ? latestData.hari : 1);
    evaluateSituation();
    if (isManual) { showToast(`Berhasil memuat riwayat dari Supabase (${Object.keys(hourlyLogs).length} jam tersimpan)!`, 'success'); }
  } catch (err) {
    console.error('Error loading Supabase history:', err);
    supabaseSynced = false;
    updateDbStatusUI('offline', 'Sinkron Gagal');
    renderHistoryTables();
    if (isManual) showToast('Gagal menarik data Supabase: ' + err.message, 'error');
  }
  finally { isSyncingDb = false; }
}

// =====================================================================
//  MQTT CONNECTION & HANDLERS
// =====================================================================
function syncConfigInputs() {
  document.getElementById('cfgHost').value = cfg.host;
  document.getElementById('cfgPort').value = cfg.port;
  document.getElementById('cfgPrefix').value = cfg.prefix;
  document.getElementById('cfgUser').value = cfg.user;
  document.getElementById('cfgPass').value = cfg.pass;
  document.getElementById('mHost').value = cfg.host;
  document.getElementById('mUser').value = cfg.user;
  document.getElementById('mPass').value = cfg.pass;
}
function bukaModalBroker() { syncConfigInputs(); const modal = document.getElementById('brokerModal'); if (modal && !modal.open) modal.showModal(); }
function tutupModalBroker() { const modal = document.getElementById('brokerModal'); if (modal && modal.open) modal.close(); }
function simpanDariModal() {
  cfg.host = document.getElementById('mHost').value.trim();
  cfg.user = document.getElementById('mUser').value.trim();
  cfg.pass = document.getElementById('mPass').value;
  saveJSON(STORE_KEYS.CFG, cfg); syncConfigInputs(); tutupModalBroker(); connectMQTT();
}
function simpanKonfigurasiBroker() {
  cfg.host = document.getElementById('cfgHost').value.trim();
  cfg.port = parseInt(document.getElementById('cfgPort').value, 10) || 8084;
  cfg.prefix = document.getElementById('cfgPrefix').value.trim().replace(/\/+$/, '');
  cfg.user = document.getElementById('cfgUser').value.trim();
  cfg.pass = document.getElementById('cfgPass').value;
  saveJSON(STORE_KEYS.CFG, cfg); syncConfigInputs(); connectMQTT();
  showToast('Konfigurasi broker disimpan, sedang menghubungkan...', 'info');
}
function connectMQTT() {
  if (mqttClient) { try { mqttClient.end(true); } catch (e) {} mqttClient = null; }
  if (!cfg.pass) { updateConnectionUI(); bukaModalBroker(); return; }
  const url = `wss://${cfg.host}:${cfg.port}/mqtt`;
  const clientId = 'web_egg_' + Math.random().toString(16).slice(2, 10);
  mqttClient = mqtt.connect(url, { clientId, username: cfg.user, password: cfg.pass, keepalive: 30, reconnectPeriod: 5000, clean: true });
  mqttClient.on('connect', () => {
    wsConnected = true;
    const p = cfg.prefix;
    mqttClient.subscribe([`${p}/status`, `${p}/lwt`, `${p}/event`], { qos: 1 });
    updateConnectionUI(); evaluateSituation(); showToast('Terhubung ke EMQX Broker!', 'success');
  });
  mqttClient.on('close', () => { wsConnected = false; updateConnectionUI(); evaluateSituation(); });
  mqttClient.on('error', (err) => { console.error('MQTT Error:', err); wsConnected = false; updateConnectionUI(); });
  mqttClient.on('message', (topic, message) => {
    const text = message.toString();
    const p = cfg.prefix;
    if (topic === `${p}/lwt`) { handleLwtUpdate(text.trim().toLowerCase()); }
    else if (topic === `${p}/status`) { try { const data = JSON.parse(text); handleStatusPayload(data); } catch (e) { console.error('Bad status JSON:', e); } }
    else if (topic === `${p}/event`) { try { const ev = JSON.parse(text); pushEventLog(ev.jam || getWibParts().timeStr, ev.msg || text, ev.type || 'info', true); } catch (e) { pushEventLog(getWibParts().timeStr, text, 'info', true); } }
  });
}
function kirimPerintah(obj) {
  if (!mqttClient || !wsConnected) { showToast('Belum terhubung ke EMQX Broker. Periksa koneksi!', 'error'); return; }
  const topic = `${cfg.prefix}/perintah`;
  try {
    mqttClient.publish(topic, JSON.stringify(obj), { qos: 1, retain: false }, (err) => { if (err) showToast('Gagal mengirim perintah ke perangkat: ' + err.message, 'error'); });
    showToast('Perintah terkirim ke perangkat: ' + (obj.cmd || 'perintah'), 'success');
  } catch (err) { showToast('Gagal mengirim perintah: ' + err.message, 'error'); }
}
function setTargetSuhu() {
  const v = parseFloat(document.getElementById('c-target').value);
  if (isNaN(v) || v < 35 || v > 40) { showToast('Masukkan target suhu antara 35.0 dan 40.0 °C', 'warn'); return; }
  kirimPerintah({ cmd: 'target', val: v });
  showToast(`Perintah target suhu ${v}°C dikirim!`, 'info');
}
function setTargetHum() {
  const v = parseInt(document.getElementById('c-target-hum').value, 10);
  if (isNaN(v) || v < 40 || v > 80) { showToast('Masukkan target kelembapan antara 40 dan 80 %', 'warn'); return; }
  kirimPerintah({ cmd: 'target_hum', val: v });
  showToast(`Perintah target kelembapan ${v}% dikirim!`, 'info');
}
function setOverrideServo() {
  const v = parseInt(document.getElementById('c-servo').value, 10);
  if (isNaN(v) || v < 0 || v > 180) { showToast('Masukkan sudut servo antara 0 dan 180', 'warn'); return; }
  kirimPerintah({ cmd: 'servo', val: v });
  showToast(`Perintah sudut servo ${v}° dikirim!`, 'info');
}
function konfirmasiReset() {
  if (confirm('Yakin ingin mereset penghitung inkubasi ke Hari ke-1 mulai sekarang?')) { kirimPerintah({ cmd: 'reset' }); }
}

// =====================================================================
//  DOWNTIME / OUTAGE TRACKING & TELEGRAM TRIGGER NOTIFICATIONS
// =====================================================================
function handleLwtUpdate(raw) {
  let state = String(raw || '').trim().toLowerCase();
  if (state.startsWith('{')) { try { const parsed = JSON.parse(state); state = String(parsed.state || parsed.status || parsed.lwt || '').trim().toLowerCase(); } catch (e) {} }
  const now = Date.now();
  if (state === 'offline') {
    if (espLwtStatus !== 'offline') {
      espLwtStatus = 'offline'; activeOutageStart = now;
      const wib = getWibParts(new Date(now));
      pushEventLog(wib.timeStr, `ESP32 OFFLINE / Terputus sejak pukul ${wib.hmStr} WIB`, 'danger', true);
      if (now - notifCooldowns.esp_offline > 120000) {
        notifCooldowns.esp_offline = now;
        kirimTelegramKeSemua(`🚨 <b>PERINGATAN: Inkubator OFFLINE / Listrik Padam!</b>\n\nWaktu: <b>${wib.timeStr} WIB</b>\nPerangkat ESP32 tidak merespons. Periksa sambungan listrik atau koneksi WiFi inkubator segera.`);
      }
    }
  } else if (state === 'online') {
    if (espLwtStatus === 'offline' && activeOutageStart) { recordOutage(activeOutageStart, now); activeOutageStart = null; }
    espLwtStatus = 'online';
  }
  updateConnectionUI(); evaluateSituation();
}
function recordOutage(startMs, endMs) {
  const durMs = endMs - startMs;
  if (durMs < 60000) return;
  const sWib = getWibParts(new Date(startMs)); const eWib = getWibParts(new Date(endMs));
  const durText = formatDurationMs(durMs);
  const entry = { date: sWib.dateStr, startStr: sWib.hmStr, endStr: eWib.hmStr, durMin: Math.round(durMs / 60000), durText };
  outageLogs.unshift(entry); if (outageLogs.length > 60) outageLogs.pop();
  saveJSON(STORE_KEYS.OUTAGES, outageLogs);
  // Catatan outage & event LWT sudah disimpan 24 jam di Supabase oleh EMQX Webhook
  pushEventLog(eWib.timeStr, `Sistem kembali ONLINE setelah mati ${durText} (${sWib.hmStr} – ${eWib.hmStr} WIB)`, 'warn', true);
  const now = Date.now();
  if (now - notifCooldowns.esp_online > 60000) {
    notifCooldowns.esp_online = now;
    kirimTelegramKeSemua(`🟢 <b>PEMBERITAHUAN: Inkubator Kembali ONLINE</b>\n\nWaktu: <b>${eWib.timeStr} WIB</b>\nDurasi Mati: <b>${durText}</b> (${sWib.hmStr} – ${eWib.hmStr} WIB)\nSuhu Terkini: <b>${latestData ? Number(latestData.suhu).toFixed(1) : '--'}°C</b>\nSistem kembali beroperasi normal.`);
  }
}
function handleStatusPayload(d) {
  const now = Date.now();
  if (espLwtStatus === 'offline' && activeOutageStart) { recordOutage(activeOutageStart, now); activeOutageStart = null; }
  espLwtStatus = 'online'; lastPayloadTs = now;
  if (d.device_id) lastKnownDeviceId = d.device_id;
  latestData = d;
  applyLatestDataToUI(d);
  periksaKondisiKritisTelegram(d, now);
  recordTelemetryPoint(d, now);
  updateConnectionUI(); evaluateSituation(); updateRackUI(d.hari || 1); renderAllCharts();
}
function periksaKondisiKritisTelegram(d, now) {
  if ((d.suhu >= 39.5 || d.status_suhu === 'Terlalu panas') && (now - notifCooldowns.overheat > 600000)) {
    notifCooldowns.overheat = now;
    kirimTelegramKeSemua(`🔥 <b>PERINGATAN BAHAYA: Suhu Terlalu Panas (${Number(d.suhu).toFixed(1)}°C)!</b>\n\nTarget: ${d.tgtSuhu ?? d.target_suhu ?? 37.8}°C\nKelembaban: ${Math.round(Number(d.hum ?? d.kelembaban ?? 0))}%\nPemanas otomatis diputus. Buka sedikit lubang ventilasi box untuk membuang panas!`);
  }
  if (d.sensor_ok === false && (now - notifCooldowns.sensor_error > 600000)) {
    notifCooldowns.sensor_error = now;
    kirimTelegramKeSemua(`⚠️ <b>PERINGATAN: Sensor DHT22 Gagal Terbaca!</b>\n\nPemanas otomatis dimatikan demi keselamatan telur. Periksa kabel data sensor pada GPIO 15 ESP32 segera.`);
  }
}
function getStatusPillClass(txt) {
  if (!txt) return 'info';
  if (txt === 'Normal') return 'ok';
  if (txt.includes('panas') || txt.includes('tinggi')) return 'bad';
  return 'warn';
}
function recordTelemetryPoint(d, nowMs) {
  if (d.suhu === null || d.suhu === undefined) return;
  const wib = getWibParts(new Date(nowMs));
  const lastSample = samples[samples.length - 1];
  if (!lastSample || (nowMs - lastSample.ts) >= 30000) {
    samples.push({ ts: nowMs, wib: wib.hmStr, date: wib.dateStr, hari: d.hari || 1, suhu: Number(d.suhu), tgtSuhu: Number(d.target_suhu || 37.8), hum: Number(d.kelembaban || 0), tgtHum: Number(d.target_hum || 55), dimmer: Number(d.dimmer || 0), servo: Number(d.servo || 0) });
    if (samples.length > 2000) samples.shift();
    saveJSON(STORE_KEYS.SAMPLES, samples);
  }
  const hk = wib.hourStr;
  if (!hourlyLogs[hk]) {
    hourlyLogs[hk] = { hourKey: hk, date: wib.dateStr, hari: d.hari || 1, count: 0, sumT: 0, minT: d.suhu, maxT: d.suhu, sumH: 0, minH: d.kelembaban, maxH: d.kelembaban, sumDim: 0, tgtT: d.target_suhu, tgtH: d.target_hum };
  }
  const hObj = hourlyLogs[hk];
  hObj.count++; hObj.sumT += d.suhu; hObj.minT = Math.min(hObj.minT, d.suhu); hObj.maxT = Math.max(hObj.maxT, d.suhu);
  if (d.kelembaban !== null) { hObj.sumH += d.kelembaban; hObj.minH = Math.min(hObj.minH, d.kelembaban); hObj.maxH = Math.max(hObj.maxH, d.kelembaban); }
  hObj.sumDim += (d.dimmer || 0);
  const hKeys = Object.keys(hourlyLogs);
  if (hKeys.length > 550) delete hourlyLogs[hKeys[0]];
  saveJSON(STORE_KEYS.HOURLY, hourlyLogs);
  const dk = `Hari-${d.hari || 1}_${wib.dateStr}`;
  if (!dailyLogs[dk]) {
    dailyLogs[dk] = { hari: d.hari || 1, date: wib.dateStr, count: 0, sumT: 0, minT: d.suhu, maxT: d.suhu, sumH: 0, minH: d.kelembaban, maxH: d.kelembaban, sumDim: 0 };
  }
  const dObj = dailyLogs[dk];
  dObj.count++; dObj.sumT += d.suhu; dObj.minT = Math.min(dObj.minT, d.suhu); dObj.maxT = Math.max(dObj.maxT, d.suhu);
  if (d.kelembaban !== null) { dObj.sumH += d.kelembaban; dObj.minH = Math.min(dObj.minH, d.kelembaban); dObj.maxH = Math.max(dObj.maxH, d.kelembaban); }
  dObj.sumDim += (d.dimmer || 0);
  saveJSON(STORE_KEYS.DAILY, dailyLogs);
  renderHistoryTables();
}

// =====================================================================
//  SMART SITUATION SUMMARY EVALUATOR
// =====================================================================
function updateConnectionUI() {
  const dot = document.getElementById('espDot');
  const txt = document.getElementById('espStatusText');
  if (!wsConnected) { dot.className = 'dot offline'; txt.textContent = cfg.pass ? 'Broker Terputus' : 'Belum Login Broker'; }
  else if (espLwtStatus === 'online') { dot.className = 'dot online'; txt.textContent = 'ESP32 Online'; }
  else if (espLwtStatus === 'offline') { dot.className = 'dot offline'; txt.textContent = 'ESP32 Offline'; }
  else { dot.className = 'dot warn'; txt.textContent = 'Menunggu ESP32...'; }
  document.getElementById('s-ws-status').innerHTML = wsConnected ? '<span class="pill ok">Terhubung (WSS)</span>' : '<span class="pill bad">Terputus</span>';
  document.getElementById('s-esp-status').innerHTML = espLwtStatus === 'online' ? '<span class="pill ok">Online</span>' : '<span class="pill bad">Offline</span>';
}
function evaluateSituation() {
  const card = document.getElementById('situationCard');
  const badge = document.getElementById('situationBadge');
  const head = document.getElementById('situationHeadline');
  const desc = document.getElementById('situationDesc');
  const outageBox = document.getElementById('outageSummaryBox');
  if (espLwtStatus === 'offline' && activeOutageStart) {
    const sWib = getWibParts(new Date(activeOutageStart));
    const dur = formatDurationMs(Date.now() - activeOutageStart);
    outageBox.innerHTML = `<span style="color:var(--danger);font-weight:700">Sedang Mati / Offline:</span> Terputus sejak pukul <strong>${sWib.hmStr} WIB</strong> (durasi ${dur}). Tutup ventilasi boks dengan kain untuk menahan panas.`;
  } else if (outageLogs.length > 0) {
    const lastO = outageLogs[0];
    outageBox.innerHTML = `<strong>Riwayat Mati Listrik Terakhir:</strong> Sempat offline selama <strong>${lastO.durText}</strong> (${lastO.date}, pukul <strong>${lastO.startStr} – ${lastO.endStr} WIB</strong>).`;
  } else {
    outageBox.innerHTML = `<strong>Catatan Listrik &amp; Koneksi:</strong> Tidak ada gangguan mati listrik tercatat.`;
  }
  if (!wsConnected) {
    card.className = 'card section warn'; badge.className = 'pill warn'; badge.textContent = 'KONEKSI WEB';
    head.textContent = 'Website Belum Terhubung ke Server MQTT';
    desc.textContent = cfg.pass ? 'Mencoba menyambungkan ulang ke EMQX Cloud. Pastikan koneksi internet HP/laptop aktif.' : 'Klik tombol kunci di pojok kanan atas untuk memasukkan password web_dashboard EMQX Cloud.';
    return;
  }
  if (espLwtStatus === 'offline') {
    card.className = 'card section danger'; badge.className = 'pill bad'; badge.textContent = 'ESP32 OFFLINE';
    head.textContent = 'Perangkat ESP32 Tidak Aktif / Mati Listrik';
    desc.textContent = 'Broker tidak menerima sinyal dari inkubator. Kemungkinan listrik padam atau WiFi terputus. Saat menyala kembali, waktu otomatis disinkronkan.';
    return;
  }
  if (!latestData) {
    card.className = 'card section warn'; badge.className = 'pill info'; badge.textContent = 'MENUNGGU';
    head.textContent = 'Terhubung ke Broker — Menunggu Data ESP32';
    desc.textContent = 'Server EMQX Cloud sudah siap. Nyalakan ESP32 di inkubator agar data sensor muncul secara real-time.';
    return;
  }
  const d = latestData;
  if (!d.sensor_ok) {
    card.className = 'card section danger'; badge.className = 'pill bad'; badge.textContent = 'SENSOR ERROR';
    head.textContent = 'PERINGATAN: Sensor DHT22 Gagal Terbaca!';
    desc.textContent = 'Pemanas otomatis dimatikan (servo 0°) demi mencegah telur matang. Periksa kabel data DHT22 pada pin GPIO 15.';
    return;
  }
  if (d.suhu >= 40.5 || d.status_suhu === 'Terlalu panas') {
    card.className = 'card section danger'; badge.className = 'pill bad'; badge.textContent = 'OVERHEAT';
    head.textContent = `BAHAYA: Suhu Terlalu Tinggi (${Number(d.suhu).toFixed(1)}°C)!`;
    desc.textContent = 'Sistem memutus daya pemanas ke 0%. Buka sedikit celah tutup boks sterofoam selama 1–2 menit dan cek sambungan servo dimmer.';
    return;
  }
  if (!d.alat_on) {
    card.className = 'card section warn'; badge.className = 'pill warn'; badge.textContent = 'MODE OFF';
    head.textContent = 'Pemanas Dimatikan Manual (OFF)';
    desc.textContent = 'Sensor tetap memantau suhu dan kelembapan, namun lampu pemanas dipadamkan. Buka tab Kontrol untuk menyalakan kembali.';
    return;
  }
  const warnings = [];
  if (d.status_suhu === 'Terlalu dingin') { warnings.push(`suhu masih rendah (${Number(d.suhu).toFixed(1)}°C vs target ${d.target_suhu}°C)`); }
  if (d.status_hum === 'Terlalu rendah') { warnings.push(`kelembapan rendah (${Math.round(d.kelembaban)}% vs target ${d.target_hum}% — tambah air hangat/spons basah)`); }
  else if (d.status_hum === 'Terlalu tinggi') { warnings.push(`kelembapan terlalu tinggi (${Math.round(d.kelembaban)}% vs target ${d.target_hum}% — buka sedikit lubang ventilasi)`); }
  if (warnings.length > 0) {
    card.className = 'card section warn'; badge.className = 'pill warn'; badge.textContent = 'PERHATIAN';
    head.textContent = 'Sistem Berjalan dengan Catatan Penyesuaian';
    desc.textContent = 'Perhatikan kondisi berikut: ' + warnings.join('; ') + '.';
  } else {
    card.className = 'card section'; badge.className = 'pill ok'; badge.textContent = 'NORMAL';
    head.textContent = 'Sistem Berjalan Normal & Stabil';
    desc.textContent = `Suhu terjaga di ${Number(d.suhu).toFixed(1)}°C (target ${d.target_suhu}°C) dan kelembapan ${Math.round(d.kelembaban)}% (target ${d.target_hum}%). Pemanas beroperasi otomatis pada intensitas ${d.dimmer}%.`;
  }
}

// =====================================================================
//  EGG RACK TURNING REMINDER
// =====================================================================
function syncRackStateToSupabase(isTurn = false, arahDitarik = '', countToday = 0, wib = null) {
  if (!supabaseClient || !supabaseCfg.url) return;
  const dev = lastKnownDeviceId || supabaseCfg.deviceId || DEFAULT_DEVICE_ID;
  const nowIso = new Date().toISOString();
  supabaseClient.from(supabaseCfg.tableRack || 'rack_state').upsert([{
    device_id: dev,
    interval_hours: rackState.intervalHours || 6,
    last_turn_at: rackState.lastTurnTs ? new Date(rackState.lastTurnTs).toISOString() : null,
    next_direction: rackState.nextDir || 'Kiri (Sisi X)',
    today_date: rackState.todayDate || getWibParts().dateStr,
    today_count: rackState.todayCount || 0,
    updated_at: nowIso
  }], { onConflict: 'device_id' }).then(({ error }) => {
    if (error) console.warn('Supabase rack upsert error:', error);
  }).catch(e => console.warn('Supabase rack upsert exception:', e));

  if (isTurn && wib) {
    supabaseClient.from(supabaseCfg.tableRackTurns || 'rack_turns').insert([{
      device_id: dev,
      turned_at: nowIso,
      turned_at_wib: wib.timeStr,
      date_wib: wib.dateStr,
      direction: arahDitarik,
      turn_number_today: countToday
    }]).then(({ error }) => {
      if (error) console.warn('Supabase rack_turns insert error:', error);
    }).catch(() => {});
  }
}

function catatGeserRak() {
  const now = Date.now(); const wib = getWibParts(new Date(now));
  if (rackState.todayDate !== wib.dateStr) { rackState.todayDate = wib.dateStr; rackState.todayCount = 0; }
  const arahDitarik = rackState.nextDir || 'Kiri (Sisi X)';
  rackState.todayCount++; rackState.lastTurnTs = now;
  rackState.nextDir = arahDitarik.includes('Kiri') ? 'Kanan (Sisi O)' : 'Kiri (Sisi X)';
  saveJSON(STORE_KEYS.RACK, rackState);
  pushEventLog(wib.timeStr, `Rak geser ditarik: ${arahDitarik} (ke-${rackState.todayCount} hari ini)`, 'info');
  syncRackStateToSupabase(true, arahDitarik, rackState.todayCount, wib);
  updateRackUI(latestData ? latestData.hari : 1);
  showToast(`Rak berhasil dicatat telah ditarik ke ${arahDitarik}!`, 'success');
}
function updateRackUI(hariInkubasi = 1) {
  const card = document.getElementById('rackCard');
  const activeBody = document.getElementById('rackActiveBody');
  const lockBody = document.getElementById('rackLockdownBody');
  if (!card || !activeBody || !lockBody) return;
  if (hariInkubasi >= 19) {
    card.classList.add('rack-card', 'lockdown');
    activeBody.style.display = 'none';
    lockBody.style.display = 'block';
    return;
  }
  card.classList.remove('lockdown');
  activeBody.style.display = 'block';
  lockBody.style.display = 'none';
  const now = Date.now(); const wibNow = getWibParts(new Date(now));
  if (rackState.todayDate !== wibNow.dateStr) { rackState.todayDate = wibNow.dateStr; rackState.todayCount = 0; saveJSON(STORE_KEYS.RACK, rackState); }
  document.getElementById('rackNextDir').textContent = `Berikutnya: Tali ${rackState.nextDir}`;
  document.getElementById('rackCountToday').textContent = `Hari ini: ${rackState.todayCount}x geser`;
  const cdEl = document.getElementById('rackCountdown'); const lastEl = document.getElementById('rackLastInfo');
  if (!rackState.lastTurnTs) { cdEl.textContent = 'Siap Digeser Sekarang'; cdEl.style.color = 'var(--warn)'; lastEl.textContent = 'Terakhir digeser: Belum ada catatan'; return; }
  const lastWib = getWibParts(new Date(rackState.lastTurnTs)); lastEl.textContent = `Terakhir digeser: Pukul ${lastWib.hmStr} WIB`;
  const intervalMs = (rackState.intervalHours || 6) * 3600 * 1000;
  const dueTs = rackState.lastTurnTs + intervalMs; const diff = dueTs - now;
  if (diff <= 0) { cdEl.textContent = 'WAKTUNYA GESER RAK!'; cdEl.style.color = 'var(--danger)'; if (now - notifCooldowns.rack_due > 1200000) { notifCooldowns.rack_due = now; kirimTelegramKeSemua(`🔄 <b>PENGINGAT: Waktunya Geser Rak Telur!</b>\n\nArah berikutnya: <b>Tali ${rackState.nextDir}</b>\nHari ke: <b>${latestData ? latestData.hari : 1} / 21</b>\nSudah dilakukan: <b>${rackState.todayCount}x hari ini</b>\nSegera tarik tali rak pemutar telur.`); } }
  else { const h = Math.floor(diff / 3600000); const m = Math.floor((diff % 3600000) / 60000); const s = Math.floor((diff % 60000) / 1000); cdEl.textContent = `${String(h).padStart(2,'0')}j ${String(m).padStart(2,'0')}m ${String(s).padStart(2,'0')}d`; }
}

// =====================================================================
//  EVENT LOGS & TABLES
// =====================================================================
function pushEventLog(jam, msg, type = 'info', skipSupabase = false) {
  const evObj = { date: getWibParts().dateStr, jam, msg, type };
  eventLogs.unshift(evObj); if (eventLogs.length > 150) eventLogs.pop();
  saveJSON(STORE_KEYS.EVENTS, eventLogs);
  if (!skipSupabase && supabaseClient && supabaseCfg.url) {
    const evPayload = { device_id: lastKnownDeviceId || supabaseCfg.deviceId || DEFAULT_DEVICE_ID, event_time: new Date().toISOString(), event_time_wib: jam, date_wib: evObj.date, type: type || 'info', message: msg };
    supabaseClient.from(supabaseCfg.tableEvents || 'events').insert([evPayload]).then(({ error }) => { if (error) console.warn('Supabase event insert error:', error); }).catch(e => console.warn('Supabase event insert exception:', e));
  }
  renderHistoryTables();
}
function hapusLogLokal() {
  if (confirm('Hapus daftar riwayat event dan catatan offline di browser ini?')) {
    eventLogs = []; outageLogs = [];
    saveJSON(STORE_KEYS.EVENTS, eventLogs);
    saveJSON(STORE_KEYS.OUTAGES, outageLogs);
    renderHistoryTables();
    evaluateSituation();
    showToast('Log event & offline lokal dibersihkan.', 'info');
  }
}
function renderHistoryTables() {
  const badge = document.getElementById('storageStatsBadge');
  if (badge) badge.textContent = `${supabaseSynced ? '☁️ Supabase' : '💾 Lokal'} · ${samples.length} titik · ${Object.keys(hourlyLogs).length} jam`;
  const evEl = document.getElementById('eventList');
  if (!eventLogs.length) { evEl.innerHTML = '<p class="muted">Belum ada catatan kejadian.</p>'; }
  else { evEl.innerHTML = eventLogs.slice(0, 40).map(e => { const cls = e.type === 'danger' ? 'bad' : (e.type === 'warn' ? 'warn' : 'info'); return `<div class="event-row"><span class="event-time">${escapeHtml(e.jam || '')}</span><span><span class="pill ${cls}">${escapeHtml((e.type || 'info').toUpperCase())}</span> ${escapeHtml(e.msg || '')}</span></div>`; }).join(''); }
  const hBody = document.getElementById('hourlyTableBody');
  const keys = Object.keys(hourlyLogs).sort().reverse();
  if (!keys.length) { hBody.innerHTML = '<tr><td colspan="5" class="muted">Belum ada rekap per jam.</td></tr>'; }
  else { hBody.innerHTML = keys.slice(0, 24).map(k => { const r = hourlyLogs[k]; const avgT = (r.sumT / r.count).toFixed(1); const avgH = Math.round(r.sumH / r.count); const avgD = Math.round(r.sumDim / r.count); return `<tr><td>${r.hourKey.slice(5)}</td><td>H-${r.hari}</td><td><strong>${avgT}°</strong> <span class="muted">(${r.minT.toFixed(1)}–${r.maxT.toFixed(1)})</span></td><td>${avgH}%</td><td>${avgD}%</td></tr>`; }).join(''); }
}

// =====================================================================
//  CSV EXPORT (PER JAM / PER HARI / DETAIL / EVENTS - DARI SUPABASE)
// =====================================================================
async function fetchAllSupabaseRows(table, selectCols, dev, orderCol, ascending = true, maxRows = 70000) {
  const pageSize = 1000;
  let all = [];
  for (let from = 0; from < maxRows; from += pageSize) {
    const res = await supabaseClient
      .from(table)
      .select(selectCols)
      .eq('device_id', dev)
      .order(orderCol, { ascending })
      .range(from, from + pageSize - 1);
    if (res.error || !Array.isArray(res.data) || res.data.length === 0) break;
    all = all.concat(res.data);
    if (res.data.length < pageSize) break;
  }
  return all;
}

async function downloadCSV(mode) {
  let csv = '\uFEFF';
  const filename = `inkubator_${mode}_${getWibParts().dateStr}.csv`;
  const dev = lastKnownDeviceId || supabaseCfg.deviceId || DEFAULT_DEVICE_ID;
  if (supabaseClient) showToast('Menyiapkan file CSV lengkap dari Supabase...', 'info');

  if (mode === 'hourly') {
    let rows = Object.values(hourlyLogs);
    if (supabaseClient) {
      try {
        const data = await fetchAllSupabaseRows(supabaseCfg.tableHourly || 'hourly_stats', '*', dev, 'hour_key', true, 5000);
        if (data.length > 0) rows = data.map(mapHourlyRow);
      } catch (e) {}
    }
    rows.sort((a, b) => a.hourKey.localeCompare(b.hourKey));
    csv += 'Waktu_Jam_WIB,Tanggal,Hari_Ke,Suhu_Rata_C,Suhu_Min_C,Suhu_Maks_C,Target_Suhu_C,Kelembapan_Rata_Persen,Target_Hum_Persen,Dimmer_Rata_Persen,Jumlah_Sampel\n';
    rows.forEach(r => {
      csv += `${r.hourKey},${r.date},${r.hari},${(r.sumT / r.count).toFixed(2)},${r.minT.toFixed(1)},${r.maxT.toFixed(1)},${r.tgtT},${(r.sumH / r.count).toFixed(1)},${r.tgtH},${Math.round(r.sumDim / r.count)},${r.count}\n`;
    });
  } else if (mode === 'daily') {
    let rows = Object.values(dailyLogs);
    if (supabaseClient) {
      try {
        const data = await fetchAllSupabaseRows(supabaseCfg.tableDaily || 'daily_stats', '*', dev, 'date_wib', true, 1000);
        if (data.length > 0) rows = data.map(mapDailyRow);
      } catch (e) {}
    }
    rows.sort((a, b) => String(a.date).localeCompare(String(b.date)));
    csv += 'Hari_Ke,Tanggal,Suhu_Rata_C,Suhu_Min_C,Suhu_Maks_C,Kelembapan_Rata_Persen,Kelembapan_Min,Kelembapan_Maks,Dimmer_Rata_Persen,Total_Mati_Listrik_Menit\n';
    rows.forEach(r => {
      const localDown = outageLogs.filter(o => o.date === r.date).reduce((a, b) => a + (b.durMin || 0), 0);
      const downMin = Math.max(Number(r.totalOutageMin || 0), localDown);
      csv += `${r.hari},${r.date},${(r.sumT / r.count).toFixed(2)},${r.minT.toFixed(1)},${r.maxT.toFixed(1)},${(r.sumH / r.count).toFixed(1)},${Math.round(r.minH)},${Math.round(r.maxH)},${Math.round(r.sumDim / r.count)},${downMin}\n`;
    });
  } else if (mode === 'raw') {
    let rows = samples;
    if (supabaseClient) {
      try {
        const data = await fetchAllSupabaseRows(
          supabaseCfg.tableTelemetry || 'telemetry',
          'recorded_at,recorded_at_wib,hari,suhu,target_suhu,kelembaban,target_hum,dimmer,servo',
          dev,
          'recorded_at',
          true,
          70000
        );
        if (data.length > 0) rows = data.map(normalizeTelemetryRow);
      } catch (e) {}
    }
    csv += 'Tanggal,Jam_WIB,Hari_Ke,Suhu_C,Target_Suhu_C,Kelembapan_Persen,Target_Hum_Persen,Dimmer_Persen,Sudut_Servo\n';
    rows.forEach(s => {
      csv += `${s.date},${s.jam_wib || s.wib},${s.hari},${s.suhu.toFixed(1)},${s.tgtSuhu.toFixed(1)},${s.hum.toFixed(1)},${s.tgtHum},${s.dimmer},${s.servo}\n`;
    });
  } else if (mode === 'events') {
    let rows = eventLogs;
    if (supabaseClient) {
      try {
        const data = await fetchAllSupabaseRows(supabaseCfg.tableEvents || 'events', '*', dev, 'event_time', false, 5000);
        if (data.length > 0) {
          rows = data.map(e => {
            const refTs = e.event_time || e.created_at || Date.now();
            return {
              date: e.date_wib || getWibParts(new Date(refTs)).dateStr,
              jam: e.event_time_wib || getWibParts(new Date(refTs)).timeStr,
              msg: e.message || '',
              type: e.type || 'info'
            };
          });
        }
      } catch (e) {}
    }
    csv += 'Tanggal,Jam_WIB,Tipe,Keterangan\n';
    rows.forEach(e => {
      csv += `${e.date},${e.jam},${e.type},"${String(e.msg).replace(/"/g, '""')}"\n`;
    });
  }

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob); link.download = filename; link.click();
}

// =====================================================================
//  HTML5 CANVAS CHARTS
// =====================================================================
function drawChartWithTarget({ canvasId, tipId, values, targets, labels, color, targetColor, unit, fixedDec, activeIndex = null }) {
  const canvas = document.getElementById(canvasId); if (!canvas) return;
  const ctx = canvas.getContext('2d'); const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 320; const h = canvas.clientHeight || 200;
  if (w <= 0 || h <= 0) return;
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) { canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr); }
  ctx.save(); ctx.scale(dpr, dpr); ctx.clearRect(0, 0, w, h);
  const isDark = rootEl.getAttribute('data-theme') === 'dark';
  const validVals = values.filter(v => v !== null && v !== undefined && !isNaN(v));
  const validTgts = (targets || []).filter(v => v !== null && v !== undefined && !isNaN(v));
  if (validVals.length < 2) {
    ctx.fillStyle = isDark ? '#94a3b8' : '#64748b'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Menunggu minimal 2 titik data...', w / 2, h / 2); ctx.restore(); return;
  }
  const allNums = validVals.concat(validTgts); let min = Math.min(...allNums); let max = Math.max(...allNums);
  const padRange = unit === '°' ? 0.35 : 4; min -= padRange; max += padRange; if (min === max) { min -= 1; max += 1; }
  const padL = 42, padR = 14, padT = 14, padB = 24; const pw = w - padL - padR; const ph = h - padT - padB;
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.05)';
  ctx.fillStyle = isDark ? '#8fa0be' : '#64748b'; ctx.font = '10px -apple-system, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.lineWidth = 1;
  for (let i = 0; i <= 3; i++) {
    const yVal = min + (max - min) * (i / 3); const y = padT + ph - ph * (i / 3);
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
    ctx.fillText(yVal.toFixed(fixedDec) + unit, padL - 8, y);
  }
  const stepX = pw / (values.length - 1); const coords = [];
  for (let i = 0; i < values.length; i++) {
    const x = padL + i * stepX; const y = padT + ph - ((values[i] - min) / (max - min)) * ph;
    const ty = (targets && targets[i] !== undefined) ? padT + ph - ((targets[i] - min) / (max - min)) * ph : null;
    coords.push({ x, y, ty, val: values[i], tgt: targets ? targets[i] : null, lbl: labels[i] });
  }
  const grad = ctx.createLinearGradient(0, padT, 0, padT + ph);
  grad.addColorStop(0, hexToRgba(color, isDark ? 0.32 : 0.22)); grad.addColorStop(1, hexToRgba(color, 0.00));
  ctx.beginPath(); ctx.moveTo(coords[0].x, coords[0].y);
  for (let i = 1; i < coords.length; i++) ctx.lineTo(coords[i].x, coords[i].y);
  ctx.lineTo(coords[coords.length - 1].x, padT + ph); ctx.lineTo(coords[0].x, padT + ph); ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();
  if (validTgts.length > 0 && coords[0].ty !== null) {
    ctx.save(); ctx.beginPath(); ctx.setLineDash([5, 4]); ctx.moveTo(coords[0].x, coords[0].ty);
    for (let i = 1; i < coords.length; i++) { if (coords[i].ty !== null) ctx.lineTo(coords[i].x, coords[i].ty); }
    ctx.strokeStyle = targetColor; ctx.lineWidth = 1.75; ctx.stroke(); ctx.restore();
    const lastTgt = coords[coords.length - 1];
    ctx.fillStyle = targetColor; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(`Target ${Number(lastTgt.tgt).toFixed(fixedDec)}${unit}`, w - padR, Math.max(padT + 8, lastTgt.ty - 6));
  }
  ctx.save(); ctx.shadowColor = hexToRgba(color, isDark ? 0.18 : 0.12); ctx.shadowBlur = 5;
  ctx.beginPath(); ctx.moveTo(coords[0].x, coords[0].y);
  for (let i = 1; i < coords.length; i++) ctx.lineTo(coords[i].x, coords[i].y);
  ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
  const last = coords[coords.length - 1];
  if (activeIndex === null) {
    ctx.beginPath(); ctx.arc(last.x, last.y, 4, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
    ctx.strokeStyle = isDark ? '#101822' : '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.fillStyle = isDark ? '#8fa0be' : '#64748b'; ctx.font = '10px sans-serif'; ctx.textAlign = 'left'; ctx.fillText(coords[0].lbl || '', padL, h - 7);
  ctx.textAlign = 'right'; ctx.fillText(last.lbl || '', w - padR, h - 7);
  if (activeIndex !== null && coords[activeIndex]) {
    const active = coords[activeIndex];
    ctx.save();
    ctx.beginPath(); ctx.setLineDash([4, 4]); ctx.strokeStyle = isDark ? 'rgba(203,213,225,.62)' : 'rgba(51,65,85,.52)'; ctx.lineWidth = 1;
    ctx.moveTo(active.x, padT); ctx.lineTo(active.x, padT + ph); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(active.x, active.y, 5.5, 0, Math.PI * 2); ctx.fillStyle = isDark ? '#101822' : '#ffffff'; ctx.fill();
    ctx.beginPath(); ctx.arc(active.x, active.y, 3.4, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  chartMeta[canvasId] = { coords, tipId, unit, fixedDec, drawArgs: { canvasId, tipId, values, targets, labels, color, targetColor, unit, fixedDec } };
}
function hexToRgba(hex, alpha) {
  let c = hex.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const num = parseInt(c, 16);
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
}
function bindChartHover(canvasId) {
  const canvas = document.getElementById(canvasId); if (!canvas) return;
  const handler = (clientX) => {
    const meta = chartMeta[canvasId]; if (!meta || !meta.coords.length) return;
    const rect = canvas.getBoundingClientRect(); const rx = clientX - rect.left;
    let nearestIndex = 0; let minD = Math.abs(rx - meta.coords[0].x);
    meta.coords.forEach((c, index) => { const d = Math.abs(rx - c.x); if (d < minD) { minD = d; nearestIndex = index; } });
    const nearest = meta.coords[nearestIndex];
    drawChartWithTarget({ ...meta.drawArgs, activeIndex: nearestIndex });
    const tip = document.getElementById(meta.tipId);
    if (!tip) return;
    const tgtStr = nearest.tgt !== null && nearest.tgt !== undefined ? ` · Target ${Number(nearest.tgt).toFixed(meta.fixedDec)}${meta.unit}` : '';
    tip.textContent = `${nearest.lbl}  ${Number(nearest.val).toFixed(meta.fixedDec)}${meta.unit}${tgtStr}`;
    tip.style.left = `${Math.max(6, Math.min(nearest.x, rect.width - 6))}px`;
    tip.style.top = `${Math.max(6, nearest.y - 14)}px`;
    tip.style.opacity = '1';
  };
  canvas.addEventListener('mousemove', e => handler(e.clientX));
  canvas.addEventListener('touchmove', e => { if (e.touches[0]) handler(e.touches[0].clientX); }, { passive: true });
  canvas.addEventListener('mouseleave', () => { const meta = chartMeta[canvasId]; if (!meta) return; drawChartWithTarget(meta.drawArgs); const tip = document.getElementById(meta.tipId); if (tip) tip.style.opacity = '0'; });
}
function renderAllCharts() {
  const recent = samples.slice(-60); const labels = recent.map(s => s.wib);
  const series = [
    { ids: [['chartSuhu', 'tipSuhu'], ['chartSuhuDashboard', 'tipSuhuDashboard']], values: recent.map(s => s.suhu), targets: recent.map(s => s.tgtSuhu), color: '#1951fc', targetColor: '#03195b', unit: '°', fixedDec: 1 },
    { ids: [['chartHum', 'tipHum'], ['chartHumDashboard', 'tipHumDashboard']], values: recent.map(s => s.hum), targets: recent.map(s => s.tgtHum), color: '#3781fc', targetColor: '#0b2cb1', unit: '%', fixedDec: 0 },
    { ids: [['chartDimmer', 'tipDimmer'], ['chartDimmerDashboard', 'tipDimmerDashboard']], values: recent.map(s => s.dimmer), targets: [], color: '#0b2cb1', targetColor: '#0b2cb1', unit: '%', fixedDec: 0 }
  ];
  series.forEach(seriesItem => seriesItem.ids.forEach(([canvasId, tipId]) => drawChartWithTarget({ canvasId, tipId, values: seriesItem.values, targets: seriesItem.targets, labels, color: seriesItem.color, targetColor: seriesItem.targetColor, unit: seriesItem.unit, fixedDec: seriesItem.fixedDec })));
}

// =====================================================================
//  DEMO DATA HELPER
// =====================================================================
function isiDataDemo() {
  const now = Date.now(); samples = [];
  for (let i = 30; i >= 0; i--) {
    const t = now - i * 60000; const wib = getWibParts(new Date(t));
    const suhu = 37.5 + Math.sin(i / 4) * 0.35; const hum = 56 + Math.cos(i / 5) * 3; const dimmer = Math.round(45 - Math.sin(i / 4) * 12);
    samples.push({ ts: t, wib: wib.hmStr, date: wib.dateStr, hari: 1, suhu: Number(suhu.toFixed(1)), tgtSuhu: 37.8, hum: Math.round(hum), tgtHum: 55, dimmer, servo: Math.round(dimmer * 1.8) });
  }
  saveJSON(STORE_KEYS.SAMPLES, samples); renderAllCharts(); renderHistoryTables();
  showToast('Data simulasi 30 menit berhasil dimuat!', 'success');
}
function hapusDataDemo() {
  if (confirm('Hapus seluruh riwayat sampel, per jam, per hari, dan outage di browser ini?')) {
    samples = []; hourlyLogs = {}; dailyLogs = {}; eventLogs = []; outageLogs = [];
    saveJSON(STORE_KEYS.SAMPLES, samples); saveJSON(STORE_KEYS.HOURLY, hourlyLogs); saveJSON(STORE_KEYS.DAILY, dailyLogs); saveJSON(STORE_KEYS.EVENTS, eventLogs); saveJSON(STORE_KEYS.OUTAGES, outageLogs);
    renderAllCharts(); renderHistoryTables(); evaluateSituation(); showToast('Semua data lokal telah direset.', 'info');
  }
}

// =====================================================================
//  INIT & DOM READY HANDLER
// =====================================================================
function initApp() {
  initLiquidGlass();
  applyTheme(loadJSON(STORE_KEYS.THEME, 'light'));
  const themeBtn = document.getElementById('themeBtn');
  if (themeBtn) { themeBtn.onclick = () => { applyTheme(rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); }; }
  const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');
  applySidebarState(loadJSON(STORE_KEYS.SIDEBAR, false));
  if (sidebarToggleBtn) sidebarToggleBtn.onclick = () => {
    const frame = document.querySelector('.shell-frame');
    applySidebarState(!frame?.classList.contains('sidebar-collapsed'));
  };
  document.querySelectorAll('.nav-item, .d-nav-btn').forEach(btn => { btn.onclick = () => switchPage(btn.dataset.page); });
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenuClose = document.getElementById('mobileMenuClose');
  if (mobileDrawer && mobileMenuBtn) mobileMenuBtn.onclick = () => { mobileDrawer.showModal(); requestAnimationFrame(() => liquidGlassInstances.drawer?.refresh()); };
  if (mobileDrawer && mobileMenuClose) mobileMenuClose.onclick = () => mobileDrawer.close();
  const brokerBtn = document.getElementById('brokerModalBtn');
  if (brokerBtn) brokerBtn.onclick = bukaModalBroker;
  const brokerModal = document.getElementById('brokerModal');
  if (brokerModal) { brokerModal.addEventListener('click', (e) => { if (e.target === brokerModal) tutupModalBroker(); }); }
  const dbBtn = document.getElementById('dbModalBtn');
  if (dbBtn) dbBtn.onclick = bukaModalDB;
  const dbModal = document.getElementById('dbModal');
  if (dbModal) { dbModal.addEventListener('click', (e) => { if (e.target === dbModal) tutupModalDB(); }); }
  const rackSel = document.getElementById('rackIntervalSelect');
  if (rackSel) {
    rackSel.value = String(rackState.intervalHours || 6);
    rackSel.onchange = () => {
      rackState.intervalHours = parseInt(rackSel.value, 10) || 6;
      saveJSON(STORE_KEYS.RACK, rackState);
      syncRackStateToSupabase(false);
      updateRackUI(latestData ? latestData.hari : 1);
    };
  }
  window.addEventListener('resize', renderAllCharts);
  ['chartSuhu', 'chartHum', 'chartDimmer', 'chartSuhuDashboard', 'chartHumDashboard', 'chartDimmerDashboard'].forEach(bindChartHover);
  setInterval(() => { updateRackUI(latestData ? latestData.hari : 1); }, 1000);
  setInterval(updateRealtimeClock, 1000); updateRealtimeClock();
  syncConfigInputs(); syncSupabaseInputs(); renderHistoryTables(); renderAllCharts(); renderTelegramSubscribersList(); updateRackUI(1); evaluateSituation();
  initSupabase(); connectMQTT();
  setTimeout(pollTelegramBot, 2000);
}
if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', initApp); } else { initApp(); }

