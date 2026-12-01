# -*- coding: utf-8 -*-
import re

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update brand-logo styling
content = content.replace(
    'background: linear-gradient(135deg, #059669, #34d399);',
    'background: linear-gradient(135deg, #1d4ed8, #0284c7);'
)
content = content.replace(
    'box-shadow: 0 8px 22px rgba(16, 185, 129, 0.35);',
    'box-shadow: 0 8px 22px rgba(37, 99, 235, 0.38);'
)

# 2. Update hero styling (Light & Dark)
old_hero_pattern = re.compile(r'/\* =+ \s+HERO RADIANT CARD[^*]+\*/\s+\.hero\s+\{[^}]+\}\s+\[data-theme="dark"\]\s+\.hero\s+\{[^}]+\}\s+\.hero::after\s+\{[^}]+\}\s+\.hero-header\s+\{[^}]+\}\s+\.hero-clock-box\s+\{[^}]+\}\s+\[data-theme="dark"\]\s+\.hero-clock-box\s+\{[^}]+\}\s+\.hero-clock\s+\{[^}]+\}\s+\.hero-clock-date\s+\{[^}]+\}\s+\.hero-metrics\s+\{[^}]+\}\s+\.hero-box\s+\{[^}]+\}\s+\[data-theme="dark"\]\s+\.hero-box\s+\{[^}]+\}\s+\.hero-box\s+\.big\s+\{[^}]+\}\s+\.hero-box\s+\.lbl\s+\{[^}]+\}\s+\.hero-box\s+\.tgt\s+\{[^}]+\}\s+\[data-theme="dark"\]\s+\.hero-box\s+\.tgt\s+\{[^}]+\}', re.MULTILINE | re.DOTALL)

new_hero_block = '''/* =====================================================================
   HERO RADIANT CARD (ELEGANT BLUE GLASSMORPHISM DESIGN)
   ===================================================================== */
.hero {
  background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 45%, #0284c7 100%);
  border-radius: 26px;
  padding: 24px;
  color: #ffffff;
  position: relative;
  overflow: hidden;
  box-shadow: 0 20px 48px rgba(37, 99, 235, 0.35);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border: 1px solid rgba(255, 255, 255, 0.35);
  min-height: 240px;
}
[data-theme="dark"] .hero {
  background: linear-gradient(135deg, #0b1528 0%, #172554 45%, #1d4ed8 100%);
  color: #ffffff;
  box-shadow: 0 22px 55px rgba(2, 6, 23, 0.75);
  border: 1px solid rgba(56, 189, 248, 0.3);
}
.hero::after {
  content: '';
  position: absolute;
  top: -60px; right: -50px;
  width: 240px; height: 240px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.25) 0%, transparent 70%);
  border-radius: 50%;
  pointer-events: none;
}
.hero-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
  gap: 10px;
}
.hero-clock-box {
  background: rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.35);
  padding: 6px 14px;
  border-radius: 14px;
  text-align: right;
  color: #ffffff;
}
[data-theme="dark"] .hero-clock-box {
  background: rgba(15, 23, 42, 0.6);
  border-color: rgba(56, 189, 248, 0.25);
  color: #ffffff;
}
.hero-clock {
  font-size: 0.95rem;
  font-weight: 800;
  letter-spacing: -0.2px;
  color: #ffffff;
}
.hero-clock-date {
  font-size: 0.7rem;
  opacity: 0.92;
  font-weight: 600;
  margin-top: 2px;
  color: #ffffff;
}

.hero-metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.hero-box {
  background: rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 20px;
  padding: 16px 12px;
  text-align: center;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  color: #ffffff;
}
[data-theme="dark"] .hero-box {
  background: rgba(15, 23, 42, 0.55);
  border-color: rgba(56, 189, 248, 0.22);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  color: #ffffff;
}
.hero-box .big {
  font-size: 2.15rem;
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -0.5px;
  color: #ffffff;
}
.hero-box .lbl {
  font-size: 0.74rem;
  font-weight: 700;
  opacity: 0.95;
  margin-top: 4px;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  color: #ffffff;
}
.hero-box .tgt {
  margin-top: 8px;
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.24);
  padding: 4px 10px;
  border-radius: 12px;
  color: #ffffff;
}
[data-theme="dark"] .hero-box .tgt {
  background: rgba(56, 189, 248, 0.2);
  color: #e0f2fe;
}'''

if old_hero_pattern.search(content):
    content = old_hero_pattern.sub(new_hero_block, content)
    print('Pattern matched and replaced hero block')
else:
    print('Pattern did not match hero block')

# 3. Update situation-card border color to elegant blue
content = content.replace(
    '.situation-card {\n  border-left: 4px solid var(--green);',
    '.situation-card {\n  border-left: 4px solid var(--blue-light);'
)

# 4. Update bar-fill to elegant blue gradient
content = content.replace(
    '.bar-fill {\n  height: 100%;\n  background: linear-gradient(90deg, #10b981, #3b82f6);\n  border-radius: 8px;\n  transition: width 0.5s ease;\n}',
    '.bar-fill {\n  height: 100%;\n  background: linear-gradient(90deg, #0284c7, #2563eb, #38bdf8);\n  border-radius: 8px;\n  transition: width 0.5s ease;\n}'
)

# 5. Update .btn-primary to elegant blue
content = content.replace(
    '.btn-primary { background: linear-gradient(135deg, #10b981, #059669); color: white; box-shadow: 0 8px 20px rgba(16, 185, 129, 0.25); }',
    '.btn-primary { background: linear-gradient(135deg, #2563eb, #1d4ed8); color: white; box-shadow: 0 8px 22px rgba(37, 99, 235, 0.32); }'
)

# 6. Default input values in Modal & Settings HTML
content = content.replace(
    '<input type="text" id="mSbUrl" placeholder="https://xxxxxxxxxxxxxxxxxxxx.supabase.co">',
    '<input type="text" id="mSbUrl" value="https://pgduktuaczxhwguyxqnl.supabase.co">'
)
content = content.replace(
    '<input type="text" id="mSbTable" value="incubator_telemetry">',
    '<input type="text" id="mSbTable" value="telemetry">'
)
content = content.replace(
    '<input type="text" id="cfgSbUrl" placeholder="https://xxxxxxxxxxxxxxxxxxxx.supabase.co">',
    '<input type="text" id="cfgSbUrl" value="https://pgduktuaczxhwguyxqnl.supabase.co">'
)
content = content.replace(
    '<input type="text" id="cfgSbTable" value="incubator_telemetry">',
    '<input type="text" id="cfgSbTable" value="telemetry">'
)

# 7. Update supabaseCfg object default configuration
old_sb_cfg = '''let supabaseCfg = Object.assign({
  url: '',
  publishableKey: 'sb_publishable_iYTm3C65XIvaBKs-o0bCHg_23HKNGDH',
  tableTelemetry: 'incubator_telemetry',
  tableEvents: 'incubator_events',
  tableRack: 'incubator_rack_state',
  tableOutages: 'incubator_outages'
}, loadJSON(STORE_KEYS.SUPABASE, {}));'''

new_sb_cfg = '''let supabaseCfg = Object.assign({
  url: 'https://pgduktuaczxhwguyxqnl.supabase.co',
  publishableKey: 'sb_publishable_iYTm3C65XIvaBKs-o0bCHg_23HKNGDH',
  tableDeviceStatus: 'device_status',
  tableTelemetry: 'telemetry',
  tableEvents: 'events',
  tableRack: 'rack_state',
  tableOutages: 'outages',
  tableSubscribers: 'telegram_subscribers'
}, loadJSON(STORE_KEYS.SUPABASE, {}));

// Otomatis bersihkan jika sebelumnya tersimpan URL kosong atau nama tabel lama di browser localStorage
if (!supabaseCfg.url || supabaseCfg.url.trim() === '' || supabaseCfg.url.includes('[YOUR_PROJECT_REF]')) {
  supabaseCfg.url = 'https://pgduktuaczxhwguyxqnl.supabase.co';
}
if (!supabaseCfg.tableDeviceStatus) supabaseCfg.tableDeviceStatus = 'device_status';
if (!supabaseCfg.tableTelemetry || supabaseCfg.tableTelemetry === 'incubator_telemetry') supabaseCfg.tableTelemetry = 'telemetry';
if (!supabaseCfg.tableEvents || supabaseCfg.tableEvents === 'incubator_events') supabaseCfg.tableEvents = 'events';
if (!supabaseCfg.tableRack || supabaseCfg.tableRack === 'incubator_rack_state') supabaseCfg.tableRack = 'rack_state';
if (!supabaseCfg.tableOutages || supabaseCfg.tableOutages === 'incubator_outages') supabaseCfg.tableOutages = 'outages';
if (!supabaseCfg.tableSubscribers) supabaseCfg.tableSubscribers = 'telegram_subscribers';'''

content = content.replace(old_sb_cfg, new_sb_cfg)

# 8. Update normalizeTelemetryRow
old_norm = '''function normalizeTelemetryRow(r) {
  const ts = r.ts ? (typeof r.ts === 'number' ? r.ts : new Date(r.ts).getTime()) : (r.created_at ? new Date(r.created_at).getTime() : Date.now());
  const wibParts = getWibParts(new Date(ts));
  const wib = r.wib || (r.jam_wib ? r.jam_wib.slice(0, 5) : wibParts.hmStr);
  const date = r.date || r.tanggal || wibParts.dateStr;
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
    status: r.status || '',
    status_suhu: r.status_suhu || 'Normal',
    status_hum: r.status_hum || 'Normal',
    sensor_ok: r.sensor_ok !== undefined ? Boolean(r.sensor_ok) : true,
    ntp_ok: r.ntp_ok !== undefined ? Boolean(r.ntp_ok) : true,
    fase_nama: r.fase_nama || (hari >= 19 ? 'Fase 2 (Lockdown)' : 'Fase 1 (Pengeraman)'),
    mulai_wib: r.mulai_wib || '',
    jam_wib: r.jam_wib || (wib + ':00'),
    jam_ke: r.jam_ke || 0,
    total: r.total || r.total_hari || 21
  };
}'''

new_norm = '''function normalizeTelemetryRow(r) {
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
    jam_wib: r.jam_wib || (wib + ':00'),
    jam_ke: r.jam_ke || 0,
    total: r.total || r.total_hari || 21
  };
}'''

content = content.replace(old_norm, new_norm)

# 9. Update loadHistoricalDataFromSupabase
old_load_pattern = re.compile(r'async function loadHistoricalDataFromSupabase\(isManual = false\) \{.+?finally \{\s+isSyncingDb = false;\s+\}\s+\}', re.DOTALL)

new_load_func = '''async function loadHistoricalDataFromSupabase(isManual = false) {
  if (!supabaseClient) return;
  isSyncingDb = true;

  try {
    // 1. Ambil status terkini perangkat dari tabel device_status (Lanjutkan data Day 3 / status realtime)
    try {
      const stRes = await supabaseClient
        .from(supabaseCfg.tableDeviceStatus || 'device_status')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1);

      if (!stRes.error && stRes.data && stRes.data.length > 0) {
        const st = stRes.data[0];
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
          status: st.status_sistem || 'Stabil di target'
        };
        applyLatestDataToUI(statusSnapshot);
        if (st.is_online !== undefined) {
          espLwtStatus = st.is_online ? 'online' : 'offline';
          updateConnectionUI();
        }
      }
    } catch (eDev) {
      console.warn('Gagal memuat device_status:', eDev);
    }

    // 2. Ambil data telemetri historis dari tabel telemetry
    const primaryTable = supabaseCfg.tableTelemetry || 'telemetry';
    const fallbackTables = [primaryTable, 'telemetry', 'incubator_telemetry'];
    let fetchedRows = null;
    let usedTable = primaryTable;

    for (const tbl of fallbackTables) {
      try {
        const res = await supabaseClient
          .from(tbl)
          .select('*')
          .order('recorded_at', { ascending: false })
          .limit(1000);

        if (!res.error && res.data && res.data.length > 0) {
          fetchedRows = res.data;
          usedTable = tbl;
          if (usedTable !== supabaseCfg.tableTelemetry) {
            supabaseCfg.tableTelemetry = usedTable;
            saveJSON(STORE_KEYS.SUPABASE, supabaseCfg);
            syncSupabaseInputs();
          }
          break;
        }
      } catch (errTbl) {}
    }

    if (fetchedRows && fetchedRows.length > 0) {
      const normalized = fetchedRows.map(normalizeTelemetryRow).filter(r => !isNaN(r.suhu) && r.suhu > 0);
      normalized.sort((a, b) => a.ts - b.ts);

      if (normalized.length > 0) {
        const existingTs = new Set(samples.map(s => s.ts));
        const combined = [...samples];
        for (const r of normalized) {
          if (!existingTs.has(r.ts)) {
            combined.push(r);
            existingTs.add(r.ts);
          }
        }
        combined.sort((a, b) => a.ts - b.ts);
        samples = combined.slice(-2000);
        saveJSON(STORE_KEYS.SAMPLES, samples);

        recomputeAggregationsFromSamples();

        const latestFromDb = normalized[normalized.length - 1];
        if (!latestData || latestFromDb.ts >= (latestData.ts || 0)) {
          applyLatestDataToUI(latestFromDb);
        }
      }
    }

    // 3. Ambil catatan kejadian (Events)
    try {
      const evRes = await supabaseClient
        .from(supabaseCfg.tableEvents || 'events')
        .select('*')
        .order('id', { ascending: false })
        .limit(100);
      if (!evRes.error && evRes.data && evRes.data.length > 0) {
        eventLogs = evRes.data.map(e => ({
          date: e.date_wib || e.date || getWibParts(e.created_at ? new Date(e.created_at) : new Date()).dateStr,
          jam: e.event_time_wib || e.jam || getWibParts(e.created_at ? new Date(e.created_at) : new Date()).timeStr,
          msg: e.message || e.msg || '',
          type: e.type || 'info'
        }));
        saveJSON(STORE_KEYS.EVENTS, eventLogs);
      }
    } catch (eEv) {}

    // 4. Ambil riwayat pemadaman (Outages)
    try {
      const outRes = await supabaseClient
        .from(supabaseCfg.tableOutages || 'outages')
        .select('*')
        .order('id', { ascending: false })
        .limit(60);
      if (!outRes.error && outRes.data && outRes.data.length > 0) {
        outageLogs = outRes.data.map(o => ({
          date: o.date_wib || o.date,
          startStr: o.started_at_wib ? o.started_at_wib.slice(11, 16) : (o.start_str || o.startStr),
          endStr: o.ended_at_wib ? o.ended_at_wib.slice(11, 16) : (o.end_str || o.endStr),
          durMin: o.duration_minutes || o.dur_min || 0,
          durText: o.duration_text || o.dur_text || `${o.duration_minutes || 0} menit`
        }));
        saveJSON(STORE_KEYS.OUTAGES, outageLogs);
      }
    } catch (eOut) {}

    // 5. Ambil status rak putar terakhir (Rack State)
    try {
      const rackRes = await supabaseClient
        .from(supabaseCfg.tableRack || 'rack_state')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1);
      if (!rackRes.error && rackRes.data && rackRes.data.length > 0) {
        const rk = rackRes.data[0];
        rackState.intervalHours = rk.interval_hours || rackState.intervalHours || 8;
        if (rk.last_turn_at) rackState.lastTurnTs = new Date(rk.last_turn_at).getTime();
        else if (rk.last_turn_ts) rackState.lastTurnTs = Number(rk.last_turn_ts);
        if (rk.next_direction) rackState.nextDir = rk.next_direction;
        else if (rk.next_dir) rackState.nextDir = rk.next_dir;
        if (rk.today_date) rackState.todayDate = rk.today_date;
        if (rk.today_count !== undefined) rackState.todayCount = Number(rk.today_count);
        saveJSON(STORE_KEYS.RACK, rackState);
      }
    } catch (eRk) {}

    dbConnected = true;
    updateDbStatusUI('online', `Tersinkron (${samples.length} data)`);
    renderAllCharts();
    renderHistoryTables();
    updateRackUI(latestData ? latestData.hari : 3);
    evaluateSituation();

    if (isManual) {
      showToast(`Berhasil memuat data lama! Dilanjutkan dari Hari ke-${latestData ? latestData.hari : 3}.`, 'success');
    }
  } catch (err) {
    console.error('Error loading Supabase history:', err);
    updateDbStatusUI('offline', 'Sinkron Gagal');
    if (isManual) showToast('Gagal menarik data Supabase: ' + err.message, 'error');
  } finally {
    isSyncingDb = false;
  }
}'''

if old_load_pattern.search(content):
    content = old_load_pattern.sub(new_load_func, content)
    print('Pattern matched and replaced loadHistoricalDataFromSupabase')
else:
    print('Pattern did not match loadHistoricalDataFromSupabase')

# 10. Update muatDaftarTelegram, tambahChatIdTelegram, hapusChatIdTelegram
old_tg_subs_func = '''async function muatDaftarTelegram() {
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from('telegram_subscribers')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        telegramSubscribers = data;
        saveJSON(STORE_KEYS.TELEGRAM, telegramSubscribers);
      }
    } catch (e) {
      console.warn('Gagal memuat telegram_subscribers dari Supabase:', e);
    }
  }
  renderTelegramSubscribersList();
}'''

new_tg_subs_func = '''async function muatDaftarTelegram() {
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
}'''
content = content.replace(old_tg_subs_func, new_tg_subs_func)

old_tambah_tg = '''  // 1. Simpan ke Supabase jika aktif
  let supabaseOk = false;
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from('telegram_subscribers')
        .insert([{ chat_id: chatId, catatan, is_active: true }])
        .select();
      if (!error) {
        supabaseOk = true;
        if (data && data[0] && data[0].id) newSub.id = data[0].id;
      } else {
        console.warn('Supabase insert subscriber error:', error);
      }
    } catch (e) {
      console.warn('Supabase insert subscriber exception:', e);
    }
  }'''

new_tambah_tg = '''  // 1. Simpan ke Supabase jika aktif (dengan device_id & role yang valid)
  const deviceId = (latestData && latestData.device_id) || 'a311a9fb-b8a7-4e48-b857-bdd19f92a070';
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from(supabaseCfg.tableSubscribers || 'telegram_subscribers')
        .insert([{
          device_id: deviceId,
          chat_id: Number(chatId) || chatId,
          first_name: catatan || 'Penerima',
          role: 'admin',
          is_active: true
        }])
        .select();
      if (!error) {
        if (data && data[0] && data[0].id) newSub.id = data[0].id;
      } else {
        console.warn('Supabase insert subscriber error:', error);
      }
    } catch (e) {
      console.warn('Supabase insert subscriber exception:', e);
    }
  }'''
content = content.replace(old_tambah_tg, new_tambah_tg)

old_hapus_tg = '''  if (supabaseClient) {
    try {
      await supabaseClient
        .from('telegram_subscribers')
        .delete()
        .eq('chat_id', chatId);
    } catch (e) {
      console.warn('Supabase delete subscriber exception:', e);
    }
  }'''

new_hapus_tg = '''  if (supabaseClient) {
    try {
      await supabaseClient
        .from(supabaseCfg.tableSubscribers || 'telegram_subscribers')
        .delete()
        .eq('chat_id', Number(chatId) || chatId);
    } catch (e) {
      console.warn('Supabase delete subscriber exception:', e);
    }
  }'''
content = content.replace(old_hapus_tg, new_hapus_tg)

# 11. Chart Suhu Color to elegant blue
content = content.replace(
    "canvasId: 'chartSuhu', tipId: 'tipSuhu',\n    values: recent.map(s => s.suhu),\n    targets: recent.map(s => s.tgtSuhu),\n    labels, color: '#10b981', targetColor: '#ef4444',",
    "canvasId: 'chartSuhu', tipId: 'tipSuhu',\n    values: recent.map(s => s.suhu),\n    targets: recent.map(s => s.tgtSuhu),\n    labels, color: '#2563eb', targetColor: '#ef4444',"
)

# 12. Ensure updateRealtimeClock is also called immediately at script load
content = content.replace(
    "let lastTelegramUpdateId = 0;\n\n// =====================================================================\n//  TOAST NOTIFICATION HELPER",
    "let lastTelegramUpdateId = 0;\n\n// Jalankan updateRealtimeClock langsung saat script terload\ntry { setInterval(updateRealtimeClock, 1000); updateRealtimeClock(); } catch(e){}\n\n// =====================================================================\n//  TOAST NOTIFICATION HELPER"
)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(content)

print('Finished updating index.html')
