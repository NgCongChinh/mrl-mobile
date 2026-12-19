/* ==========================================================================
   MRL Shared Core Store, Transparent Offline Router, Bilingual Engine & OTA
   - Shared between Desktop UI and Mobile Shell (1 Core - 2 UI Shells)
   - Runs 100% independently on IndexedDB/LocalStorage when PC is off
   ========================================================================== */
(function () {
  'use strict';

  const _nativeFetch = window.fetch.bind(window);
  const DB_NAME = 'MRL_PWA_DB_v1';
  const STORE_NAME = 'kv';
  const SEED_URL_CANDIDATES = ['./mrl_initial_seed.json', './static/mrl_initial_seed.json', '/mrl_initial_seed.json', '/static/mrl_initial_seed.json'];
  const SYNC_CFG_KEY = 'mrl-cloud-sync-cfg';
  const AI_CFG_KEY = 'mrl-ai-cfg';
  const TRANS_CACHE_KEY = 'mrl-trans-cache-v1';
  const UNSYNCED_KEY = 'mrl_has_unsynced';

  function hasUnsyncedChanges() {
    try { return localStorage.getItem(UNSYNCED_KEY) === '1'; } catch (_) { return false; }
  }

  function _setUnsyncedFlag(dirty) {
    try {
      if (dirty) localStorage.setItem(UNSYNCED_KEY, '1');
      else localStorage.removeItem(UNSYNCED_KEY);
    } catch (_) {}
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent('mrl-sync-dirty-change', { detail: { dirty: Boolean(dirty) } }));
    }
  }

  let _mode = 'unknown'; // 'unknown' | 'online' | 'offline'
  let _snapshot = null;
  let _autoPushTimer = null;
  let _swReg = null;
  let _otaBannerShown = false;

  const STATUS_LABELS = {
    mastered: '🟢 ĐÃ LÀM CHỦ',
    review: '🟡 CẦN XEM LẠI',
    researching: '🔴 ĐANG NGHIÊN CỨU',
    unclassified: '⚪ CHƯA PHÂN LOẠI',
  };

  const DEFAULT_WORKSPACE_CATEGORIES = {
    repair: [
      { key: 'VFD', label: 'VFD' },
      { key: 'Circuit_Board', label: 'BO MẠCH' },
      { key: 'Screen', label: 'HMI / MÀN HÌNH' },
      { key: 'Servo', label: 'SERVO' },
      { key: 'PLC', label: 'PLC' },
      { key: 'Sensors', label: 'CẢM BIẾN' },
    ],
    knowledge: [
      { key: 'Knowledge', label: 'KIẾN THỨC ĐO & SỬA' },
      { key: 'Automation', label: 'TỰ ĐỘNG HÓA' },
      { key: 'Errors', label: 'MÃ LỖI NHANH' },
    ],
    plc: [
      { key: 'Khối hàm (FB/FC/OB)', label: 'KHỐI HÀM FB/FC/OB' },
      { key: 'Vùng nhớ (DB/UDT)', label: 'VÙNG NHỚ DB/UDT' },
      { key: 'Analog & PID', label: 'ANALOG & PID' },
      { key: 'Đấu nối & Bản vẽ', label: 'ĐẤU NỐI & BẢN VẼ' },
    ],
    network: [
      { key: 'Modbus RTU/TCP', label: 'MODBUS RTU/TCP' },
      { key: 'EtherCAT', label: 'ETHERCAT' },
      { key: 'CANbus / CANopen', label: 'CANBUS / CANOPEN' },
      { key: 'Profibus / Profinet', label: 'PROFIBUS / PROFINET' },
      { key: 'USS / RS485', label: 'USS / RS485' },
    ],
    english: [
      { key: 'Giao tiếp & Hội thoại', label: 'GIAO TIẾP & HỘI THOẠI' },
      { key: 'Lexical Chunks (Cụm từ nối)', label: 'LEXICAL CHUNKS' },
      { key: 'Biến tần & Phần cứng', label: 'BIẾN TẦN & PHẦN CỨNG' },
      { key: 'PLC & Tự động hóa', label: 'PLC & TỰ ĐỘNG HÓA' },
      { key: 'Mạng truyền thông', label: 'MẠNG TRUYỀN THÔNG' },
    ],
  };

  const _OFFLINE_PHRASE_MAP = [
    ['tự động kích hoạt ngay khoảnh khắc', 'automatically activates at the exact moment'],
    ['lặp đi lặp lại vô hạn từ trên xuống dưới', 'repeats infinitely from top to bottom'],
    ['mà không cần lưu trạng thái cũ', 'without needing to store previous state'],
    ['chế độ điều khiển tự động', 'Automatic control mode'],
    ['chế độ điều khiển bằng tay', 'Manual control mode'],
    ['giữ thời gian lấy mẫu cố định tuyệt đối', 'keep the sampling time strictly constant'],
    ['theo đúng chu kỳ cứng', 'on a strict fixed cyclic interval'],
    ['nhằm giữ', 'to keep'],
    ['tự động ngắt', 'automatically interrupts'],
    ['tự động kích hoạt', 'automatically activates'],
    ['báo lỗi lên màn hình', 'reports the fault on the HMI screen'],
    ['không bị dừng', 'preventing a CPU STOP'],
    ['giữ cho plc', 'keeps the PLC'],
    ['đưa đầu vào', 'takes inputs'],
    ['tính ra đầu ra', 'computes outputs'],
    ['trong 1 vòng quét', 'within 1 scan cycle'],
    ['lưu tạm tỉ lệ', 'temporarily stores the ratio'],
    ['biến nháp', 'temporary variable'],
    ['đổi ra', 'converts to'],
    ['nơi chứa các', 'containing'],
    ['chỉ dùng cho', 'used only for'],
    ['dùng để chứa', 'used to store'],
    ['dùng để', 'used to'],
    ['chuyển từ stop sang run', 'transitions from STOP to RUN'],
    ['chạy đúng 1 vòng quét duy nhất', 'executes for exactly one scan cycle'],
    ['lặp đi lặp lại vô hạn', 'repeats continuously'],
    ['từ trên xuống dưới', 'from top to bottom'],
    ['lập trình cho hệ thống điều khiển', 'program a control system'],
    ['với yêu cầu', 'with requirements'],
    ['nhấn nút', 'press button'],
    ['khoảng thời gian', 'time duration'],
    ['công thức toán học', 'mathematical formulas'],
    ['tín hiệu nguyên', 'raw integer signal'],
    ['giải đo', 'measurement range'],
    ['dải đo', 'measurement range'],
    ['áp suất nước', 'water pressure'],
    ['điều khiển pid', 'PID control'],
    ['hiển thị lên màn hình', 'display on screen'],
    ['tùy ý', 'freely / manually'],
    ['khi cần thiết', 'when needed'],
    ['bị đứt cáp', 'suffers a cable break'],
    ['hoặc mất nguồn', 'or power loss'],
    ['kiến thức cần hiểu', 'essential knowledge'],
    ['bài tập thực hành', 'practice exercises'],
    ['kiến thức cơ bản', 'fundamentals'],
    ['kiến thức nâng cao', 'advanced topics'],
    ['cần hiểu', 'needed to understand'],
    ['bài tập', 'exercises'],
    ['thực hành', 'practice'],
    ['nâng cao', 'advanced'],
    ['cơ bản', 'basics'],
    ['chuyên sâu', 'deep dive'],
    ['hiện tượng', 'symptom'],
    ['nguyên nhân', 'root cause'],
    ['cách xử lý', 'solution'],
    ['kiểm tra', 'inspect / verify'],
    ['thay thế', 'replace'],
    ['chương trình plc', 'PLC program'],
    ['bị lỗi', 'faulted'],
    ['sau đó', 'then'],
    ['trước khi', 'before'],
    ['chờ', 'wait'],
    ['ngừng', 'stop'],
    ['đóng', 'close'],
    ['mở', 'open'],
    ['chạy', 'run'],
    ['nhưng', 'however'],
    ['hoặc', 'or'],
    ['và', 'and'],
    ['như', 'such as'],
    ['một', 'a'],
    ['các', ''],
    ['những', ''],
    ['này', 'this'],
    ['giúp', 'helps'],
    ['để', 'to'],
    ['khi', 'when'],
    ['nếu', 'if'],
    ['từ', 'from'],
    ['sang', 'to'],
    ['theo', 'by'],
    ['về', 'about'],
    ['trên', 'on'],
    ['dưới', 'below'],
    ['lên', 'to'],
    ['vào', 'into'],
    ['ra', 'out'],
    ['của', 'of'],
    ['là', 'is'],
    ['có', 'has'],
  ];

  // -------------------------------------------------------------------------
  // URL / Asset Path Resolver (Static GitHub Pages subpath safe)
  // -------------------------------------------------------------------------
  function _isStaticHostedContext() {
    if (_mode === 'offline') return true;
    if (typeof document !== 'undefined' && document.querySelector('meta[name="mrl-build"]')) return true;
    if (typeof location !== 'undefined') {
      const segs = location.pathname.split('/').filter(Boolean);
      if (segs.length > 0 && !location.port) return true;
    }
    return false;
  }

  function resolveAssetUrl(rawUrl) {
    const s = String(rawUrl || '').trim();
    if (!s) return '';
    if (
      s.startsWith('data:') ||
      s.startsWith('blob:') ||
      s.startsWith('http://') ||
      s.startsWith('https://') ||
      s.startsWith('./') ||
      s.startsWith('../')
    ) {
      return s;
    }
    if ((s.startsWith('/uploads/') || s.startsWith('/static/')) && _isStaticHostedContext()) {
      return `.${s}`;
    }
    return s;
  }
  window.resolveAssetUrl = resolveAssetUrl;

  function utcNowIso() {
    return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  }

  function localDateKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function localDateTimeStr(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return `${y}-${m}-${day} ${hh}:${mm}:${ss}`;
  }

  function ensureIsoTs(val) {
    if (!val) return '';
    const s = String(val).trim();
    if (!s) return '';
    if (s.includes('T')) return s.endsWith('Z') || s.slice(10).includes('+') ? s : `${s}Z`;
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(s)) return `${s.slice(0, 19).replace(' ', 'T')}Z`;
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return `${s}T00:00:00Z`;
    return s;
  }

  function parseTs(val) {
    if (!val) return 0;
    const iso = ensureIsoTs(val);
    if (!iso) return 0;
    const ms = Date.parse(iso);
    return Number.isNaN(ms) ? 0 : ms;
  }

  function parseLocalTs(val) {
    if (!val) return 0;
    const raw = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw)) {
      const msLocal = Date.parse(raw.replace(' ', 'T'));
      if (!Number.isNaN(msLocal)) return msLocal;
    }
    return parseTs(raw);
  }

  function _recordTs(rec) {
    if (!rec) return 0;
    if (rec.updated_at) return parseTs(rec.updated_at);
    if (rec.last_reviewed_at) return parseLocalTs(rec.last_reviewed_at);
    return parseTs(rec.created_at);
  }

  // -------------------------------------------------------------------------
  // IndexedDB + LocalStorage Persistence
  // -------------------------------------------------------------------------
  function _openIdb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('No IndexedDB'));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('IDB open error'));
    });
  }

  async function _idbGet(key) {
    try {
      const db = await _openIdb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      try {
        const raw = localStorage.getItem(`mrl-idb-${key}`);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    }
  }

  async function _idbSet(key, val) {
    try {
      const db = await _openIdb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(val, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      try {
        localStorage.setItem(`mrl-idb-${key}`, JSON.stringify(val));
      } catch (_) { /* quota ignored */ }
    }
  }

  // -------------------------------------------------------------------------
  // Snapshot Normalization, Metadata & SRS Recomputation
  // -------------------------------------------------------------------------
  function _jsonResponse(obj, status = 200) {
    return new Response(JSON.stringify(obj), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  function _normalizeStatus(code) {
    const k = String(code || 'review').trim().toLowerCase();
    const mapped = STATUS_LABELS[k] ? k : 'unclassified';
    return [mapped, STATUS_LABELS[mapped]];
  }

  const _RM_TAG_RE = /(?:tuần|tuan|ngày|ngay|week|day|\bw\d+|\bd\d+)/i;
  const _RM_ID_RE = /^(?:lmw_|w\d+_d\d+)/i;
  const _RM_WK_DAY_RE = /(?:tuần|tuan|week|w)\s*(\d+)[^0-9]{0,12}(?:ngày|ngay|day|d)\s*(\d+)/i;
  const _RM_ID_WK_DAY_RE = /(?:^|_)w(\d+)_d(\d+)/i;
  const _RM_DAY_ONLY_RE = /(?:ngày|ngay|day)\s*(\d+)/i;

  function _isRoadmapCardJS(card) {
    if (!card || typeof card !== 'object') return false;
    if (card.is_roadmap === true) return true;
    if (String(card.track || '').trim().toLowerCase() === 'roadmap') return true;
    if (String(card.lesson_day || '').trim()) return true;
    const cid = String(card.id || '').trim();
    if (_RM_ID_RE.test(cid)) return true;
    const tag = String(card.tag || '').trim();
    if (tag && _RM_TAG_RE.test(tag) && !/^ENG-\d+$/i.test(cid)) return true;
    return false;
  }

  function _getRoadmapDayKeyJS(card) {
    if (!card || typeof card !== 'object') return '';
    const ld = String(card.lesson_day || '').trim();
    if (ld) {
      const m = ld.match(_RM_WK_DAY_RE);
      return m ? `Tuần ${Number(m[1])} - Ngày ${Number(m[2])}` : ld;
    }
    const tag = String(card.tag || '').trim();
    if (tag) {
      const m = tag.match(_RM_WK_DAY_RE);
      if (m) return `Tuần ${Number(m[1])} - Ngày ${Number(m[2])}`;
    }
    const cid = String(card.id || '').trim();
    const mid = cid.match(_RM_ID_WK_DAY_RE);
    if (mid) return `Tuần ${Number(mid[1])} - Ngày ${Number(mid[2])}`;
    if (tag && _RM_DAY_ONLY_RE.test(tag)) return tag;
    if (tag) return tag;
    return 'Lộ trình chung';
  }

  function _computeSrsCounts(cards) {
    const nowMs = Date.now();
    const allCards = Array.isArray(cards) ? cards : [];
    const roadmapCards = [];
    allCards.forEach((c) => {
      const st = c.srs_stage || 'new';
      const nxtMs = parseLocalTs(c.next_review_at);
      c.is_due = (st === 'learning' || st === 'review') && (!nxtMs || nxtMs <= nowMs);
      if (_isRoadmapCardJS(c)) roadmapCards.push(c);
    });
    const counts = {
      due_now: 0,
      new: 0,
      learning: 0,
      review: 0,
      mastered: 0,
      total: roadmapCards.length,
      roadmap_total: roadmapCards.length,
      legacy_total: allCards.length - roadmapCards.length,
      all_total: allCards.length,
    };
    roadmapCards.forEach((c) => {
      const st = c.srs_stage || 'new';
      counts[st] = (counts[st] || 0) + 1;
      if (c.is_due) counts.due_now += 1;
    });
    return counts;
  }

  function _computeStreakSummary(logs, dailyGoal = 15) {
    const byDate = new Map();
    (logs || []).forEach((r) => {
      if (r && r.study_date) byDate.set(r.study_date, r);
    });
    const todayKey = localDateKey(new Date());
    const todayRec = byDate.get(todayKey) || { cards_reviewed: 0, combat_completed: 0, xp_earned: 0 };
    const todayDone = Number(todayRec.cards_reviewed || 0) + Number(todayRec.combat_completed || 0);

    let currentStreak = 0;
    const cursor = new Date();
    if (todayDone === 0) cursor.setDate(cursor.getDate() - 1);
    for (let i = 0; i < 365; i += 1) {
      const k = localDateKey(cursor);
      const r = byDate.get(k);
      const done = r ? Number(r.cards_reviewed || 0) + Number(r.combat_completed || 0) : 0;
      if (done > 0) {
        currentStreak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }

    const weekDays = [];
    const dow = (new Date().getDay() + 6) % 7; // 0 = Mon
    const monday = new Date();
    monday.setDate(monday.getDate() - dow);
    const viLabels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    const enLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const k = localDateKey(d);
      const r = byDate.get(k);
      const totalDone = r ? Number(r.cards_reviewed || 0) + Number(r.combat_completed || 0) : 0;
      weekDays.push({
        date: k,
        label_vi: viLabels[i],
        label_en: enLabels[i],
        studied: totalDone > 0,
        is_today: k === todayKey,
        is_future: k > todayKey,
        total_done: totalDone,
      });
    }

    // Compute historical longest streak across all logged study dates
    const studiedDates = Array.from(byDate.entries())
      .filter(([, r]) => (Number(r.cards_reviewed || 0) + Number(r.combat_completed || 0)) > 0)
      .map(([d]) => d)
      .sort();
    let longestStreak = currentStreak;
    let runStreak = 0;
    let prevDayMs = null;
    studiedDates.forEach((dk) => {
      const parts = dk.split('-').map(Number);
      if (parts.length !== 3 || parts.some(Number.isNaN)) return;
      const curMs = Date.UTC(parts[0], parts[1] - 1, parts[2]);
      if (prevDayMs !== null && Math.round((curMs - prevDayMs) / 86400000) === 1) {
        runStreak += 1;
      } else {
        runStreak = 1;
      }
      if (runStreak > longestStreak) longestStreak = runStreak;
      prevDayMs = curMs;
    });

    return {
      current_streak: currentStreak,
      longest_streak: longestStreak,
      daily_goal: dailyGoal,
      today_done: todayDone,
      goal_reached: todayDone >= dailyGoal,
      week_days: weekDays,
    };
  }

  const _AUDIO_KEY_RE = /(audio|blob|recording|object_?url|base64_audio)/i;

  function _normalizeEnglishCardExtendedJS(raw) {
    if (!raw || typeof raw !== 'object') raw = {};
    const rawType = String(raw.card_type || '').trim().toLowerCase();
    const card_type = rawType === 'slot_swap' ? 'slot_swap' : 'chunk';
    let kwSrc = raw.keywords;
    if (kwSrc === undefined && raw.keywords_json !== undefined) {
      if (typeof raw.keywords_json === 'string') {
        try { kwSrc = JSON.parse(raw.keywords_json); } catch (_) { kwSrc = []; }
      } else kwSrc = raw.keywords_json;
    }
    const keywords = Array.isArray(kwSrc)
      ? kwSrc.map((k) => String(k || '').trim()).filter(Boolean)
      : [];

    let slSrc = raw.slots !== undefined ? raw.slots : raw.slot_swaps;
    if (slSrc === undefined && raw.slots_json !== undefined) {
      if (typeof raw.slots_json === 'string') {
        try { slSrc = JSON.parse(raw.slots_json); } catch (_) { slSrc = []; }
      } else slSrc = raw.slots_json;
    }
    const slots = [];
    if (Array.isArray(slSrc)) {
      slSrc.forEach((s) => {
        if (s && typeof s === 'object' && !Array.isArray(s)) {
          const clean = {};
          Object.entries(s).forEach(([k, v]) => {
            const ks = String(k || '').trim();
            if (ks) clean[ks] = String(v ?? '').trim();
          });
          if (Object.keys(clean).length) slots.push(clean);
        }
      });
    }
    const isRoadmap = _isRoadmapCardJS(raw);
    const track = isRoadmap ? 'roadmap' : String(raw.track || '').trim();
    const lesson_day = isRoadmap ? _getRoadmapDayKeyJS(raw) : '';
    const steps_done = _normalizeStepsDoneJS(raw.steps_done !== undefined ? raw.steps_done : raw.steps_done_json);
    return {
      tag: String(raw.tag || '').trim(),
      card_type,
      situation_vi: String(raw.situation_vi || '').trim(),
      chunk_en: String(raw.chunk_en || '').trim(),
      visual_cue: String(raw.visual_cue || '').trim(),
      phonetic_alert: String(raw.phonetic_alert || '').trim(),
      keywords,
      slots,
      track,
      lesson_day,
      steps_done,
      is_roadmap: isRoadmap,
    };
  }

  function _normalizeStepsDoneJS(rawVal) {
    let src = rawVal;
    if (typeof src === 'string') {
      try { src = JSON.parse(src); } catch (_) { src = []; }
    }
    if (!Array.isArray(src)) return [];
    const seen = new Set(src.map((x) => String(x || '').trim().toUpperCase()));
    return ['A', 'B', 'C'].filter((s) => seen.has(s));
  }

  function _sanitizeEnglishCardForPersist(raw) {
    if (!raw || typeof raw !== 'object') return raw;
    const out = {};
    Object.keys(raw).forEach((k) => {
      if (String(k).startsWith('_') || _AUDIO_KEY_RE.test(String(k))) return;
      if (k === 'keywords_json' || k === 'slots_json' || k === 'steps_done_json') return;
      out[k] = raw[k];
    });
    const ext = _normalizeEnglishCardExtendedJS(raw);
    return { ...out, ...ext };
  }

  function _refreshDerivedFields(snap) {
    if (!snap || typeof snap !== 'object') return snap;
    const reps = snap.repair_cases || [];
    reps.forEach((r) => {
      if (!r || typeof r !== 'object') return;
      r.cold_check_raw = String(r.cold_check_raw || '');
      r.cold_check_json = resolveColdCheckRows(r.cold_check_json, r.cold_check_raw);
      r.repair_blocks_json = convertLegacyStepsToBlocks(r, r.steps);
    });
    const knws = snap.knowledge_items || [];
    const plcs = snap.plc_notes || [];
    const nets = snap.network_notes || [];
    const all = [...reps, ...knws, ...plcs, ...nets];
    const stCounts = { mastered: 0, review: 0, researching: 0, unclassified: 0 };
    all.forEach((r) => {
      const sc = r.status_code || 'unclassified';
      stCounts[sc] = (stCounts[sc] || 0) + 1;
    });
    const catCounts = {};
    reps.forEach((r) => { catCounts[r.device_category] = (catCounts[r.device_category] || 0) + 1; });
    const grpCounts = {};
    knws.forEach((k) => { grpCounts[k.source_group] = (grpCounts[k.source_group] || 0) + 1; });

    const compMap = {};
    const faultMap = {};
    reps.forEach((r) => {
      (r.component_tags || []).forEach((t) => {
        if (!compMap[t]) compMap[t] = { tag: t, repair_count: 0, knowledge_count: 0, total: 0 };
        compMap[t].repair_count += 1;
        compMap[t].total += 1;
      });
      (r.fault_codes || []).forEach((f) => {
        if (!faultMap[f]) faultMap[f] = { tag: f, repair_count: 0, knowledge_count: 0, total: 0 };
        faultMap[f].repair_count += 1;
        faultMap[f].total += 1;
      });
    });
    knws.forEach((k) => {
      (k.component_tags || []).forEach((t) => {
        if (!compMap[t]) compMap[t] = { tag: t, repair_count: 0, knowledge_count: 0, total: 0 };
        compMap[t].knowledge_count += 1;
        compMap[t].total += 1;
      });
    });

    snap.metadata = {
      ...(snap.metadata || {}),
      total_records: all.length,
      total_repair_cases: reps.length,
      total_knowledge_items: knws.length,
      total_plc_notes: plcs.length,
      total_network_notes: nets.length,
      status_counts: stCounts,
      category_counts: catCounts,
      source_group_counts: grpCounts,
      generated_at: utcNowIso(),
    };
    snap.tags_dictionary = {
      component_tags: Object.values(compMap).sort((a, b) => b.total - a.total || a.tag.localeCompare(b.tag)),
      fault_codes: Object.values(faultMap).sort((a, b) => b.total - a.total || a.tag.localeCompare(b.tag)),
    };
    snap.english_cards = (snap.english_cards || []).map((c) => _sanitizeEnglishCardForPersist(c));
    snap.srs_counts = _computeSrsCounts(snap.english_cards || []);
    snap.english_streak = _computeStreakSummary(snap.english_streak_logs || []);

    const cards = snap.english_cards || [];
    snap.english_vocab = cards.map((c, i) => ({
      id: c.id || `EV-${i + 1}`,
      term_or_chunk: c.term,
      pronunciation: c.ipa || '',
      category: c.category || 'PLC & Tự động hóa',
      meaning_vi: c.meaning_vi || '',
      example_en: c.example_en || '',
      example_vi: c.example_vi || '',
      source_ref: c.linked_record_id || '',
      status_code: c.srs_stage === 'mastered' ? 'mastered' : (c.srs_stage === 'new' ? 'researching' : 'review'),
    }));
    snap.en_vocabulary = cards.map((c, i) => ({
      id: i + 1,
      card_id: c.id,
      vi_term: c.meaning_vi || '',
      en_term: c.term || '',
      category: c.category || 'TECH',
      example_vi: c.example_vi || '',
      example_en: c.example_en || '',
      source_ref: c.linked_record_id || '',
      rating: c.srs_stage === 'mastered' ? 'mastered' : (c.srs_stage === 'new' ? 'researching' : 'review'),
    }));
    return snap;
  }

  function _bootstrapPayloadFromSnap(snap) {
    _refreshDerivedFields(snap);
    const aiCfg = getAiConfig();
    const syncCfg = getSyncConfig();
    return {
      ...snap,
      has_gemini_key: Boolean(aiCfg.gemini_api_key),
      gemini_model: aiCfg.gemini_model || 'gemini-3.5-flash-lite',
      cloud_sync: {
        has_token: Boolean(syncCfg.github_token),
        gist_id: syncCfg.gist_id || '',
        auto_sync: syncCfg.auto_sync !== false,
        last_sync_at: syncCfg.last_sync_at || '',
        last_sync_status: syncCfg.last_sync_status || '',
      },
    };
  }

  async function _fetchInitialSeed() {
    for (const url of SEED_URL_CANDIDATES) {
      try {
        const res = await _nativeFetch(url, { cache: 'no-cache' });
        if (!res.ok) continue;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (!ct.includes('json') && !url.endsWith('.json')) continue;
        const parsed = await res.json();
        if (parsed && Array.isArray(parsed.repair_cases)) return parsed;
      } catch (_) { /* next candidate */ }
    }
    return {
      schema_version: 2,
      exported_at: utcNowIso(),
      repair_cases: [],
      knowledge_items: [],
      plc_notes: [],
      network_notes: [],
      english_cards: [],
      english_combat_drills: [],
      english_quizzes: [],
      english_streak_logs: [],
      scratchpads: {
        mrl: { workspace: 'mrl', content: '', images_json: [], font_mode: 'sans', updated_at: '' },
        plc: { workspace: 'plc', content: '', images_json: [], font_mode: 'sans', updated_at: '' },
        network: { workspace: 'network', content: '', images_json: [], font_mode: 'sans', updated_at: '' },
        english: { workspace: 'english', content: '', images_json: [], font_mode: 'sans', updated_at: '' },
      },
      review_progress: {},
      workspace_categories: {},
      en_glossary: [],
      translation_cache: { vi2en: {}, en2vi: {} },
      tombstones: {},
    };
  }

  function _mergeTranslationMaps(target, incoming) {
    const out = {
      vi2en: { ...(target?.vi2en || {}) },
      en2vi: { ...(target?.en2vi || {}) },
    };
    if (incoming && typeof incoming === 'object') {
      Object.entries(incoming.vi2en || {}).forEach(([k, v]) => {
        if (k && v && !out.vi2en[k]) out.vi2en[k] = v;
      });
      Object.entries(incoming.en2vi || {}).forEach(([k, v]) => {
        if (k && v && !out.en2vi[k]) out.en2vi[k] = v;
      });
    }
    return out;
  }

  async function ensureLocalSnapshot() {
    if (_snapshot) return _snapshot;
    let stored = await _idbGet('snapshot');
    if (!stored || !Array.isArray(stored.repair_cases)) {
      stored = await _fetchInitialSeed();
      _refreshDerivedFields(stored);
      await _idbSet('snapshot', stored);
    } else {
      const needGlossary = !Array.isArray(stored.en_glossary) || stored.en_glossary.length === 0;
      const needTrans = !stored.translation_cache || Object.keys(stored.translation_cache.vi2en || {}).length === 0;
      if (needGlossary || needTrans) {
        const seed = await _fetchInitialSeed();
        if (needGlossary && Array.isArray(seed.en_glossary) && seed.en_glossary.length) {
          stored.en_glossary = seed.en_glossary;
        }
        if (seed.translation_cache) {
          stored.translation_cache = _mergeTranslationMaps(stored.translation_cache, seed.translation_cache);
        }
        _refreshDerivedFields(stored);
        await _idbSet('snapshot', stored);
      } else {
        _refreshDerivedFields(stored);
      }
    }
    _snapshot = stored;
    return _snapshot;
  }

  async function saveLocalSnapshot(snap, scheduleSync = true) {
    snap.exported_at = utcNowIso();
    _refreshDerivedFields(snap);
    _snapshot = snap;
    await _idbSet('snapshot', snap);
    if (scheduleSync) {
      if (_mode === 'offline') _setUnsyncedFlag(true);
      scheduleAutoPush();
    }
    return snap;
  }

  // -------------------------------------------------------------------------
  // Image / Camera Compressor (works directly on Mobile Back Camera)
  // -------------------------------------------------------------------------
  async function _fileToCompressedDataUrl(file) {
    if (!file) return '';
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const rawUrl = String(reader.result || '');
        if (!rawUrl.startsWith('data:image/')) {
          resolve(rawUrl);
          return;
        }
        const img = new Image();
        img.onload = () => {
          const maxDim = 1280;
          let w = img.naturalWidth || img.width || 800;
          let h = img.naturalHeight || img.height || 600;
          if (w > maxDim || h > maxDim) {
            const ratio = Math.min(maxDim / w, maxDim / h);
            w = Math.max(1, Math.round(w * ratio));
            h = Math.max(1, Math.round(h * ratio));
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          try {
            resolve(canvas.toDataURL('image/jpeg', 0.78));
          } catch (_) {
            resolve(rawUrl);
          }
        };
        img.onerror = () => resolve(rawUrl);
        img.src = rawUrl;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  }

  // -------------------------------------------------------------------------
  // AI Config & Gemini/Vertex Client (Direct Browser Offline Fallback)
  // -------------------------------------------------------------------------
  const GEMINI_FALLBACK_MODELS = [
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-3.5-flash-lite',
    'gemini-flash-lite-latest',
    'gemini-3.1-flash-lite',
    'gemini-3.8-flash',
  ];
  const _AQ_ENDPOINT_CACHE_MAP = new Map();
  const _AQ_SESSION_STORAGE_KEY = 'mrl_aq_endpoint_cache_v1';

  function _sanitizeGeminiKeyJS(rawKey) {
    return String(rawKey || '').replace(/[\s\r\n]+/g, '');
  }

  function _validateGeminiKeyJS(key) {
    const low = String(key || '').toLowerCase();
    if (/^(ghp_|github_pat_|gho_|ghs_|ghu_)/.test(low)) {
      return 'HTTP 400: Bạn đang dán nhầm GitHub Token (ghp_/github_pat_...) vào ô Gemini API Key. Vui lòng lấy đúng khóa AIzaSy... hoặc AQ.... tại aistudio.google.com/api-keys.';
    }
    return '';
  }

  function _aqKeySig(key) {
    const s = String(key || '');
    return `${s.slice(0, 8)}:${s.slice(-4)}:${s.length}`;
  }

  function _getCachedAqEndpointIdx(key) {
    const sig = _aqKeySig(key);
    if (_AQ_ENDPOINT_CACHE_MAP.has(sig)) return _AQ_ENDPOINT_CACHE_MAP.get(sig);
    try {
      const raw = sessionStorage.getItem(_AQ_SESSION_STORAGE_KEY);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj[sig] === 'number') {
          _AQ_ENDPOINT_CACHE_MAP.set(sig, obj[sig]);
          return obj[sig];
        }
      }
    } catch (_) { /* ignore */ }
    return null;
  }

  function _setCachedAqEndpointIdx(key, epIdx) {
    const sig = _aqKeySig(key);
    _AQ_ENDPOINT_CACHE_MAP.set(sig, epIdx);
    try {
      const raw = sessionStorage.getItem(_AQ_SESSION_STORAGE_KEY);
      const obj = raw ? JSON.parse(raw) : {};
      obj[sig] = epIdx;
      sessionStorage.setItem(_AQ_SESSION_STORAGE_KEY, JSON.stringify(obj));
    } catch (_) { /* ignore */ }
  }

  function _clearCachedAqEndpointIdx(key) {
    const sig = _aqKeySig(key);
    _AQ_ENDPOINT_CACHE_MAP.delete(sig);
    try {
      const raw = sessionStorage.getItem(_AQ_SESSION_STORAGE_KEY);
      if (raw) {
        const obj = JSON.parse(raw);
        delete obj[sig];
        sessionStorage.setItem(_AQ_SESSION_STORAGE_KEY, JSON.stringify(obj));
      }
    } catch (_) { /* ignore */ }
  }

  function getAiConfig() {
    try {
      const raw = localStorage.getItem(AI_CFG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            gemini_api_key: _sanitizeGeminiKeyJS(parsed.gemini_api_key || ''),
            gemini_model: String(parsed.gemini_model || 'gemini-3.5-flash-lite').trim() || 'gemini-3.5-flash-lite',
          };
        }
      }
    } catch (_) { /* ignore */ }
    return { gemini_api_key: '', gemini_model: 'gemini-3.5-flash-lite' };
  }

  function saveAiConfig(key, model) {
    const prev = getAiConfig();
    const rawTrim = String(key || '').trim();
    const nextKey = rawTrim === '__KEEP__' ? _sanitizeGeminiKeyJS(prev.gemini_api_key || '') : _sanitizeGeminiKeyJS(rawTrim);
    const nextModel = String(model || prev.gemini_model || 'gemini-3.5-flash-lite').trim() || 'gemini-3.5-flash-lite';
    if (rawTrim !== '__KEEP__' && nextKey) _clearCachedAqEndpointIdx(nextKey);
    try { localStorage.setItem(AI_CFG_KEY, JSON.stringify({ gemini_api_key: nextKey, gemini_model: nextModel })); } catch (_) {}
    return { gemini_api_key: nextKey, gemini_model: nextModel };
  }

  function _formatGeminiHttpErrorJS(status, rawText) {
    let detail = '';
    try {
      const obj = JSON.parse(rawText || '{}');
      detail = String(obj?.error?.message || obj?.error?.status || obj?.message || '').trim();
    } catch (_) {
      detail = '';
    }
    if (!detail) detail = String(rawText || '').replace(/\s+/g, ' ').trim();
    detail = detail.slice(0, 260);
    if (detail) return `HTTP ${status}: ${detail}`;
    if (status === 429) return 'HTTP 429: Quá giới hạn miễn phí';
    if (status === 404) return 'HTTP 404: Model not found';
    if (status === 503) return 'HTTP 503: Model đang quá tải tạm thời';
    return `HTTP ${status}`;
  }

  function _extractJsonBlockJS(rawText) {
    let txt = String(rawText || '').trim();
    if (!txt) return null;
    const fenced = txt.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenced) txt = fenced[1].trim();
    try {
      return JSON.parse(txt);
    } catch (_) {
      const m = txt.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
      if (m) {
        try { return JSON.parse(m[1]); } catch (_2) { return null; }
      }
    }
    return null;
  }

  function _buildGeminiEndpointsJS(encModel, key) {
    if (key.startsWith('AQ.')) {
      const qKey = encodeURIComponent(key);
      return [
        {
          idx: 0,
          name: 'Vertex AI v1',
          url: `https://aiplatform.googleapis.com/v1/publishers/google/models/${encModel}:generateContent?key=${qKey}`,
          headers: { 'Content-Type': 'application/json' },
        },
        {
          idx: 1,
          name: 'Vertex AI v1beta1',
          url: `https://aiplatform.googleapis.com/v1beta1/publishers/google/models/${encModel}:generateContent?key=${qKey}`,
          headers: { 'Content-Type': 'application/json' },
        },
        {
          idx: 2,
          name: 'AI Studio (Header)',
          url: `https://generativelanguage.googleapis.com/v1beta/models/${encModel}:generateContent`,
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        },
        {
          idx: 3,
          name: 'AI Studio (?key=)',
          url: `https://generativelanguage.googleapis.com/v1beta/models/${encModel}:generateContent?key=${qKey}`,
          headers: { 'Content-Type': 'application/json' },
        },
      ];
    }
    return [
      {
        idx: 2,
        name: 'AI Studio (Header)',
        url: `https://generativelanguage.googleapis.com/v1beta/models/${encModel}:generateContent`,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      },
    ];
  }

  async function _callGeminiJsonDetailedDirect(promptText, overrideKey = '', overrideModel = '') {
    const cfg = getAiConfig();
    const rawTrim = String(overrideKey || '').trim();
    const rawOv = rawTrim === '__KEEP__' ? '__KEEP__' : _sanitizeGeminiKeyJS(rawTrim);
    const key = (rawOv && rawOv !== '__KEEP__') ? rawOv : _sanitizeGeminiKeyJS(cfg.gemini_api_key || '');
    const reqModel = String(overrideModel || cfg.gemini_model || 'gemini-3.5-flash-lite').trim() || 'gemini-3.5-flash-lite';
    if (!key) return { data: null, error: 'Chưa cấu hình Gemini API Key', model: reqModel, endpoint: '', http_status: 0 };
    const badMsg = _validateGeminiKeyJS(key);
    if (badMsg) return { data: null, error: badMsg, model: reqModel, endpoint: '', http_status: 400 };
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return { data: null, error: 'Thiết bị đang ngoại tuyến (Mất kết nối mạng)', model: reqModel, endpoint: '', http_status: 0 };
    }

    const payloadBody = JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: promptText }] }],
      generationConfig: { temperature: 0.35, responseMimeType: 'application/json' },
    });
    const modelsToTry = [reqModel, ...GEMINI_FALLBACK_MODELS.filter((m) => m !== reqModel)];
    const isAq = key.startsWith('AQ.');
    const cachedEpIdx = isAq ? _getCachedAqEndpointIdx(key) : null;

    let lastError = '';
    let lastStatus = 0;
    let lastEp = isAq ? 'Vertex AI v1' : 'AI Studio (Header)';
    let fallbackError = '';
    let fallbackStatus = 0;
    let fallbackEp = lastEp;
    let timeoutRetried = false;
    const disabledEpIndices = new Set();

    for (let idx = 0; idx < modelsToTry.length;) {
      const mName = modelsToTry[idx];
      idx += 1;
      const encModel = encodeURIComponent(mName);
      const endpoints = _buildGeminiEndpointsJS(encModel, key);
      if (isAq && cachedEpIdx !== null) {
        endpoints.sort((a, b) => ((a.idx === cachedEpIdx ? 0 : 1) - (b.idx === cachedEpIdx ? 0 : 1)) || (a.idx - b.idx));
      }

      let sawModelFallbackHttp = false;
      for (let ei = 0; ei < endpoints.length; ei++) {
        const ep = endpoints[ei];
        if (disabledEpIndices.has(ep.idx)) continue;
        lastEp = ep.name;

        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (_) {} }, 18000) : null;
        try {
          const fetchOpts = { method: 'POST', headers: ep.headers, body: payloadBody };
          if (ctrl) fetchOpts.signal = ctrl.signal;
          const res = await _nativeFetch(ep.url, fetchOpts);
          if (res.ok) {
            const json = await res.json();
            const parts = json?.candidates?.[0]?.content?.parts || [];
            const txt = parts.map((p) => String(p?.text || '')).join('');
            const parsed = _extractJsonBlockJS(txt);
            if (isAq) _setCachedAqEndpointIdx(key, ep.idx);
            if (parsed !== null) {
              return { data: parsed, error: '', model: mName, endpoint: ep.name, http_status: 200 };
            }
            return { data: null, error: 'HTTP 200: AI trả về dữ liệu không đúng định dạng JSON', model: mName, endpoint: ep.name, http_status: 200 };
          }

          const errRaw = await res.text().catch(() => '');
          const epErr = _formatGeminiHttpErrorJS(res.status, errRaw);
          const lowRaw = errRaw.toLowerCase();
          const isDisabledEp = isAq && (ep.idx === 0 || ep.idx === 1) && (lowRaw.includes('has not been used in project') || lowRaw.includes('is disabled'));
          if (isDisabledEp) {
            disabledEpIndices.add(ep.idx);
            if (!fallbackError) {
              fallbackError = epErr;
              fallbackStatus = res.status;
              fallbackEp = ep.name;
            }
            if (ep.idx === cachedEpIdx) _clearCachedAqEndpointIdx(key);
            continue;
          }

          lastError = epErr;
          lastStatus = res.status;
          lastEp = ep.name;
          if (res.status === 404 || res.status === 503) {
            sawModelFallbackHttp = true;
            continue;
          }
          if (isAq && (res.status === 400 || res.status === 401 || res.status === 403)) {
            if (ep.idx === cachedEpIdx) _clearCachedAqEndpointIdx(key);
            continue;
          }
          return { data: null, error: lastError, model: mName, endpoint: lastEp, http_status: lastStatus };
        } catch (err) {
          if (err && err.name === 'AbortError') {
            lastError = `HTTP 504: Timeout (18s) khi gọi model ${mName} (${ep.name})`;
            lastStatus = 504;
            lastEp = ep.name;
            if (isAq && ei < endpoints.length - 1) continue;
            const liteIdx = modelsToTry.indexOf('gemini-3.5-flash-lite');
            if (!timeoutRetried && liteIdx >= idx) {
              timeoutRetried = true;
              idx = liteIdx;
              sawModelFallbackHttp = true;
              break;
            }
            return { data: null, error: lastError, model: mName, endpoint: lastEp, http_status: 504 };
          }
          lastError = `Lỗi kết nối mạng tới ${ep.name} (${err?.message || 'Network/CORS error'})`;
          lastStatus = 0;
          lastEp = ep.name;
          if (isAq && ei < endpoints.length - 1) continue;
          return { data: null, error: lastError, model: mName, endpoint: lastEp, http_status: 0 };
        } finally {
          if (timer !== null) clearTimeout(timer);
        }
      }

      if (!sawModelFallbackHttp) {
        if (lastError) return { data: null, error: lastError, model: mName, endpoint: lastEp, http_status: lastStatus };
        if (fallbackError) return { data: null, error: fallbackError, model: mName, endpoint: fallbackEp, http_status: fallbackStatus };
      }
    }

    const finalErr = lastError || fallbackError || 'Không thể kết nối AI';
    const finalStatus = lastStatus || fallbackStatus;
    const finalEp = lastError ? lastEp : fallbackEp;
    return { data: null, error: finalErr, model: modelsToTry[modelsToTry.length - 1], endpoint: finalEp, http_status: finalStatus };
  }

  async function _callGeminiJsonDirect(promptText, overrideKey = '', errBox = null, overrideModel = '') {
    const out = await _callGeminiJsonDetailedDirect(promptText, overrideKey, overrideModel);
    if (errBox && typeof errBox === 'object') {
      errBox.error = out.error || '';
      errBox.model = out.model || '';
      errBox.endpoint = out.endpoint || '';
      errBox.http_status = out.http_status || 0;
    }
    return out.data;
  }

  // -------------------------------------------------------------------------
  // Flashcard Hybrid Grader (Offline Rubric + Direct-Gemini 2-Tier Parity)
  // -------------------------------------------------------------------------
  const _FC_SYNONYM_GROUPS = [
    ['vo han', 'vo thoi han', 'lien tuc', 'khong dung', 'lap vo tan', 'lap lien tuc', 'vong lap vo han'],
    ['ngat', 'dung', 'cat', 'interrupt', 'stop', 'trip'],
    ['chap', 'ngan mach', 'thong mach', 'noi tat', 'short', 'short circuit'],
    ['dut', 'ho mach', 'mat ket noi', 'open circuit', 'mat tin hieu'],
    ['bien tan', 'vfd', 'inverter', 'drive'],
    ['dien tro dau cuoi', 'dien tro 120', '120 ohm', '120ohm', 'termination resistor', 'tro 120'],
    ['vong quet', 'scan cycle', 'chu ky quet', 'chu trinh quet'],
    ['khoi ham', 'function block', 'fb'],
    ['khoi to chuc', 'organization block', 'ob'],
    ['vung nho', 'data block', 'db', 'bo nho'],
    ['nguon', 'cap nguon', 'dien ap', 'power', 'supply', 'dc bus'],
    ['qua dong', 'overcurrent', 'oc'],
    ['qua ap', 'overvoltage', 'ov'],
    ['thap ap', 'undervoltage', 'uv'],
    ['qua tai', 'overload', 'ol'],
    ['tu tren xuong duoi', 'tren xuong duoi', 'tuan tu', 'tu trai sang phai', 'theo thu tu'],
    ['cach ly', 'quang', 'opto', 'optocoupler', 'isolation'],
    ['xung kich', 'gate', 'gate drive', 'kich gate'],
    ['nhieu', 'emi', 'chong nhieu', 'stp', 'noi mass', 'tiep dia', 'shield'],
    ['khoi tao', 'init', 'startup', 'ob100'],
    ['ngat chu ky', 'cyclic interrupt', 'ob30', 'ob35', 'thoi gian lay mau', 'sampling time'],
    ['loi phan cung', 'loi rack', 'loi module', 'ob86', 'ob82', 'diagnostic'],
    ['dau vao', 'input'],
    ['dau ra', 'output'],
    ['rs485', 'rs-485'],
    ['s7-1200', 's7 1200', 's71200'],
    ['s7-1500', 's7 1500', 's71500'],
    ['canopen', 'can open'],
    ['canbus', 'can bus'],
  ];

  const _FC_STOPWORDS = new Set([
    'va', 'hoac', 'cua', 'la', 'de', 'khi', 'neu', 'thi', 'se', 'duoc', 'bi', 'co',
    'khong', 'cac', 'nhung', 'mot', 'trong', 'tren', 'duoi', 'tai', 'voi', 'cho', 'tu',
    'sang', 'vao', 'ra', 'rat', 'can', 'phai', 'nen', 'nay', 'do', 'thuong', 'hay',
    'dang', 'da', 'lam', 'gay', 'giup', 'dung', 'bang', 'theo', 've', 'nhu', 'ma',
    'boi', 'vi', 'moi', 'tung', 'nhieu', 'it', 'qua', 'lai', 'xong', 'con', 'su',
    'the', 'and', 'for', 'with', 'from', 'that', 'this', 'into', 'onto', 'are', 'is',
    'nguyen', 'nhan', 'xu', 'ly', 'cach', 'muc', 'buoc', 'note',
  ]);

  const _FC_TECH_TOKEN_RE = /(?:\b0x[0-9A-Fa-f]+(?::[0-9A-Fa-f]+)?\b|\b(?:OB|FB|FC|DB|UDT)\d*\b|\b(?:NORM_X|SCALE_X|S7-\d+|RS-?485|RS-?232|CANopen|CANbus|EtherCAT|PROFINET|PROFIBUS|Modbus|IGBT|MOSFET|SMPS|VFD|HMI|PLC|CPU|PID|PWM|SCL|LAD|FBD|PDO|SDO|ESI|WKC|SAFE-OP|PRE-OP)\b|\b[A-Z]\d{3,}[A-Z0-9/-]*\b|\b(?:oPE|oL|oC|oV|uV|EF)\d*\b|\b\d+(?:\.\d+)?(?:\s*[-~]\s*\d+(?:\.\d+)?)?\s*(?:ms|us|Hz|kHz|mA|VDC|VAC|kW|Ω|ohm|kΩ|uF|nF|kbps|Mbps|bps|bar)\b)/gi;

  function _fcStripAccents(text) {
    return String(text || '')
      .replace(/[đĐ]/g, 'd')
      .replace(/[Ωω]/g, ' ohm ')
      .replace(/[μµ]/g, 'u')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9_.\-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function _fcEscapeRe(str) {
    return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function _fcComputeRating(overallScore, hasCriticalError = false) {
    if (hasCriticalError || overallScore < 60) return 'forgot';
    if (overallScore < 85) return 'fuzzy';
    return 'solid';
  }

  function _fcExtractRubricConcepts(referenceAnswer) {
    const raw = String(referenceAnswer || '').trim();
    if (!raw) return [];
    const concepts = [];
    const seenNorm = new Set();

    const addConcept = (label) => {
      const clean = String(label || '')
        .replace(/\s+/g, ' ')
        .replace(/^[\s.,;:!?•\-*]+|[\s.,;:!?•\-*]+$/g, '');
      if (!clean || clean.length < 2) return;
      const norm = _fcStripAccents(clean);
      if (!norm || seenNorm.has(norm)) return;
      const words = norm.split(' ').filter((w) => !_FC_STOPWORDS.has(w));
      if (!words.length && norm.length < 2) return;
      seenNorm.add(norm);
      concepts.push(clean);
    };

    const reTok = new RegExp(_FC_TECH_TOKEN_RE.source, 'gi');
    let m;
    while ((m = reTok.exec(raw)) !== null) {
      const tok = m[0].trim();
      if (tok.length >= 2) addConcept(tok);
      if (concepts.length >= 3) break;
    }

    const clauses = raw.split(/[\n.;,()→]|->|\s+:\s+|:\s+/);
    for (const cl of clauses) {
      if (concepts.length >= 6) break;
      const cleaned = cl
        .replace(/^\s*(?:\d+[\.\)]\s+|[•\-*]\s+|nguyên\s+nhân\s*:|xử\s+lý\s*:|note\s*:)\s*/i, '')
        .trim();
      if (!cleaned) continue;
      const rawWords = cleaned.split(/\s+/);
      while (rawWords.length && _FC_STOPWORDS.has(_fcStripAccents(rawWords[0]))) rawWords.shift();
      while (rawWords.length && _FC_STOPWORDS.has(_fcStripAccents(rawWords[rawWords.length - 1]))) rawWords.pop();
      if (!rawWords.length) continue;

      const nonCodeWords = rawWords.filter((w) => !seenNorm.has(_fcStripAccents(w)));
      if (nonCodeWords.length < rawWords.length && nonCodeWords.length <= 1) continue;

      const joined = rawWords.join(' ');
      if (rawWords.length <= 6 && joined.length <= 38) {
        const candNorm = _fcStripAccents(joined);
        if (!seenNorm.has(candNorm) && !(rawWords.length === 1 && _FC_STOPWORDS.has(candNorm))) {
          addConcept(joined);
        }
      } else {
        const step = 4;
        for (let i = 0; i < rawWords.length; i += step) {
          if (concepts.length >= 6) break;
          const chunkWords = rawWords.slice(i, i + step);
          while (chunkWords.length && _FC_STOPWORDS.has(_fcStripAccents(chunkWords[0]))) chunkWords.shift();
          while (chunkWords.length && _FC_STOPWORDS.has(_fcStripAccents(chunkWords[chunkWords.length - 1]))) chunkWords.pop();
          if (chunkWords.length >= 2) {
            addConcept(chunkWords.join(' ').slice(0, 38).trim());
          }
        }
      }
    }

    if (concepts.length < 3) {
      const allWords = raw.split(/\s+/).map((w) => w.replace(/^[.,;:!?()[\]{}"']+|[.,;:!?()[\]{}"']+$/g, ''));
      const meaningful = allWords.filter((w) => w.length >= 2 && !_FC_STOPWORDS.has(_fcStripAccents(w)));
      for (let i = 0; i < meaningful.length; i += 2) {
        if (concepts.length >= 4) break;
        addConcept(meaningful.slice(i, i + 2).join(' '));
      }
    }

    return concepts.slice(0, 6);
  }

  function _fcPhraseInText(phraseNorm, textNorm) {
    if (!phraseNorm || !textNorm) return false;
    if (phraseNorm.length <= 6 || (!phraseNorm.includes(' ') && /[0-9]/.test(phraseNorm))) {
      const pat = new RegExp(`(?<![a-z0-9])${_fcEscapeRe(phraseNorm)}(?![a-z0-9])`);
      return pat.test(textNorm);
    }
    return textNorm.includes(phraseNorm);
  }

  function _fcMatchConcept(concept, userNorm) {
    const cNorm = _fcStripAccents(concept);
    if (!cNorm || !userNorm) return false;
    if (_fcPhraseInText(cNorm, userNorm)) return true;
    if (cNorm.includes('-') && _fcPhraseInText(cNorm.replace(/-/g, ''), userNorm.replace(/-/g, ''))) return true;

    for (const grp of _FC_SYNONYM_GROUPS) {
      if (grp.some((p) => _fcPhraseInText(p, cNorm)) && grp.some((p) => _fcPhraseInText(p, userNorm))) {
        return true;
      }
    }

    const cWords = cNorm.split(' ').filter((w) => w.length >= 2 && !_FC_STOPWORDS.has(w));
    if (cWords.length >= 2) {
      let hits = 0;
      for (const w of cWords) {
        if (_fcPhraseInText(w, userNorm)) {
          hits += 1;
          continue;
        }
        const synHit = _FC_SYNONYM_GROUPS.some((grp) => grp.includes(w) && grp.some((p) => _fcPhraseInText(p, userNorm)));
        if (synHit) hits += 1;
      }
      if (hits / cWords.length >= 0.65) return true;
    }

    return false;
  }

  function evaluateFlashcardOfflineJS(referenceAnswer, userAnswer) {
    const concepts = _fcExtractRubricConcepts(referenceAnswer);
    const userNorm = _fcStripAccents(userAnswer);
    const rubric = [];
    const matched = [];
    const missing = [];

    concepts.forEach((c) => {
      const hit = Boolean(userNorm) && _fcMatchConcept(c, userNorm);
      rubric.push({ label: c, hit });
      if (hit) matched.push(c);
      else missing.push(c);
    });

    const total = rubric.length;
    const noteScore = total > 0 ? Math.round((matched.length / total) * 100) : (userNorm ? 100 : 0);
    const rating = _fcComputeRating(noteScore, false);
    let verdict = 'Bạn chưa nhập câu trả lời — hãy gõ nhanh ý chính rồi bấm Chấm lại.';
    if (userNorm) {
      if (noteScore >= 85) verdict = `Khớp rất tốt ${matched.length}/${total} ý lõi trong bài gốc (Offline Rubric).`;
      else if (noteScore >= 60) verdict = `Đã nắm ${matched.length}/${total} ý chính — cần bổ sung thêm ${missing.length} ý còn thiếu.`;
      else verdict = `Mới khớp ${matched.length}/${total} ý lõi — nên xem lại bài gốc hoặc chấm 2 tầng AI.`;
    }

    return {
      engine: 'offline',
      note_match_score: noteScore,
      tech_accuracy_score: null,
      overall_score: noteScore,
      has_critical_tech_error: false,
      suggested_rating: rating,
      verdict,
      matched_points: matched,
      missing_vs_note: missing,
      tech_corrections: [],
      interview_supplement: '',
      rubric_concepts: rubric,
    };
  }

  function _buildFlashcardGeminiPromptJS(payload) {
    return (
      'You are a Senior Industrial Automation & Electronics Engineer (Siemens TIA Portal S7-1200/1500, VFD/IGBT/PCBA repair, Modbus/Profinet/CANopen/EtherCAT).\n' +
      'Evaluate the learner\'s Vietnamese/English technical recall answer on TWO INDEPENDENT TIERS:\n' +
      '1. note_match_score (0-100): How well the user\'s answer matches the key points of reference_answer (their personal note), including minor typos/phrasing differences.\n' +
      '2. tech_accuracy_score (0-100): Objective real-world industrial engineering accuracy (even if the personal note is brief/incomplete, recognize valid engineering facts and strictly flag real technical misconceptions).\n' +
      'Rules:\n' +
      '- Set has_critical_tech_error=true ONLY if the user states a dangerous/wrong engineering fact.\n' +
      '- suggested_rating MUST follow: "forgot" if has_critical_tech_error or overall_score < 60; "fuzzy" if 60 <= overall_score < 85; "solid" if overall_score >= 85.\n' +
      '- Return ONLY valid JSON (Vietnamese text):\n' +
      '{\n' +
      '  "note_match_score": 0,\n' +
      '  "tech_accuracy_score": 0,\n' +
      '  "overall_score": 0,\n' +
      '  "has_critical_tech_error": false,\n' +
      '  "suggested_rating": "forgot|fuzzy|solid",\n' +
      '  "verdict": "Nhận xét ngắn gọn 1 câu bằng tiếng Việt",\n' +
      '  "matched_points": ["Ý đã trả lời đúng 1"],\n' +
      '  "missing_vs_note": ["Ý thiếu so với ghi chú gốc hoặc lỗi diễn đạt/gõ nhầm"],\n' +
      '  "tech_corrections": ["Điểm chưa chuẩn về mặt kỹ thuật thực tế (để mảng rỗng [] nếu đã chuẩn)"],\n' +
      '  "interview_supplement": "1-2 câu kiến thức gốc/chuẩn phỏng vấn thực chiến nên bổ sung vào sổ tay (để trống nếu ghi chú đã đầy đủ)",\n' +
      '  "rubric_concepts": [{"label": "Cụm ý lõi 2-5 từ", "hit": true}]\n' +
      '}\n\n' +
      `Item Kind: ${payload.item_kind || ''} | ID: ${payload.item_id || ''}\n` +
      `Record Title: ${payload.record_title || ''}\n` +
      `Section Title: ${payload.section_title || ''}\n` +
      `Question:\n${payload.question || ''}\n\n` +
      `Personal Reference Note:\n${payload.reference_answer || ''}\n\n` +
      `User Answer:\n${payload.user_answer || ''}`
    );
  }

  function _normalizeGeminiFlashcardEval(aiOut, offlineRes) {
    const clamp = (v, defVal) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : defVal;
    };
    const noteSc = clamp(aiOut.note_match_score, offlineRes.note_match_score);
    const techSc = clamp(aiOut.tech_accuracy_score, noteSc);
    const hasCrit = Boolean(aiOut.has_critical_tech_error);
    let overall = clamp(aiOut.overall_score, Math.round(noteSc * 0.55 + techSc * 0.45));
    if (hasCrit && overall >= 60) overall = Math.min(overall, 55);
    const rating = _fcComputeRating(overall, hasCrit);
    const strArr = (v) => (Array.isArray(v) ? v.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 6) : []);
    let rubric = [];
    if (Array.isArray(aiOut.rubric_concepts)) {
      rubric = aiOut.rubric_concepts
        .filter((r) => r && String(r.label || '').trim())
        .slice(0, 6)
        .map((r) => ({ label: String(r.label).trim(), hit: Boolean(r.hit) }));
    }
    if (!rubric.length) rubric = offlineRes.rubric_concepts;

    return {
      engine: 'gemini',
      note_match_score: noteSc,
      tech_accuracy_score: techSc,
      overall_score: overall,
      has_critical_tech_error: hasCrit,
      suggested_rating: rating,
      verdict: String(aiOut.verdict || offlineRes.verdict).trim(),
      matched_points: strArr(aiOut.matched_points).length ? strArr(aiOut.matched_points) : offlineRes.matched_points,
      missing_vs_note: strArr(aiOut.missing_vs_note),
      tech_corrections: strArr(aiOut.tech_corrections),
      interview_supplement: String(aiOut.interview_supplement || '').trim(),
      rubric_concepts: rubric,
    };
  }

  function buildFlashcardFollowUpOfflineJS(itemKind, recordTitle, question, referenceAnswer) {
    const kind = String(itemKind || '').trim().toLowerCase();
    const title = String(recordTitle || 'thiết bị/khối này').trim();
    const refNorm = _fcStripAccents(referenceAnswer);

    if (kind === 'repair') {
      return {
        engine: 'offline',
        focus_tag: 'ĐO NGUỘI & CÔ LẬP LỖI',
        followup_question: `Khi sửa ca "${title}", trước khi đóng nguồn AC/DC bus, bạn đo nguội những điểm nào để cô lập lỗi và tránh nổ linh kiện thay mới?`,
        model_answer:
          '1. Đo diode/thông mạch 2 chiều trên cầu chỉnh lưu, DC bus (+)/(-) và 6 nhánh IGBT/MOSFET để loại trừ chập công suất.\n' +
          '2. Tháo/cách ly tải hoặc IC công suất, cấp nguồn nuôi thấp dòng (qua bóng đèn nối tiếp/nguồn giới hạn dòng) đo kiểm nguồn xung SMPS và xung kích Gate (+15V / -8V).\n' +
          '3. Kiểm tra lại điện trở Gate, optocoupler (như A3120) và mạch hồi tiếp dòng/áp trước khi lắp lại công suất.',
      };
    }
    if (kind === 'plc') {
      if (refNorm.includes('ob') || refNorm.includes('scan') || refNorm.includes('vong quet')) {
        return {
          engine: 'offline',
          focus_tag: 'SCAN CYCLE & AN TOÀN CPU',
          followup_question: `Trong "${title}", nếu thời gian xử lý tăng đột biến vượt Watchdog hoặc xảy ra lỗi phần cứng/I/O, CPU S7-1200/1500 phản ứng ra sao và cần xử lý thế nào để không dừng dây chuyền ngoài ý muốn?`,
          model_answer:
            '1. Nếu vượt chu kỳ Watchdog (mặc định ~150ms) hoặc mất module/rack mà không có OB lỗi tương ứng (như OB80, OB82, OB86), CPU sẽ chuyển sang STOP.\n' +
            '2. Cần tách tác vụ chu kỳ chuẩn sang Cyclic Interrupt (OB30) và cài các OB chẩn đoán/ngắt lỗi để ghi nhận cảnh báo an toàn.\n' +
            '3. Tránh vòng lặp WHILE/FOR không giới hạn bên trong OB1 hoặc FB chính để giữ scan cycle ổn định.',
        };
      }
      return {
        engine: 'offline',
        focus_tag: 'INSTANCE DB & BẢO TRÌ PLC',
        followup_question: `Với "${title}", khi gọi lại nhiều lần cho nhiều động cơ/trạm hoặc khi download sửa đổi logic online, cần chú ý gì về vùng nhớ/Instance DB để tránh xung đột dữ liệu?`,
        model_answer:
          '1. Mỗi đối tượng độc lập dùng FB phải gán Instance DB riêng (hoặc Multi-instance trong FB cha) để không bị ghi đè biến Static (Timer/Edge trigger).\n' +
          '2. Dùng FC cho hàm tính toán không nhớ (stateless) và đặt biến tạm trong Temp phải luôn gán giá trị trước khi đọc.\n' +
          '3. Tránh thay đổi cấu trúc giao diện (Interface/Static) của DB đang chạy nếu không muốn bị reinitialize giá trị vận hành.',
      };
    }
    if (kind === 'network') {
      return {
        engine: 'offline',
        focus_tag: 'CHẨN ĐOÁN NHIỄU & TIMEOUT',
        followup_question: `Khi triển khai "${title}" ngoài tủ điện công nghiệp nhiều biến tần, nếu xuất hiện rớt gói ngẫu nhiên (timeout/CRC error), bạn kiểm tra lớp vật lý và tham số theo thứ tự nào?`,
        model_answer:
          '1. Lớp vật lý: kiểm tra cáp bọc chống nhiễu STP nối mass 1 đầu, đúng cực tính A+/B- hoặc CAN_H/CAN_L (hoặc chiều IN/OUT của EtherCAT) và điện trở đầu cuối 120Ω ở đúng 2 đầu tuyến.\n' +
          '2. Tham số truyền thông: đối chiếu đồng bộ Baudrate, Parity/Stop bit, Node ID không trùng lặp và chu kỳ polling/watchdog.\n' +
          '3. Khoanh vùng nhiễu: tách cáp tín hiệu khỏi cáp động lực 3 pha biến tần tối thiểu 20-30cm và kiểm tra bộ đếm lỗi/working counter.',
      };
    }
    return {
      engine: 'offline',
      focus_tag: 'PHẢN BIỆN NGUYÊN LÝ',
      followup_question: `Trong chủ đề "${title}", nếu bỏ qua hoặc làm sai bước cốt lõi trong ghi chú thì hậu quả kỹ thuật trực tiếp trên mạch / hệ thống là gì?`,
      model_answer:
        '1. Xác định điểm lỗi phát sinh ở tầng nguồn, tầng điều khiển hay tầng cách ly/tín hiệu hồi tiếp.\n' +
        '2. Luôn đối chiếu thông số đo thực tế (điện áp DC/AC, dạng sóng, trở kháng) với ngưỡng datasheet trước khi cấp tải.\n' +
        '3. Ghi nhận nguyên nhân gốc rễ để không chỉ sửa phần ngọn (chết lặp lại linh kiện mới thay).',
    };
  }

  function _buildFlashcardFollowUpGeminiPromptJS(payload) {
    return (
      'You are a Senior Industrial Automation & Electronics Engineer interviewing a candidate.\n' +
      'Based on the flashcard below, generate ONE sharp follow-up interview question probing real-world failure modes, diagnostics, safety, or architecture, plus a concise 3-4 line model answer.\n' +
      'Return ONLY valid JSON in Vietnamese:\n' +
      '{\n' +
      '  "focus_tag": "SHORT UPPERCASE TOPIC TAG (2-4 WORDS)",\n' +
      '  "followup_question": "1 câu hỏi xoáy thực chiến sắc bén bằng tiếng Việt",\n' +
      '  "model_answer": "Đáp án chuẩn 3-4 dòng súc tích, đúng kỹ thuật công nghiệp"\n' +
      '}\n\n' +
      `Item Kind: ${payload.item_kind || ''} | Title: ${payload.record_title || ''}\n` +
      `Original Question: ${payload.question || ''}\n` +
      `Reference Note: ${payload.reference_answer || ''}\n` +
      `User Answer: ${payload.user_answer || ''}`
    );
  }

  // -------------------------------------------------------------------------
  // Offline / Hybrid Technical Translation Engine (parity with backend)
  // -------------------------------------------------------------------------
  function _getLocalTransCache() {
    try {
      const raw = localStorage.getItem(TRANS_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { vi2en: parsed.vi2en || {}, en2vi: parsed.en2vi || {} };
      }
    } catch (_) {}
    return { vi2en: {}, en2vi: {} };
  }

  function _saveLocalTransCache(dirKey, srcText, dstText) {
    if (!srcText || !dstText) return;
    try {
      const cur = _getLocalTransCache();
      cur[dirKey] = cur[dirKey] || {};
      cur[dirKey][srcText] = dstText;
      const keys = Object.keys(cur[dirKey]);
      if (keys.length > 600) {
        keys.slice(0, keys.length - 500).forEach((k) => { delete cur[dirKey][k]; });
      }
      localStorage.setItem(TRANS_CACHE_KEY, JSON.stringify(cur));
    } catch (_) {}
  }

  function _detectTextLang(text) {
    const clean = String(text || '').trim();
    if (!clean) return 'vi';
    if (/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(clean)) return 'vi';
    if (/\b(khong|duoc|chay|mach|nguon|vong|quet|cam|bien|thanh|ghi)\b/i.test(clean)) return 'vi';
    return 'en';
  }

  function _enVariants(enRaw) {
    const out = [];
    const raw = String(enRaw || '').trim();
    if (raw) out.push(raw);
    const noParen = raw.replace(/\s*[\(\[].*?[\)\]]/g, '').trim();
    if (noParen && noParen.length >= 4 && !out.includes(noParen)) out.push(noParen);
    const noDash = noParen.split(/\s*[—–]\s*/)[0].trim();
    if (noDash && noDash.length >= 4 && !out.includes(noDash)) out.push(noDash);
    noDash.split(/\s*\/\s*/).forEach((part) => {
      const p = part.trim();
      if (p && p.length >= 6 && !out.includes(p)) out.push(p);
    });
    return out;
  }

  function _combinedGlossary(snap) {
    const seen = new Set();
    const items = [];
    (snap.english_cards || []).forEach((c) => {
      const vi = String(c.meaning_vi || '').trim();
      const en = String(c.term || '').trim();
      if (vi && en && !seen.has(vi.toLowerCase())) {
        seen.add(vi.toLowerCase());
        items.push({ vi, en, category: c.category || 'VOCAB', note: c.example_en || '' });
      }
    });
    (snap.en_glossary || []).forEach((g) => {
      const vi = String(g.vi || '').trim();
      const en = String(g.en || '').trim();
      if (vi && en && !seen.has(vi.toLowerCase())) {
        seen.add(vi.toLowerCase());
        items.push({ vi, en, category: g.category || 'TECH', note: g.note || '' });
      }
    });
    items.sort((a, b) => b.vi.length - a.vi.length);
    return items;
  }

  function _escapeRx(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function _extractMatchingTerms(text, snap) {
    const clean = String(text || '').trim();
    if (!clean) return [];
    const lower = clean.toLowerCase();
    const glossary = _combinedGlossary(snap);
    const candidates = [];
    glossary.forEach((item) => {
      candidates.push([item.vi, item]);
      _enVariants(item.en).forEach((ev) => candidates.push([ev, item]));
    });
    candidates.sort((a, b) => b[0].length - a[0].length);

    const terms = [];
    const usedSpans = [];
    const seenPairs = new Set();
    for (const [phrase, item] of candidates) {
      const pLow = String(phrase || '').toLowerCase();
      if (pLow.length < 4) continue;
      const rx = new RegExp(`(?<!\\w)${_escapeRx(pLow)}(?!\\w)`, 'i');
      const m = rx.exec(lower);
      if (!m) continue;
      const start = m.index;
      const end = start + m[0].length;
      if (usedSpans.some(([s, e]) => !(end <= s || start >= e))) continue;
      const pk = `${item.vi.toLowerCase()}|${item.en.toLowerCase()}`;
      if (seenPairs.has(pk)) continue;
      seenPairs.add(pk);
      usedSpans.push([start, end]);
      terms.push({
        vi: item.vi,
        vi_canon: item.vi,
        en: item.en,
        category: item.category || 'TECH',
        note: item.note || '',
      });
      if (terms.length >= 12) break;
    }
    return terms;
  }

  function _lookupCachedTranslation(clean, sl, tl, snap) {
    const dirKey = `${sl}2${tl}`;
    const snapMap = (snap.translation_cache && snap.translation_cache[dirKey]) || {};
    const localMap = _getLocalTransCache()[dirKey] || {};
    const low = clean.toLowerCase();

    if (localMap[clean]) return localMap[clean];
    if (snapMap[clean]) return snapMap[clean];

    for (const m of [localMap, snapMap]) {
      for (const [k, v] of Object.entries(m)) {
        if (k.toLowerCase() === low && v) return v;
      }
    }
    return '';
  }

  function _offlineTechnicalTranslate(text, snap, sl, tl) {
    const clean = String(text || '').trim();
    if (!clean) return '';
    const glossary = _combinedGlossary(snap);
    if (tl === 'en') {
      let out = clean;
      const reps = [...glossary.map((g) => [g.vi, g.en]), ..._OFFLINE_PHRASE_MAP].sort((a, b) => b[0].length - a[0].length);
      reps.forEach(([viP, enP]) => {
        if (!viP) return;
        const rx = new RegExp(`(?<![\\p{L}\\p{N}_])${_escapeRx(viP)}(?![\\p{L}\\p{N}_])`, 'giu');
        out = out.replace(rx, enP ? ` ${enP} ` : ' ');
      });
      out = out.replace(/\s+/g, ' ').replace(/\s+([.,;:!?])/g, '$1').trim();
      return out ? out.charAt(0).toUpperCase() + out.slice(1) : clean;
    }
    let outVi = clean;
    const enReps = glossary.slice().sort((a, b) => b.en.length - a.en.length);
    enReps.forEach((g) => {
      _enVariants(g.en).forEach((ev) => {
        if (ev.length < 4) return;
        const rx = new RegExp(`(?<!\\w)${_escapeRx(ev)}(?!\\w)`, 'gi');
        outVi = outVi.replace(rx, g.vi);
      });
    });
    return outVi.replace(/\s+/g, ' ').trim();
  }

  async function _tryPublicCorsTranslate(clean, sl, tl) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return '';
    if (!clean || clean.length > 420) return '';
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 2400) : null;
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=${encodeURIComponent(`${sl}|${tl}`)}`;
      const res = await _nativeFetch(url, { signal: ctrl ? ctrl.signal : undefined });
      if (timer) clearTimeout(timer);
      if (!res.ok) return '';
      const data = await res.json();
      const tr = String(data?.responseData?.translatedText || '').trim();
      if (!tr || tr.toUpperCase().includes('MYMEMORY WARNING') || tr.toLowerCase() === clean.toLowerCase()) return '';
      return tr;
    } catch (_) {
      if (timer) clearTimeout(timer);
      return '';
    }
  }

  function _resolveTranslateLangPair(clean, sourceLang, targetLang) {
    let sl = String(sourceLang || 'auto').toLowerCase().trim();
    let tl = String(targetLang || 'auto').toLowerCase().trim();
    if (tl === 'vi' || tl === 'en') {
      if ((sl !== 'vi' && sl !== 'en') || sl === tl) sl = tl === 'vi' ? 'en' : 'vi';
    } else {
      if (sl !== 'vi' && sl !== 'en') sl = _detectTextLang(clean);
      tl = sl === 'vi' ? 'en' : 'vi';
    }
    return [sl, tl];
  }

  function _formatTranslateResult(clean, sl, tl, outTxt, terms, cached) {
    return {
      vi: sl === 'vi' ? clean : outTxt,
      en: tl === 'en' ? outTxt : clean,
      source_lang: sl,
      target_lang: tl,
      source_text: clean,
      translated_text: outTxt,
      terms,
      cached: Boolean(cached),
    };
  }

  function _tryFastTranslateMatch(clean, sl, tl, snap, terms) {
    const glossary = _combinedGlossary(snap);
    const low = clean.toLowerCase();
    if (sl === 'vi' && tl === 'en') {
      for (const item of glossary) {
        if (item.vi.toLowerCase() === low) {
          return _formatTranslateResult(clean, sl, tl, item.en, terms, true);
        }
      }
    } else if (sl === 'en' && tl === 'vi') {
      for (const item of glossary) {
        if (_enVariants(item.en).some((ev) => ev.toLowerCase() === low)) {
          return _formatTranslateResult(clean, sl, tl, item.vi, terms, true);
        }
      }
    }
    const cachedHit = _lookupCachedTranslation(clean, sl, tl, snap);
    if (cachedHit) {
      return _formatTranslateResult(clean, sl, tl, cachedHit, terms, true);
    }
    return null;
  }

  async function _translateSingleOfflineOrHybrid(rawText, sourceLang, targetLang, snap) {
    const clean = String(rawText || '').trim();
    if (!clean) {
      return { vi: '', en: '', source_lang: 'vi', target_lang: 'en', source_text: '', translated_text: '', terms: [], cached: false };
    }
    const [sl, tl] = _resolveTranslateLangPair(clean, sourceLang, targetLang);
    const terms = _extractMatchingTerms(clean, snap);

    const fast = _tryFastTranslateMatch(clean, sl, tl, snap, terms);
    if (fast) return fast;

    let outTxt = '';
    const geminiOut = await _callGeminiJsonDirect(
      `Translate the following industrial automation / electronics engineering text from ${sl === 'vi' ? 'Vietnamese' : 'English'} to ${tl === 'en' ? 'Technical English' : 'Vietnamese'}.\nPreserve part numbers, fault codes, PLC blocks (OB1, DB1, FB, FC), and hex/register addresses.\nText: "${clean}"\nReturn JSON ONLY: {"translated": "<translation>"}`
    );
    if (geminiOut && typeof geminiOut.translated === 'string' && geminiOut.translated.trim()) {
      outTxt = geminiOut.translated.trim();
    } else {
      outTxt = await _tryPublicCorsTranslate(clean, sl, tl);
    }

    if (!outTxt) {
      outTxt = _offlineTechnicalTranslate(clean, snap, sl, tl);
    }
    if (outTxt) {
      _saveLocalTransCache(`${sl}2${tl}`, clean, outTxt);
    }
    return _formatTranslateResult(clean, sl, tl, outTxt || clean, terms, false);
  }

  async function _translateBatchOfflineOrHybrid(texts, sourceLang, targetLang, snap) {
    const list = (Array.isArray(texts) ? texts : []).slice(0, 120);
    const items = new Array(list.length);
    const misses = [];

    list.forEach((rawTxt, idx) => {
      const clean = String(rawTxt || '').trim();
      if (!clean) {
        items[idx] = { vi: '', en: '', source_lang: 'vi', target_lang: 'en', source_text: '', translated_text: '', terms: [], cached: false };
        return;
      }
      const [sl, tl] = _resolveTranslateLangPair(clean, sourceLang, targetLang);
      const terms = _extractMatchingTerms(clean, snap);
      const fast = _tryFastTranslateMatch(clean, sl, tl, snap, terms);
      if (fast) {
        items[idx] = fast;
      } else {
        misses.push({ idx, clean, sl, tl, terms });
      }
    });

    if (misses.length && getAiConfig().gemini_api_key) {
      for (let i = 0; i < misses.length; i += 35) {
        const chunk = misses.slice(i, i + 35);
        const promptList = chunk.map((m, k) => `${k}: ${m.clean}`).join('\n');
        const dirLabel = chunk[0].tl === 'en' ? 'Vietnamese to Technical English' : 'Technical English to Vietnamese';
        const aiArr = await _callGeminiJsonDirect(
          `Translate each numbered industrial engineering line from ${dirLabel}. Preserve technical symbols, fault codes, and PLC block names.\nLines:\n${promptList}\nReturn ONLY a JSON array of translated strings in the exact same order.`
        );
        if (Array.isArray(aiArr) && aiArr.length === chunk.length) {
          chunk.forEach((m, k) => {
            const tr = String(aiArr[k] || '').trim();
            if (tr) {
              _saveLocalTransCache(`${m.sl}2${m.tl}`, m.clean, tr);
              items[m.idx] = _formatTranslateResult(m.clean, m.sl, m.tl, tr, m.terms, false);
            }
          });
        }
      }
    }

    for (const m of misses) {
      if (items[m.idx]) continue;
      let outTxt = '';
      if (misses.length <= 12) {
        outTxt = await _tryPublicCorsTranslate(m.clean, m.sl, m.tl);
      }
      if (!outTxt) {
        outTxt = _offlineTechnicalTranslate(m.clean, snap, m.sl, m.tl);
      }
      if (outTxt) _saveLocalTransCache(`${m.sl}2${m.tl}`, m.clean, outTxt);
      items[m.idx] = _formatTranslateResult(m.clean, m.sl, m.tl, outTxt || m.clean, m.terms, false);
    }

    return { items };
  }

  // -------------------------------------------------------------------------
  // Local Offline /api/* Route Simulator (runs when PC backend is unreachable)
  // -------------------------------------------------------------------------
  function _nextSeqId(items, prefix) {
    let maxNum = 0;
    const pfx = `${prefix}-`;
    (items || []).forEach((it) => {
      const id = String(it.id || '');
      if (id.startsWith(pfx)) {
        const n = parseInt(id.slice(pfx.length), 10);
        if (!Number.isNaN(n) && n > maxNum) maxNum = n;
      }
    });
    return `${pfx}${String(maxNum + 1).padStart(3, '0')}`;
  }

  function _recordStreakHit(snap, cardsDelta = 0, combatDelta = 0, xpDelta = 10) {
    const today = localDateKey(new Date());
    snap.english_streak_logs = snap.english_streak_logs || [];
    let row = snap.english_streak_logs.find((r) => r.study_date === today);
    if (!row) {
      row = { study_date: today, cards_reviewed: 0, combat_completed: 0, xp_earned: 0, goal_reached: 0, updated_at: utcNowIso() };
      snap.english_streak_logs.push(row);
    }
    row.cards_reviewed = Number(row.cards_reviewed || 0) + cardsDelta;
    row.combat_completed = Number(row.combat_completed || 0) + combatDelta;
    row.xp_earned = Number(row.xp_earned || 0) + xpDelta;
    row.goal_reached = (row.cards_reviewed + row.combat_completed) >= 15 ? 1 : 0;
    row.updated_at = utcNowIso();
  }

  function _normalizeEnCat(raw, term = '') {
    const c = String(raw || '').trim();
    if ([
      'Giao tiếp & Hội thoại',
      'Lexical Chunks (Cụm từ nối)',
      'Biến tần & Phần cứng',
      'PLC & Tự động hóa',
      'Mạng truyền thông',
      'Giao tiếp Phỏng vấn',
    ].includes(c)) return c;
    const low = `${c} ${term}`.toLowerCase();
    if (/plc|ob\d|db\d|ladder|scl|scan cycle|hmi|tia|pid/.test(low)) return 'PLC & Tự động hóa';
    if (/modbus|profinet|profibus|ethercat|canopen|rs485|tcp|ip|terminating/.test(low)) return 'Mạng truyền thông';
    if (/interview|phỏng vấn|explain|describe|diagnos|troubleshoot/.test(low)) return 'Giao tiếp Phỏng vấn';
    if (/chunk|according to|in order to|prior to|make sure|when power/.test(low) || String(term).split(/\s+/).length >= 4) {
      return 'Lexical Chunks (Cụm từ nối)';
    }
    return 'Biến tần & Phần cứng';
  }

  const _REPAIR_COMP_TAG_RE = /\b(?:IGBT|MOSFET|IPM|SSR|Opto(?:coupler)?|Transistor|Diode|Varistor|Relay|PLC|HMI|MCU|CT|A3120|PC410L|74HC14|MC74HC14|74ALVT16245|HC165AG|ITS5215L|ITS716G|LTC3850|LTC3545|LM2576T?|LM393|LM239|UC3844|PS9151|HCNW2611|P721F|2FL\s*20U|FR\s*2T|CP10TD1|PS12014-A|STN3NF06L|A82C251Y|A1050\/C|CNY64|TLP181|AS29F040-55TC|A788J|A314J|IMZ4|2SA1213|LP3961ES|IS121|7LB179|T6816|LPC219|LS14250)\b/gi;
  const _REPAIR_FAULT_CODE_RE = /\b(?:oPE04|rr|oL1|EF4|CAL|Err\.14\.1|W66|RoPd|nst|ErH|oC|UV1|OC)\b/g;

  function _cleanCompTagsJS(list) {
    const out = new Set();
    (list || []).forEach((t) => {
      const c = String(t || '').trim().replace(/^#+/, '').toUpperCase();
      if (c) out.add(c);
    });
    return Array.from(out).sort();
  }

  function _cleanFaultCodesJS(list) {
    const out = new Set();
    (list || []).forEach((f) => {
      const c = String(f || '').trim().replace(/^#+/, '');
      if (c) out.add(c);
    });
    return Array.from(out).sort();
  }

  function _extractRepairTagsJS(fullText, extraComponents, extraFaults) {
    const text = String(fullText || '');
    const compSet = new Set(_cleanCompTagsJS(extraComponents));
    const faultSet = new Set(_cleanFaultCodesJS(extraFaults));
    let m;
    const compRe = new RegExp(_REPAIR_COMP_TAG_RE.source, 'gi');
    while ((m = compRe.exec(text)) !== null) {
      if (m[0]) compSet.add(m[0].toUpperCase());
    }
    const faultRe = new RegExp(_REPAIR_FAULT_CODE_RE.source, 'g');
    while ((m = faultRe.exec(text)) !== null) {
      if (m[0]) faultSet.add(m[0]);
    }
    return [Array.from(compSet).sort(), Array.from(faultSet).sort()];
  }

  function _formatRepairStepsRawJS(steps) {
    if (!steps || !steps.length) return ['', '', ''];
    if (steps.length === 1) {
      const s = steps[0];
      return [String(s.symptom || '').trim(), String(s.root_cause || '').trim(), String(s.solution || '').trim()];
    }
    const syms = [], causes = [], sols = [];
    steps.forEach((st, idx) => {
      const n = idx + 1;
      if (String(st.symptom || '').trim()) syms.push(`${n}. ${String(st.symptom).trim()}`);
      if (String(st.root_cause || '').trim()) causes.push(`${n}. ${String(st.root_cause).trim()}`);
      if (String(st.solution || '').trim()) sols.push(`${n}. ${String(st.solution).trim()}`);
    });
    return [syms.join('\n'), causes.join('\n'), sols.join('\n')];
  }

  function _normalizeRepairStepsJS(rawSteps, baseTs = Date.now()) {
    return (rawSteps || [])
      .map((s) => ({
        symptom: String(s?.symptom || '').trim(),
        root_cause: String(s?.root_cause || '').trim(),
        solution: String(s?.solution || '').trim(),
      }))
      .filter((s) => s.symptom || s.root_cause || s.solution)
      .map((s, idx) => ({
        step_id: baseTs + idx,
        step_order: idx + 1,
        ...s,
      }));
  }

  const _CC_VALID_STATUSES_JS = new Set(['none', 'ok', 'suspect', 'fault']);
  const _CC_WORD_CHAR_JS = 'a-z0-9\\u00e0-\\u1ef9';
  const _CC_BOUNDARY_L_JS = `(?:^|[^${_CC_WORD_CHAR_JS}])`;
  const _CC_BOUNDARY_R_JS = `(?=$|[^${_CC_WORD_CHAR_JS}])`;
  const _CC_NEG_PREFIX_RE_JS = new RegExp(`${_CC_BOUNDARY_L_JS}(?:không|khong|ko|k|chưa|chua|no|not)$`);
  const _CC_FAULT_SRC_JS = `${_CC_BOUNDARY_L_JS}(?:cháy|nổ|chập|đứt|hỏng|chết|short|blown|burned|burnt|damaged|fault)${_CC_BOUNDARY_R_JS}`;
  const _CC_SUSPECT_SRC_JS = `${_CC_BOUNDARY_L_JS}(?:nghi|lệch|yếu|khô|cao|suspect|weak|drift|high\\s+esr)${_CC_BOUNDARY_R_JS}`;
  const _CC_OK_NO_NEG_RE_JS = new RegExp(`${_CC_BOUNDARY_L_JS}(?:không\\s+short|khong\\s+short|k\\s+short|ko\\s+short|đều\\s+nhau)${_CC_BOUNDARY_R_JS}`);
  const _CC_OK_SRC_JS = `${_CC_BOUNDARY_L_JS}(?:ok|tốt|sống|bình\\s+thường|good|normal|pass)${_CC_BOUNDARY_R_JS}`;
  const _CC_SPLIT_ARROW_RE_JS = /\s+(?:-|–|—|->|→)\s+/;
  const _CC_PREDICATE_RE_JS = new RegExp(
    `^(.+?)\\s+((?:`
    + `đo\\s+nguội|đo\\s+diode|đo\\s+thông|đo\\s+trở|đo\\s+esr|đo\\s+|kiểm\\s+tra|`
    + `không\\s+|khong\\s+|ko\\s+|k\\s+|chưa\\s+|đã\\s+|bị\\s+|có\\s+dấu\\s+hiệu|`
    + `cháy|nổ|chập|đứt|hỏng|chết|rò|phồng|xì|bong|gãy|nứt|lệch|yếu|khô|nghi|`
    + `ok${_CC_BOUNDARY_R_JS}|tốt${_CC_BOUNDARY_R_JS}|sống${_CC_BOUNDARY_R_JS}|bình\\s+thường|đều\\s+nhau|`
    + `short${_CC_BOUNDARY_R_JS}|open${_CC_BOUNDARY_R_JS}|blown${_CC_BOUNDARY_R_JS}|burned${_CC_BOUNDARY_R_JS}|`
    + `burnt${_CC_BOUNDARY_R_JS}|damaged${_CC_BOUNDARY_R_JS}|fault${_CC_BOUNDARY_R_JS}|suspect${_CC_BOUNDARY_R_JS}|`
    + `good${_CC_BOUNDARY_R_JS}|normal${_CC_BOUNDARY_R_JS}`
    + `).*)$`,
    'i'
  );
  const _CC_WORD_CHAR_ONE_RE_JS = new RegExp(`[${_CC_WORD_CHAR_JS}]`);

  function _ccHasUnnegatedMatchJS(low, source) {
    const re = new RegExp(source, 'g');
    let m;
    while ((m = re.exec(low)) !== null) {
      let pos = m.index;
      if (pos < low.length && !_CC_WORD_CHAR_ONE_RE_JS.test(low[pos])) {
        pos += 1;
      }
      const prefix = low.slice(Math.max(0, pos - 16), pos).trimEnd();
      if (!_CC_NEG_PREFIX_RE_JS.test(prefix)) return true;
      if (m[0].length === 0) re.lastIndex += 1;
    }
    return false;
  }

  function _inferColdCheckStatusJS(resultText) {
    const low = String(resultText || '').toLowerCase();
    if (!low.trim()) return 'none';
    if (_ccHasUnnegatedMatchJS(low, _CC_FAULT_SRC_JS)) return 'fault';
    if (_ccHasUnnegatedMatchJS(low, _CC_SUSPECT_SRC_JS)) return 'suspect';
    if (_CC_OK_NO_NEG_RE_JS.test(low) || _ccHasUnnegatedMatchJS(low, _CC_OK_SRC_JS)) return 'ok';
    return 'none';
  }

  function _splitColdCheckItemResultJS(body) {
    const clean = String(body || '').trim();
    if (!clean) return ['', ''];
    const colonIdx = clean.indexOf(':');
    if (colonIdx > 0) {
      const left = clean.slice(0, colonIdx).trim();
      const right = clean.slice(colonIdx + 1).trim();
      if (left) return [left, right];
    }
    const arrowM = _CC_SPLIT_ARROW_RE_JS.exec(clean);
    if (arrowM) {
      const left = clean.slice(0, arrowM.index).trim();
      const right = clean.slice(arrowM.index + arrowM[0].length).trim();
      if (left) return [left, right];
    }
    const predM = _CC_PREDICATE_RE_JS.exec(clean);
    if (predM) {
      const item = String(predM[1] || '').trim();
      const res = String(predM[2] || '').trim();
      if (item) return [item, res];
    }
    return [clean, ''];
  }

  const CAPACITOR_ROW_RE_JS = /tụ|capacitor|\bcap\b|\besr\b/i;
  const CAP_UNITS_JS = ['µF', 'mF', 'nF'];
  const _CAP_VAL_RE_JS = /(\d+(?:[.,]\d+)?(?:\s*[-–~]\s*\d+(?:[.,]\d+)?)?)\s*(uF|µF|μF|mF|nF|pF)(?![A-Za-z0-9_])/gi;
  const _CAP_EXPLICIT_ESR_RE_JS = /(?:\bESR\b|\bR_?ESR\b)\s*[:=]?\s*(\d+(?:[.,]\d+)?(?:\s*[-–~]\s*\d+(?:[.,]\d+)?)?)\s*(?:m?Ω|ohm|ω)?(?![A-Za-z0-9_])/gi;
  const _CAP_OHM_RE_JS = /(\d+(?:[.,]\d+)?(?:\s*[-–~]\s*\d+(?:[.,]\d+)?)?)\s*(?:Ω|ohm|ω)(?![A-Za-z0-9_])/gi;

  function isCapacitorColdRow(item, caps = null) {
    if (Array.isArray(caps) && caps.length > 0) return true;
    return CAPACITOR_ROW_RE_JS.test(String(item || ''));
  }

  function normalizeCapUnit(rawUnit) {
    const low = String(rawUnit || '').trim().toLowerCase();
    if (low === 'mf') return 'mF';
    if (low === 'nf') return 'nF';
    return 'µF';
  }

  function normalizeCapItems(rawCaps) {
    if (!Array.isArray(rawCaps)) return [];
    const out = [];
    for (const c of rawCaps) {
      if (!c || typeof c !== 'object') continue;
      const spec = String(c.spec || '').trim();
      const capVal = String(c.cap_val || '').trim();
      const capUnit = normalizeCapUnit(c.cap_unit || 'µF');
      const esrVal = String(c.esr_val || '').trim();
      const note = String(c.note || '').trim();
      const refCapVal = String(c.ref_cap_val || '').trim();
      const refEsrVal = String(c.ref_esr_val || '').trim();
      const refNote = String(c.ref_note || '').trim();
      if (!spec && !capVal && !esrVal && !note && !refCapVal && !refEsrVal && !refNote) continue;
      const id = String(c.id || '').trim() || `cap-${out.length + 1}`;
      const capObj = { id, spec, cap_val: capVal, cap_unit: capUnit, esr_val: esrVal, note };
      if (refCapVal) capObj.ref_cap_val = refCapVal;
      if (refEsrVal) capObj.ref_esr_val = refEsrVal;
      if (refNote) capObj.ref_note = refNote;
      out.push(capObj);
    }
    return out;
  }

  function serializeCapsToResult(caps) {
    const norm = normalizeCapItems(caps);
    if (!norm.length) return '';
    return norm.map((c) => {
      const parts = [];
      if (c.cap_val) parts.push(`${c.cap_val} ${c.cap_unit || 'µF'}`);
      if (c.esr_val) parts.push(`ESR ${c.esr_val} Ω`);
      if (c.note) parts.push(c.note);
      const rhs = parts.join(' | ');
      if (c.spec && rhs) return `- ${c.spec}: ${rhs}`;
      if (c.spec) return `- ${c.spec}`;
      return `- ${rhs}`;
    }).join('\n');
  }

  function _removeSpansJS(text, spans) {
    if (!spans || !spans.length) return text;
    const sorted = [...spans].sort((a, b) => a[0] - b[0]);
    const merged = [];
    for (const [s, e] of sorted) {
      if (!merged.length || s > merged[merged.length - 1][1]) {
        merged.push([s, e]);
      } else {
        merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], e);
      }
    }
    const pieces = [];
    let pos = 0;
    for (const [s, e] of merged) {
      const between = text.slice(pos, s);
      if (!(pos > 0 && /^[\s/|,\-–~]+$/.test(between))) {
        pieces.push(between);
      }
      pos = e;
    }
    pieces.push(text.slice(pos));
    return pieces.join('')
      .replace(/\s*\|+\s*/g, ', ')
      .replace(/\s*\/+\s*/g, ' ')
      .replace(/\s*,\s*,+/g, ', ')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[\s\-–~,|/;:]+|[\s\-–~,|/;:]+$/g, '')
      .replace(/\s+,/g, ',')
      .trim();
  }

  function parseCapacitorLines(text) {
    if (!text || !String(text).trim()) return [];
    const out = [];
    for (const rawLine of String(text).replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n')) {
      const line = rawLine.trim();
      if (!line) continue;
      const body = line.replace(/^(?:[-•*]+|\d+[.)])\s*/, '').trim();
      if (!body) continue;

      let spec = body;
      let rhs = '';
      const colonIdx = body.indexOf(':');
      if (colonIdx >= 0) {
        spec = body.slice(0, colonIdx).trim();
        rhs = body.slice(colonIdx + 1).trim();
      }

      const capVals = [];
      const capUnits = [];
      const consumedSpans = [];
      const capRe = new RegExp(_CAP_VAL_RE_JS.source, 'gi');
      let m;
      while ((m = capRe.exec(rhs)) !== null) {
        capVals.push(String(m[1] || '').trim().replace(/\s*[-–~]\s*/g, ' - '));
        capUnits.push(normalizeCapUnit(m[2]));
        consumedSpans.push([m.index, m.index + m[0].length]);
      }
      const capVal = capVals.length ? capVals.join(' - ') : '';
      const capUnit = capUnits.length ? capUnits[0] : 'µF';

      const esrVals = [];
      const expRe = new RegExp(_CAP_EXPLICIT_ESR_RE_JS.source, 'gi');
      while ((m = expRe.exec(rhs)) !== null) {
        esrVals.push(String(m[1] || '').trim().replace(/\s*[-–~]\s*/g, ' - '));
        consumedSpans.push([m.index, m.index + m[0].length]);
      }
      if (!esrVals.length) {
        const ohmRe = new RegExp(_CAP_OHM_RE_JS.source, 'gi');
        while ((m = ohmRe.exec(rhs)) !== null) {
          esrVals.push(String(m[1] || '').trim().replace(/\s*[-–~]\s*/g, ' - '));
          consumedSpans.push([m.index, m.index + m[0].length]);
        }
      }
      const esrVal = esrVals.length ? esrVals.join(' - ') : '';
      const note = rhs ? _removeSpansJS(rhs, consumedSpans) : '';
      out.push({
        id: `cap-${out.length + 1}`,
        spec,
        cap_val: capVal,
        cap_unit: capUnit,
        esr_val: esrVal,
        note,
      });
    }
    return out;
  }

  function normalizeColdCheckRows(rawRows) {
    let arr = rawRows;
    if (typeof arr === 'string') {
      const s = arr.trim();
      if (!s) return [];
      try { arr = JSON.parse(s); } catch (_) { return []; }
    }
    if (!Array.isArray(arr)) return [];
    const out = [];
    for (const d of arr) {
      if (!d || typeof d !== 'object') continue;
      const item = String(d.item || '').trim();
      let result = String(d.result || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
      const refResult = String(d.ref_result || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
      const hasRawCaps = Array.isArray(d.caps);
      let caps = hasRawCaps ? normalizeCapItems(d.caps) : null;
      const isCap = isCapacitorColdRow(item, caps);

      if (caps && caps.length > 0) {
        const syncedRes = serializeCapsToResult(caps);
        if (syncedRes) result = syncedRes;
      } else if (isCap && !hasRawCaps && result) {
        caps = parseCapacitorLines(result);
      }

      if (!item && !result && !refResult && !(caps && caps.length > 0)) continue;
      let status = String(d.status || 'none').trim().toLowerCase();
      if (!_CC_VALID_STATUSES_JS.has(status)) status = 'none';
      const id = String(d.id || '').trim() || `cc-${out.length + 1}`;
      const rowObj = { id, item, result, status };
      if (refResult) {
        rowObj.ref_result = refResult;
      }
      if (isCap || caps !== null) {
        rowObj.caps = caps || [];
      }
      out.push(rowObj);
    }
    return out;
  }

  function parseColdCheckTextToRows(rawText) {
    if (!rawText || !String(rawText).trim()) return [];
    const text = String(rawText).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const rows = [];
    let current = null;
    let acceptsChildBullets = false;

    for (const line of text.split('\n')) {
      const rawLine = line.replace(/\s+$/, '');
      const stripped = rawLine.trim();
      if (!stripped || /^[\-–—•*]+$/.test(stripped)) continue;

      const mNum = rawLine.match(/^\s*\d+[\.\)]\s+(.+)$/);
      const isBullet = /^\s*[-•*]\s+/.test(rawLine);
      const isIndented = /^(?:\t|\s{2,})\S/.test(rawLine);

      if (mNum) {
        const [item, res] = _splitColdCheckItemResultJS(mNum[1].trim());
        current = { item, result: res };
        rows.push(current);
        acceptsChildBullets = true;
      } else if (current && (isIndented || (isBullet && acceptsChildBullets))) {
        current.result = current.result ? `${current.result}\n${stripped}` : stripped;
      } else if (isBullet) {
        const body = rawLine.replace(/^\s*[-•*]\s+/, '').trim();
        const [item, res] = _splitColdCheckItemResultJS(body);
        current = { item, result: res };
        rows.push(current);
        acceptsChildBullets = (res === '');
      } else if (stripped.includes(':') || !current) {
        const [item, res] = _splitColdCheckItemResultJS(stripped);
        current = { item, result: res };
        rows.push(current);
        acceptsChildBullets = (res === '');
      } else {
        current.result = current.result ? `${current.result}\n${stripped}` : stripped;
      }
    }

    const out = [];
    for (const r of rows) {
      const item = String(r.item || '').trim();
      const result = String(r.result || '').trim();
      if (!item && !result) continue;
      const rowObj = {
        id: `cc-${out.length + 1}`,
        item,
        result,
        status: _inferColdCheckStatusJS(result),
      };
      if (isCapacitorColdRow(item)) {
        rowObj.caps = result ? parseCapacitorLines(result) : [];
      }
      out.push(rowObj);
    }
    return out;
  }

  function serializeColdCheckRowsToText(rows) {
    const norm = normalizeColdCheckRows(rows);
    if (!norm.length) return '';
    return norm.map((r, idx) => {
      const n = idx + 1;
      if (r.item && r.result) {
        return r.result.includes('\n')
          ? `${n}. ${r.item} :\n${r.result}`
          : `${n}. ${r.item} : ${r.result}`;
      }
      return `${n}. ${r.item || r.result}`;
    }).join('\n');
  }

  function resolveColdCheckRows(rawRows, rawText = '') {
    const rows = normalizeColdCheckRows(rawRows);
    if (rows.length) return rows;
    if (String(rawText || '').trim()) return parseColdCheckTextToRows(rawText);
    return [];
  }

  function _isPlaceholderRepairTextJS(val) {
    const s = String(val || '').trim().toLowerCase();
    if (!s) return true;
    const cleaned = s.replace(/^[\s\-–—]+|[\s\-–—]+$/g, '');
    return cleaned === '' || cleaned === 'chưa ghi nhận' || cleaned === 'n/a' || cleaned === 'none';
  }

  function normalizeRepairBlocks(rawBlocks) {
    let parsed = rawBlocks;
    if (typeof rawBlocks === 'string') {
      const s = rawBlocks.trim();
      if (!s) return [];
      try { parsed = JSON.parse(s); } catch (_) { return []; }
    }
    if (!Array.isArray(parsed)) return [];
    const out = [];
    for (const b of parsed) {
      if (!b || typeof b !== 'object') continue;
      const title = String(b.title || '').trim();
      const rawRows = Array.isArray(b.rows) ? b.rows : [];
      const normRows = [];
      for (const r of rawRows) {
        if (!r || typeof r !== 'object') continue;
        const label = String(r.label || '').trim();
        const content = String(r.content || '').trim();
        if (!label && !content) continue;
        let rid = String(r.id || '').trim();
        if (!rid || rid.startsWith('row-draft-')) {
          rid = `row-${normRows.length + 1}`;
        }
        normRows.push({ id: rid, label, content });
      }
      if (!title && !normRows.length) continue;
      let bid = String(b.id || '').trim();
      if (!bid || bid.startsWith('blk-draft-')) {
        bid = `blk-${out.length + 1}`;
      }
      out.push({ id: bid, title, rows: normRows });
    }
    return out;
  }

  function convertLegacyStepsToBlocks(caseRow, steps = null) {
    if (!caseRow || typeof caseRow !== 'object') return [];
    const existing = normalizeRepairBlocks(caseRow.repair_blocks_json);
    if (existing.length) return existing;

    const legacySteps = [];
    const srcSteps = Array.isArray(steps) ? steps : (Array.isArray(caseRow.steps) ? caseRow.steps : []);
    for (const st of srcSteps) {
      if (!st || typeof st !== 'object') continue;
      const sym = _isPlaceholderRepairTextJS(st.symptom) ? '' : String(st.symptom || '').trim();
      const cause = _isPlaceholderRepairTextJS(st.root_cause) ? '' : String(st.root_cause || '').trim();
      const sol = _isPlaceholderRepairTextJS(st.solution) ? '' : String(st.solution || '').trim();
      if (sym || cause || sol) {
        legacySteps.push({ symptom: sym, root_cause: cause, solution: sol });
      }
    }

    if (!legacySteps.length) {
      const sym = _isPlaceholderRepairTextJS(caseRow.fault_symptom_raw) ? '' : String(caseRow.fault_symptom_raw || '').trim();
      const cause = _isPlaceholderRepairTextJS(caseRow.root_cause_raw) ? '' : String(caseRow.root_cause_raw || '').trim();
      const sol = _isPlaceholderRepairTextJS(caseRow.solution_raw) ? '' : String(caseRow.solution_raw || '').trim();
      if (sym || cause || sol) {
        legacySteps.push({ symptom: sym, root_cause: cause, solution: sol });
      }
    }

    if (!legacySteps.length) return [];
    const multi = legacySteps.length > 1;
    const blocks = [];
    legacySteps.forEach((st, idx) => {
      const rows = [];
      if (st.symptom) rows.push({ id: `row-${rows.length + 1}`, label: 'Hiện tượng / Điểm đo', content: st.symptom });
      if (st.root_cause) rows.push({ id: `row-${rows.length + 1}`, label: 'Nguyên nhân gốc rễ', content: st.root_cause });
      if (st.solution) rows.push({ id: `row-${rows.length + 1}`, label: 'Cách xử lý & Linh kiện', content: st.solution });
      if (rows.length) {
        const title = multi ? `Bước ${String(idx + 1).padStart(2, '0')}` : 'Quy trình bắt bệnh & Xử lý';
        blocks.push({ id: `blk-${blocks.length + 1}`, title, rows });
      }
    });
    return blocks;
  }

  function serializeRepairBlocksToText(blocks) {
    const norm = normalizeRepairBlocks(blocks);
    if (!norm.length) return '';
    const parts = [];
    for (const blk of norm) {
      const lines = [];
      if (blk.title) lines.push(`[${blk.title}]`);
      for (const r of blk.rows) {
        if (r.label && r.content) {
          lines.push(`- ${r.label}: ${r.content}`);
        } else if (r.label || r.content) {
          lines.push(`- ${r.label || r.content}`);
        }
      }
      if (lines.length) parts.push(lines.join('\n'));
    }
    return parts.join('\n\n');
  }

  async function _parseBody(init) {
    if (!init || !init.body) return {};
    if (typeof FormData !== 'undefined' && init.body instanceof FormData) return init.body;
    if (typeof init.body === 'string') {
      try { return JSON.parse(init.body); } catch (_) { return {}; }
    }
    return init.body;
  }

  async function _handleOfflineApi(path, method, init) {
    const snap = await ensureLocalSnapshot();
    const urlObj = new URL(path, location.origin);
    const p = urlObj.pathname;
    const m = (method || 'GET').toUpperCase();
    const body = await _parseBody(init);
    snap.tombstones = snap.tombstones || {};

    if (p === '/api/bootstrap') {
      return _jsonResponse(_bootstrapPayloadFromSnap(snap));
    }

    if (p === '/api/mobile-info') {
      const cfg = getSyncConfig();
      return _jsonResponse({
        lan_ip: location.hostname || 'offline',
        port: location.port || '',
        lan_url: location.origin,
        lan_reachable: false,
        bind_host: '',
        qr_svg: '',
        cloud_sync: {
          has_token: Boolean(cfg.github_token),
          gist_id: cfg.gist_id || '',
          auto_sync: cfg.auto_sync !== false,
          last_sync_at: cfg.last_sync_at || '',
          last_sync_status: cfg.last_sync_status || '',
        },
        gh_pages: {},
        mobile_dist: null,
      });
    }

    // ---- Repair Cases CRUD ----
    if (p === '/api/repair-cases' && m === 'GET') {
      return _jsonResponse({ items: snap.repair_cases || [], total: (snap.repair_cases || []).length });
    }
    if (p === '/api/repair-cases' && m === 'POST') {
      const id = (body.id || '').trim() || _nextSeqId(snap.repair_cases, 'REP');
      const [sc, sl] = _normalizeStatus(body.status_code);
      const brandModel = String(body.brand_model || '').trim() || id;
      let coldRows = [];
      let coldCheckRaw = '';
      if (Array.isArray(body.cold_check_json)) {
        coldRows = normalizeColdCheckRows(body.cold_check_json);
        coldCheckRaw = serializeColdCheckRowsToText(coldRows);
      } else {
        coldCheckRaw = String(body.cold_check_raw || '').trim();
        coldRows = parseColdCheckTextToRows(coldCheckRaw);
      }
      const noteRaw = String(body.note || '').trim();
      let steps = [];
      let faultRaw = String(body.fault_symptom_raw || '').trim();
      let causeRaw = String(body.root_cause_raw || '').trim();
      let solutionRaw = String(body.solution_raw || '').trim();
      let repairBlocks = [];
      if (Array.isArray(body.repair_blocks_json)) {
        repairBlocks = normalizeRepairBlocks(body.repair_blocks_json);
        const blocksText = serializeRepairBlocksToText(repairBlocks);
        faultRaw = blocksText || faultRaw;
        if (repairBlocks.length) {
          causeRaw = '';
          solutionRaw = '';
        }
      } else {
        steps = _normalizeRepairStepsJS(body.steps || []);
        if (steps.length) {
          const [fR, cR, sR] = _formatRepairStepsRawJS(steps);
          faultRaw = faultRaw || fR;
          causeRaw = causeRaw || cR;
          solutionRaw = solutionRaw || sR;
        } else if (faultRaw || causeRaw || solutionRaw) {
          steps = [{ step_id: Date.now(), step_order: 1, symptom: faultRaw, root_cause: causeRaw, solution: solutionRaw }];
        }
        repairBlocks = convertLegacyStepsToBlocks(
          { repair_blocks_json: [], steps, fault_symptom_raw: faultRaw, root_cause_raw: causeRaw, solution_raw: solutionRaw },
          steps
        );
      }
      const stepsText = steps.map((s) => `${s.symptom} ${s.root_cause} ${s.solution}`).join(' ');
      const blocksText = serializeRepairBlocksToText(repairBlocks);
      const fullText = `${brandModel} ${coldCheckRaw} ${blocksText} ${faultRaw} ${causeRaw} ${solutionRaw} ${stepsText} ${noteRaw}`;
      const [compTags, faultCodes] = _extractRepairTagsJS(fullText, body.component_tags, body.fault_codes);
      const rec = {
        id,
        record_date: body.record_date || localDateKey(),
        device_category: body.device_category || 'VFD',
        brand_model: brandModel,
        cold_check_raw: coldCheckRaw,
        cold_check_json: coldRows,
        fault_symptom_raw: faultRaw,
        root_cause_raw: causeRaw,
        solution_raw: solutionRaw,
        note: noteRaw,
        status_code: sc,
        status_label: sl,
        component_tags: compTags,
        fault_codes: faultCodes,
        repair_blocks_json: repairBlocks,
        steps,
        attachments: [],
        created_at: utcNowIso(),
        updated_at: utcNowIso(),
      };
      delete snap.tombstones[`repair:${id}`];
      snap.repair_cases.push(rec);
      await saveLocalSnapshot(snap);
      return _jsonResponse(rec, 201);
    }
    let match = p.match(/^\/api\/repair-cases\/([^/]+)\/inline$/);
    if (match && m === 'PATCH') {
      const id = decodeURIComponent(match[1]);
      const idx = (snap.repair_cases || []).findIndex((r) => r.id === id);
      if (idx < 0) return _jsonResponse({ detail: 'Not found' }, 404);
      const cur = snap.repair_cases[idx];
      let nextBrand = cur.brand_model || id;
      if (body.brand_model !== undefined && body.brand_model !== null) {
        nextBrand = String(body.brand_model).trim();
        if (!nextBrand) return _jsonResponse({ detail: 'Tên hãng & mã thiết bị không được để trống' }, 400);
      }
      let nextColdRows;
      let nextCold;
      if (Array.isArray(body.cold_check_json)) {
        nextColdRows = normalizeColdCheckRows(body.cold_check_json);
        nextCold = serializeColdCheckRowsToText(nextColdRows);
      } else if (body.cold_check_raw !== undefined && body.cold_check_raw !== null) {
        nextCold = String(body.cold_check_raw).trim();
        nextColdRows = parseColdCheckTextToRows(nextCold);
      } else {
        nextCold = cur.cold_check_raw || '';
        nextColdRows = resolveColdCheckRows(cur.cold_check_json, nextCold);
      }
      const nextNote = (body.note !== undefined && body.note !== null)
        ? String(body.note).trim()
        : (cur.note || '');

      let nextSteps = Array.isArray(cur.steps) ? cur.steps : [];
      let nextFaultRaw = cur.fault_symptom_raw || '';
      let nextCauseRaw = cur.root_cause_raw || '';
      let nextSolRaw = cur.solution_raw || '';
      let nextBlocks = [];
      if (Array.isArray(body.repair_blocks_json)) {
        nextBlocks = normalizeRepairBlocks(body.repair_blocks_json);
        nextFaultRaw = serializeRepairBlocksToText(nextBlocks);
        nextCauseRaw = '';
        nextSolRaw = '';
        nextSteps = [];
      } else if (Array.isArray(body.steps)) {
        nextSteps = _normalizeRepairStepsJS(body.steps);
        [nextFaultRaw, nextCauseRaw, nextSolRaw] = _formatRepairStepsRawJS(nextSteps);
        const exBlocks = normalizeRepairBlocks(cur.repair_blocks_json);
        nextBlocks = exBlocks.length
          ? exBlocks
          : convertLegacyStepsToBlocks(
              { repair_blocks_json: [], steps: nextSteps, fault_symptom_raw: nextFaultRaw, root_cause_raw: nextCauseRaw, solution_raw: nextSolRaw },
              nextSteps
            );
      } else {
        nextBlocks = convertLegacyStepsToBlocks(cur, nextSteps);
      }

      const baseComps = Array.isArray(body.component_tags)
        ? _cleanCompTagsJS(body.component_tags)
        : (cur.component_tags || []);
      const baseFaults = Array.isArray(body.fault_codes)
        ? _cleanFaultCodesJS(body.fault_codes)
        : (cur.fault_codes || []);

      let compTags = baseComps;
      let faultCodes = baseFaults;
      if (!body.skip_auto_extract) {
        const changedParts = [];
        if (body.brand_model !== undefined && body.brand_model !== null) changedParts.push(nextBrand);
        if (Array.isArray(body.cold_check_json) || (body.cold_check_raw !== undefined && body.cold_check_raw !== null)) {
          changedParts.push(nextCold);
        }
        if (body.note !== undefined && body.note !== null) changedParts.push(nextNote);
        if (Array.isArray(body.repair_blocks_json)) {
          changedParts.push(serializeRepairBlocksToText(nextBlocks));
        } else if (Array.isArray(body.steps)) {
          changedParts.push(nextSteps.map((s) => `${s.symptom} ${s.root_cause} ${s.solution}`).join(' '));
        }
        [compTags, faultCodes] = _extractRepairTagsJS(changedParts.join(' '), baseComps, baseFaults);
      }

      const updated = {
        ...cur,
        brand_model: nextBrand,
        cold_check_raw: nextCold,
        cold_check_json: nextColdRows,
        fault_symptom_raw: nextFaultRaw,
        root_cause_raw: nextCauseRaw,
        solution_raw: nextSolRaw,
        note: nextNote,
        repair_blocks_json: nextBlocks,
        steps: nextSteps,
        component_tags: compTags,
        fault_codes: faultCodes,
        updated_at: utcNowIso(),
      };
      snap.repair_cases[idx] = updated;
      await saveLocalSnapshot(snap);
      return _jsonResponse(updated);
    }
    match = p.match(/^\/api\/repair-cases\/([^/]+)\/status$/);
    if (match && m === 'PATCH') {
      const id = decodeURIComponent(match[1]);
      const rec = (snap.repair_cases || []).find((r) => r.id === id);
      if (!rec) return _jsonResponse({ detail: 'Not found' }, 404);
      const [sc, sl] = _normalizeStatus(body.status_code);
      rec.status_code = sc;
      rec.status_label = sl;
      rec.updated_at = utcNowIso();
      await saveLocalSnapshot(snap);
      return _jsonResponse(rec);
    }
    match = p.match(/^\/api\/repair-cases\/([^/]+)$/);
    if (match) {
      const id = decodeURIComponent(match[1]);
      const idx = (snap.repair_cases || []).findIndex((r) => r.id === id);
      if (idx < 0) return _jsonResponse({ detail: 'Not found' }, 404);
      if (m === 'PUT') {
        const cur = snap.repair_cases[idx];
        const [sc, sl] = _normalizeStatus(body.status_code);
        const brandModel = String(body.brand_model !== undefined ? body.brand_model : (cur.brand_model || id)).trim() || id;
        let coldRows;
        let coldCheckRaw;
        if (Array.isArray(body.cold_check_json)) {
          coldRows = normalizeColdCheckRows(body.cold_check_json);
          coldCheckRaw = serializeColdCheckRowsToText(coldRows);
        } else if (body.cold_check_raw !== undefined && body.cold_check_raw !== null) {
          coldCheckRaw = String(body.cold_check_raw).trim();
          coldRows = parseColdCheckTextToRows(coldCheckRaw);
        } else {
          coldCheckRaw = cur.cold_check_raw || '';
          coldRows = resolveColdCheckRows(cur.cold_check_json, coldCheckRaw);
        }
        const noteRaw = String(body.note !== undefined ? body.note : (cur.note || '')).trim();
        let steps = [];
        let faultRaw = '';
        let causeRaw = '';
        let solutionRaw = '';
        let repairBlocks = [];
        if (Array.isArray(body.repair_blocks_json)) {
          repairBlocks = normalizeRepairBlocks(body.repair_blocks_json);
          faultRaw = serializeRepairBlocksToText(repairBlocks);
        } else {
          steps = Array.isArray(body.steps) ? _normalizeRepairStepsJS(body.steps) : (cur.steps || []);
          const [fR, cR, sR] = _formatRepairStepsRawJS(steps);
          faultRaw = steps.length ? fR : String(body.fault_symptom_raw || '').trim();
          causeRaw = steps.length ? cR : String(body.root_cause_raw || '').trim();
          solutionRaw = steps.length ? sR : String(body.solution_raw || '').trim();
          const exBlocks = normalizeRepairBlocks(cur.repair_blocks_json);
          repairBlocks = exBlocks.length
            ? exBlocks
            : convertLegacyStepsToBlocks(
                { repair_blocks_json: [], steps, fault_symptom_raw: faultRaw, root_cause_raw: causeRaw, solution_raw: solutionRaw },
                steps
              );
        }
        const stepsText = steps.map((s) => `${s.symptom} ${s.root_cause} ${s.solution}`).join(' ');
        const blocksText = serializeRepairBlocksToText(repairBlocks);
        const fullText = `${brandModel} ${coldCheckRaw} ${blocksText} ${faultRaw} ${causeRaw} ${solutionRaw} ${stepsText} ${noteRaw}`;
        const [compTags, faultCodes] = _extractRepairTagsJS(fullText, body.component_tags, body.fault_codes);
        const updated = {
          ...cur,
          ...body,
          id,
          brand_model: brandModel,
          cold_check_raw: coldCheckRaw,
          cold_check_json: coldRows,
          fault_symptom_raw: faultRaw,
          root_cause_raw: causeRaw,
          solution_raw: solutionRaw,
          note: noteRaw,
          status_code: sc,
          status_label: sl,
          component_tags: compTags,
          fault_codes: faultCodes,
          repair_blocks_json: repairBlocks,
          steps,
          updated_at: utcNowIso(),
        };
        snap.repair_cases[idx] = updated;
        await saveLocalSnapshot(snap);
        return _jsonResponse(updated);
      }
      if (m === 'DELETE') {
        snap.repair_cases.splice(idx, 1);
        snap.tombstones[`repair:${id}`] = utcNowIso();
        await saveLocalSnapshot(snap);
        return _jsonResponse({ deleted: true, id });
      }
    }

  function _mergeEnOverridesJS(curObj, incoming) {
    const out = (curObj && typeof curObj === 'object' && !Array.isArray(curObj)) ? { ...curObj } : {};
    if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) return out;
    Object.keys(incoming).forEach((k) => {
      const ck = String(k || '').trim();
      if (!ck) return;
      const val = String(incoming[k] || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\s+$/, '');
      if (val.trim()) out[ck] = val;
      else delete out[ck];
    });
    return out;
  }

  function _normalizeCustomSectionsJS(rawSecs) {
    if (!Array.isArray(rawSecs)) return [];
    const out = [];
    rawSecs.forEach((s, idx) => {
      if (!s || typeof s !== 'object') return;
      const title = String(s.title || '').trim();
      const content = String(s.content || '').replace(/\s+$/, '');
      const titleEn = String(s.title_en || '').trim();
      const contentEn = String(s.content_en || '').replace(/\s+$/, '');
      const imgs = Array.isArray(s.images) ? s.images.filter((im) => im && String(im.url || '').trim()) : [];
      if (!title && !content && !titleEn && !contentEn && !imgs.length) return;
      const style = ['info', 'warn', 'code', 'pitfall', 'qa'].includes(s.style) ? s.style : 'info';
      const obj = {
        id: String(s.id || '').trim() || `sec-${idx + 1}`,
        title: title || `MỤC ${String(idx + 1).padStart(2, '0')}`,
        style,
        content,
        images: imgs,
      };
      if (titleEn) obj.title_en = titleEn;
      if (contentEn) obj.content_en = contentEn;
      out.push(obj);
    });
    return out;
  }

    // ---- Knowledge Items CRUD ----
    if (p === '/api/knowledge-items' && m === 'POST') {
      const id = (body.id || '').trim() || _nextSeqId(snap.knowledge_items, 'KNW');
      const [sc, sl] = _normalizeStatus(body.status_code);
      const rec = {
        id,
        record_date: body.record_date || localDateKey(),
        source_group: body.source_group || 'Knowledge',
        topic_model: body.topic_model || id,
        category: body.category || '',
        key_takeaway: body.key_takeaway || '',
        core_concept_workflow: body.core_concept_workflow || '',
        why_question: body.why_question || '',
        actionable_application: body.actionable_application || '',
        note: body.note || '',
        status_code: sc,
        status_label: sl,
        component_tags: body.component_tags || [],
        custom_sections_json: body.custom_sections_json || [],
        drill_qa_json: body.drill_qa_json || [],
        attachments: [],
        created_at: utcNowIso(),
        updated_at: utcNowIso(),
      };
      delete snap.tombstones[`knowledge:${id}`];
      snap.knowledge_items.push(rec);
      await saveLocalSnapshot(snap);
      return _jsonResponse(rec, 201);
    }
    match = p.match(/^\/api\/knowledge-items\/([^/]+)\/status$/);
    if (match && m === 'PATCH') {
      const id = decodeURIComponent(match[1]);
      const rec = (snap.knowledge_items || []).find((r) => r.id === id);
      if (!rec) return _jsonResponse({ detail: 'Not found' }, 404);
      const [sc, sl] = _normalizeStatus(body.status_code);
      rec.status_code = sc;
      rec.status_label = sl;
      rec.updated_at = utcNowIso();
      await saveLocalSnapshot(snap);
      return _jsonResponse(rec);
    }
    match = p.match(/^\/api\/knowledge-items\/([^/]+)\/inline$/);
    if (match && m === 'PATCH') {
      const id = decodeURIComponent(match[1]);
      const rec = (snap.knowledge_items || []).find((r) => r.id === id);
      if (!rec) return _jsonResponse({ detail: 'Not found' }, 404);
      if (body.topic_model !== undefined && body.topic_model !== null) {
        const nextTopic = String(body.topic_model).trim();
        if (!nextTopic) return _jsonResponse({ detail: 'Chủ đề không được để trống' }, 400);
        rec.topic_model = nextTopic;
      }
      if (body.key_takeaway !== undefined && body.key_takeaway !== null) rec.key_takeaway = String(body.key_takeaway).trim();
      if (body.core_concept_workflow !== undefined && body.core_concept_workflow !== null) rec.core_concept_workflow = String(body.core_concept_workflow).replace(/\s+$/, '');
      if (body.why_question !== undefined && body.why_question !== null) rec.why_question = String(body.why_question).replace(/\s+$/, '');
      if (body.actionable_application !== undefined && body.actionable_application !== null) rec.actionable_application = String(body.actionable_application).replace(/\s+$/, '');
      if (body.note !== undefined && body.note !== null) rec.note = String(body.note).replace(/\s+$/, '');
      if (body.custom_sections_json !== undefined) rec.custom_sections_json = _normalizeCustomSectionsJS(body.custom_sections_json);
      if (body.en_overrides_json !== undefined) rec.en_overrides_json = _mergeEnOverridesJS(rec.en_overrides_json, body.en_overrides_json);
      rec.updated_at = utcNowIso();
      await saveLocalSnapshot(snap);
      return _jsonResponse(rec);
    }
    match = p.match(/^\/api\/knowledge-items\/([^/]+)$/);
    if (match) {
      const id = decodeURIComponent(match[1]);
      const idx = (snap.knowledge_items || []).findIndex((r) => r.id === id);
      if (idx < 0) return _jsonResponse({ detail: 'Not found' }, 404);
      if (m === 'PUT') {
        const cur = snap.knowledge_items[idx];
        const [sc, sl] = _normalizeStatus(body.status_code);
        snap.knowledge_items[idx] = {
          ...cur,
          ...body,
          id,
          en_overrides_json: body.en_overrides_json !== undefined ? _mergeEnOverridesJS(cur.en_overrides_json, body.en_overrides_json) : (cur.en_overrides_json || {}),
          status_code: sc,
          status_label: sl,
          updated_at: utcNowIso(),
        };
        await saveLocalSnapshot(snap);
        return _jsonResponse(snap.knowledge_items[idx]);
      }
      if (m === 'DELETE') {
        snap.knowledge_items.splice(idx, 1);
        snap.tombstones[`knowledge:${id}`] = utcNowIso();
        await saveLocalSnapshot(snap);
        return _jsonResponse({ deleted: true, id });
      }
    }

    // ---- PLC Notes CRUD ----
    if (p === '/api/plc-notes' && m === 'POST') {
      const id = (body.id || '').trim() || _nextSeqId(snap.plc_notes, 'PLC');
      const [sc, sl] = _normalizeStatus(body.status_code);
      const rec = {
        id,
        record_date: body.record_date || localDateKey(),
        plc_brand_platform: body.plc_brand_platform || 'Siemens TIA Portal',
        category: body.category || 'Khối hàm (FB/FC/OB)',
        title: body.title || id,
        core_summary: body.core_summary || '',
        pinout_json: body.pinout_json || [],
        code_snippet: body.code_snippet || '',
        common_pitfalls: body.common_pitfalls || '',
        interview_qa: body.interview_qa || '',
        custom_sections_json: _normalizeCustomSectionsJS(body.custom_sections_json || []),
        drill_qa_json: body.drill_qa_json || [],
        en_overrides_json: body.en_overrides_json || {},
        status_code: sc,
        status_label: sl,
        tags: body.tags || [],
        attachments: [],
        created_at: utcNowIso(),
        updated_at: utcNowIso(),
      };
      delete snap.tombstones[`plc:${id}`];
      snap.plc_notes.push(rec);
      await saveLocalSnapshot(snap);
      return _jsonResponse(rec, 201);
    }
    match = p.match(/^\/api\/plc-notes\/([^/]+)\/status$/);
    if (match && m === 'PATCH') {
      const id = decodeURIComponent(match[1]);
      const rec = (snap.plc_notes || []).find((r) => r.id === id);
      if (!rec) return _jsonResponse({ detail: 'Not found' }, 404);
      const [sc, sl] = _normalizeStatus(body.status_code);
      rec.status_code = sc;
      rec.status_label = sl;
      rec.updated_at = utcNowIso();
      await saveLocalSnapshot(snap);
      return _jsonResponse(rec);
    }
    match = p.match(/^\/api\/plc-notes\/([^/]+)\/inline$/);
    if (match && m === 'PATCH') {
      const id = decodeURIComponent(match[1]);
      const rec = (snap.plc_notes || []).find((r) => r.id === id);
      if (!rec) return _jsonResponse({ detail: 'Not found' }, 404);
      if (body.title !== undefined && body.title !== null) {
        const nextTitle = String(body.title).trim();
        if (!nextTitle) return _jsonResponse({ detail: 'Tiêu đề bài PLC không được để trống' }, 400);
        rec.title = nextTitle;
      }
      if (body.core_summary !== undefined && body.core_summary !== null) rec.core_summary = String(body.core_summary).replace(/\s+$/, '');
      if (body.code_snippet !== undefined && body.code_snippet !== null) rec.code_snippet = String(body.code_snippet).replace(/\s+$/, '');
      if (body.common_pitfalls !== undefined && body.common_pitfalls !== null) rec.common_pitfalls = String(body.common_pitfalls).replace(/\s+$/, '');
      if (body.interview_qa !== undefined && body.interview_qa !== null) rec.interview_qa = String(body.interview_qa).replace(/\s+$/, '');
      if (body.custom_sections_json !== undefined) rec.custom_sections_json = _normalizeCustomSectionsJS(body.custom_sections_json);
      if (body.en_overrides_json !== undefined) rec.en_overrides_json = _mergeEnOverridesJS(rec.en_overrides_json, body.en_overrides_json);
      rec.updated_at = utcNowIso();
      await saveLocalSnapshot(snap);
      return _jsonResponse(rec);
    }
    match = p.match(/^\/api\/plc-notes\/([^/]+)$/);
    if (match) {
      const id = decodeURIComponent(match[1]);
      const idx = (snap.plc_notes || []).findIndex((r) => r.id === id);
      if (idx < 0) return _jsonResponse({ detail: 'Not found' }, 404);
      if (m === 'PUT') {
        const cur = snap.plc_notes[idx];
        const [sc, sl] = _normalizeStatus(body.status_code);
        snap.plc_notes[idx] = {
          ...cur,
          ...body,
          id,
          en_overrides_json: body.en_overrides_json !== undefined ? _mergeEnOverridesJS(cur.en_overrides_json, body.en_overrides_json) : (cur.en_overrides_json || {}),
          status_code: sc,
          status_label: sl,
          updated_at: utcNowIso(),
        };
        await saveLocalSnapshot(snap);
        return _jsonResponse(snap.plc_notes[idx]);
      }
      if (m === 'DELETE') {
        snap.plc_notes.splice(idx, 1);
        snap.tombstones[`plc:${id}`] = utcNowIso();
        await saveLocalSnapshot(snap);
        return _jsonResponse({ deleted: true, id });
      }
    }

    // ---- Network Notes CRUD ----
    if (p === '/api/network-notes' && m === 'POST') {
      const id = (body.id || '').trim() || _nextSeqId(snap.network_notes, 'NET');
      const [sc, sl] = _normalizeStatus(body.status_code);
      const rec = {
        id,
        record_date: body.record_date || localDateKey(),
        protocol: body.protocol || 'Modbus RTU/TCP',
        target_device: body.target_device || id,
        physical_wiring: body.physical_wiring || '',
        comm_settings: body.comm_settings || '',
        register_map_json: body.register_map_json || [],
        test_script_code: body.test_script_code || '',
        troubleshooting_tips: body.troubleshooting_tips || '',
        custom_sections_json: _normalizeCustomSectionsJS(body.custom_sections_json || []),
        drill_qa_json: body.drill_qa_json || [],
        en_overrides_json: body.en_overrides_json || {},
        status_code: sc,
        status_label: sl,
        tags: body.tags || [],
        attachments: [],
        created_at: utcNowIso(),
        updated_at: utcNowIso(),
      };
      delete snap.tombstones[`network:${id}`];
      snap.network_notes.push(rec);
      await saveLocalSnapshot(snap);
      return _jsonResponse(rec, 201);
    }
    match = p.match(/^\/api\/network-notes\/([^/]+)\/status$/);
    if (match && m === 'PATCH') {
      const id = decodeURIComponent(match[1]);
      const rec = (snap.network_notes || []).find((r) => r.id === id);
      if (!rec) return _jsonResponse({ detail: 'Not found' }, 404);
      const [sc, sl] = _normalizeStatus(body.status_code);
      rec.status_code = sc;
      rec.status_label = sl;
      rec.updated_at = utcNowIso();
      await saveLocalSnapshot(snap);
      return _jsonResponse(rec);
    }
    match = p.match(/^\/api\/network-(?:notes|configs)\/([^/]+)\/inline$/);
    if (match && m === 'PATCH') {
      const id = decodeURIComponent(match[1]);
      const rec = (snap.network_notes || []).find((r) => r.id === id);
      if (!rec) return _jsonResponse({ detail: 'Not found' }, 404);
      if (body.target_device !== undefined && body.target_device !== null) {
        const nextDev = String(body.target_device).trim();
        if (!nextDev) return _jsonResponse({ detail: 'Tên thiết bị đích không được để trống' }, 400);
        rec.target_device = nextDev;
      }
      if (body.physical_wiring !== undefined && body.physical_wiring !== null) rec.physical_wiring = String(body.physical_wiring).replace(/\s+$/, '');
      if (body.comm_settings !== undefined && body.comm_settings !== null) rec.comm_settings = String(body.comm_settings).replace(/\s+$/, '');
      if (body.test_script_code !== undefined && body.test_script_code !== null) rec.test_script_code = String(body.test_script_code).replace(/\s+$/, '');
      if (body.troubleshooting_tips !== undefined && body.troubleshooting_tips !== null) rec.troubleshooting_tips = String(body.troubleshooting_tips).replace(/\s+$/, '');
      if (body.custom_sections_json !== undefined) rec.custom_sections_json = _normalizeCustomSectionsJS(body.custom_sections_json);
      if (body.en_overrides_json !== undefined) rec.en_overrides_json = _mergeEnOverridesJS(rec.en_overrides_json, body.en_overrides_json);
      rec.updated_at = utcNowIso();
      await saveLocalSnapshot(snap);
      return _jsonResponse(rec);
    }
    match = p.match(/^\/api\/network-notes\/([^/]+)$/);
    if (match) {
      const id = decodeURIComponent(match[1]);
      const idx = (snap.network_notes || []).findIndex((r) => r.id === id);
      if (idx < 0) return _jsonResponse({ detail: 'Not found' }, 404);
      if (m === 'PUT') {
        const cur = snap.network_notes[idx];
        const [sc, sl] = _normalizeStatus(body.status_code);
        snap.network_notes[idx] = {
          ...cur,
          ...body,
          id,
          en_overrides_json: body.en_overrides_json !== undefined ? _mergeEnOverridesJS(cur.en_overrides_json, body.en_overrides_json) : (cur.en_overrides_json || {}),
          status_code: sc,
          status_label: sl,
          updated_at: utcNowIso(),
        };
        await saveLocalSnapshot(snap);
        return _jsonResponse(snap.network_notes[idx]);
      }
      if (m === 'DELETE') {
        snap.network_notes.splice(idx, 1);
        snap.tombstones[`network:${id}`] = utcNowIso();
        await saveLocalSnapshot(snap);
        return _jsonResponse({ deleted: true, id });
      }
    }

    // ---- Attachments & Camera Capture (compressed DataURL 1280px) ----
    if (p === '/api/attachments/upload' && m === 'POST' && body instanceof FormData) {
      const file = body.get('file');
      const parentType = String(body.get('parent_type') || 'repair');
      const parentId = String(body.get('parent_id') || '');
      const caption = String(body.get('caption') || 'Ảnh chụp thiết bị');
      const dataUrl = await _fileToCompressedDataUrl(file);
      const targetList =
        parentType === 'repair' ? snap.repair_cases
          : (parentType === 'knowledge' ? snap.knowledge_items
            : (parentType === 'plc' ? snap.plc_notes : snap.network_notes));
      const parentRec = (targetList || []).find((x) => x.id === parentId);
      if (!parentRec) return _jsonResponse({ detail: 'Record not found' }, 404);
      const att = {
        attachment_id: Date.now(),
        parent_type: parentType,
        parent_id: parentId,
        file_path: dataUrl,
        caption,
        created_at: utcNowIso(),
      };
      parentRec.attachments = [...(parentRec.attachments || []), att];
      parentRec.updated_at = utcNowIso();
      await saveLocalSnapshot(snap);
      return _jsonResponse(att, 201);
    }
    match = p.match(/^\/api\/attachments\/([^/]+)$/);
    if (match && m === 'DELETE') {
      const aid = Number(match[1]);
      [snap.repair_cases, snap.knowledge_items, snap.plc_notes, snap.network_notes].forEach((arr) => {
        (arr || []).forEach((rec) => {
          const before = (rec.attachments || []).length;
          rec.attachments = (rec.attachments || []).filter((a) => Number(a.attachment_id) !== aid);
          if (rec.attachments.length !== before) rec.updated_at = utcNowIso();
        });
      });
      await saveLocalSnapshot(snap);
      return _jsonResponse({ deleted: true, attachment_id: aid });
    }
    if (p === '/api/canvas-images/upload' && m === 'POST' && body instanceof FormData) {
      const dataUrl = await _fileToCompressedDataUrl(body.get('file'));
      return _jsonResponse({ url: dataUrl }, 201);
    }

    // ---- Sections, Scratchpads, Review Progress, Categories, Cross-Ref ----
    match = p.match(/^\/api\/sections\/([^/]+)\/([^/]+)$/);
    if (match && m === 'PATCH') {
      const kind = decodeURIComponent(match[1]);
      const id = decodeURIComponent(match[2]);
      const list = kind === 'knowledge' ? snap.knowledge_items : (kind === 'plc' ? snap.plc_notes : snap.network_notes);
      const rec = (list || []).find((r) => r.id === id);
      if (!rec) return _jsonResponse({ detail: 'Not found' }, 404);
      if (body.custom_sections_json !== undefined) {
        const secs = _normalizeCustomSectionsJS(body.custom_sections_json);
        rec.custom_sections_json = secs;
        if (kind === 'plc') {
          const findC = (stList) => (secs.find((s) => stList.includes(s.style) && s.content) || {}).content;
          rec.core_summary = findC(['warn', 'info']) ?? (rec.core_summary || '');
          rec.code_snippet = findC(['code']) ?? (rec.code_snippet || '');
          rec.common_pitfalls = findC(['pitfall']) ?? (rec.common_pitfalls || '');
          rec.interview_qa = findC(['qa']) ?? (rec.interview_qa || '');
        } else if (kind === 'network') {
          const findC = (stList) => (secs.find((s) => stList.includes(s.style) && s.content) || {}).content;
          rec.physical_wiring = findC(['warn']) ?? (rec.physical_wiring || '');
          rec.comm_settings = findC(['info']) ?? (rec.comm_settings || '');
          rec.test_script_code = findC(['code']) ?? (rec.test_script_code || '');
          rec.troubleshooting_tips = findC(['pitfall']) ?? (rec.troubleshooting_tips || '');
        }
      }
      rec.updated_at = utcNowIso();
      await saveLocalSnapshot(snap);
      return _jsonResponse(rec);
    }
    match = p.match(/^\/api\/scratchpads\/([^/]+)$/);
    if (match) {
      const ws = decodeURIComponent(match[1]);
      snap.scratchpads = snap.scratchpads || {};
      if (m === 'GET') return _jsonResponse(snap.scratchpads[ws] || { workspace: ws, content: '', images_json: [], font_mode: 'sans' });
      snap.scratchpads[ws] = { workspace: ws, content: body.content || '', images_json: body.images_json || [], font_mode: body.font_mode || 'sans', updated_at: utcNowIso() };
      await saveLocalSnapshot(snap);
      return _jsonResponse(snap.scratchpads[ws]);
    }
    if (p === '/api/review-progress') {
      snap.review_progress = snap.review_progress || {};
      if (m === 'POST') {
        const prev = snap.review_progress[body.card_key] || { attempts: 0, correct_streak: 0 };
        snap.review_progress[body.card_key] = {
          card_key: body.card_key,
          item_kind: body.item_kind,
          item_id: body.item_id,
          rating: body.rating,
          attempts: Number(prev.attempts || 0) + 1,
          correct_streak: body.rating === 'mastered' ? Number(prev.correct_streak || 0) + 1 : 0,
          last_reviewed: utcNowIso(),
        };
        await saveLocalSnapshot(snap);
        return _jsonResponse(snap.review_progress[body.card_key]);
      }
      if (m === 'DELETE') {
        const ik = urlObj.searchParams.get('item_kind');
        const iid = urlObj.searchParams.get('item_id');
        Object.keys(snap.review_progress).forEach((k) => {
          const rp = snap.review_progress[k];
          if ((!ik || rp.item_kind === ik) && (!iid || rp.item_id === iid)) delete snap.review_progress[k];
        });
        await saveLocalSnapshot(snap);
        return _jsonResponse({ reset: true });
      }
    }
    if (p === '/api/flashcards/evaluate-answer' && m === 'POST') {
      const offlineRes = evaluateFlashcardOfflineJS(body.reference_answer || '', body.user_answer || '');
      const mode = String(body.mode || 'auto').trim().toLowerCase();
      if (mode !== 'offline' && String(body.user_answer || '').trim()) {
        const errBox = {};
        const aiOut = await _callGeminiJsonDirect(_buildFlashcardGeminiPromptJS(body), body.api_key || '', errBox);
        if (aiOut && typeof aiOut === 'object' && ('overall_score' in aiOut || 'note_match_score' in aiOut || 'verdict' in aiOut)) {
          return _jsonResponse({
            ..._normalizeGeminiFlashcardEval(aiOut, offlineRes),
            used_model: errBox.model || '',
            used_endpoint: errBox.endpoint || '',
          });
        }
        return _jsonResponse({
          ...offlineRes,
          ai_error: errBox.error || 'AI trả về dữ liệu chấm điểm không hợp lệ',
          ai_http_status: errBox.http_status || 0,
          ai_endpoint: errBox.endpoint || '',
        });
      }
      return _jsonResponse(offlineRes);
    }
    if (p === '/api/flashcards/follow-up' && m === 'POST') {
      const offlineRes = buildFlashcardFollowUpOfflineJS(
        body.item_kind || '',
        body.record_title || '',
        body.question || '',
        body.reference_answer || ''
      );
      const errBox = {};
      const aiOut = await _callGeminiJsonDirect(_buildFlashcardFollowUpGeminiPromptJS(body), body.api_key || '', errBox);
      if (aiOut && typeof aiOut === 'object' && String(aiOut.followup_question || '').trim()) {
        return _jsonResponse({
          engine: 'gemini',
          used_model: errBox.model || '',
          used_endpoint: errBox.endpoint || '',
          focus_tag: String(aiOut.focus_tag || offlineRes.focus_tag).trim(),
          followup_question: String(aiOut.followup_question).trim(),
          model_answer: String(aiOut.model_answer || offlineRes.model_answer).trim(),
        });
      }
      return _jsonResponse({
        ...offlineRes,
        ai_error: errBox.error || '',
        ai_http_status: errBox.http_status || 0,
        ai_endpoint: errBox.endpoint || '',
      });
    }
    match = p.match(/^\/api\/workspace-categories\/([^/]+)\/reset$/);
    if (match && m === 'POST') {
      const sc = decodeURIComponent(match[1]);
      const defItems = (DEFAULT_WORKSPACE_CATEGORIES[sc] || []).map((it) => ({ ...it }));
      snap.workspace_categories = snap.workspace_categories || {};
      snap.workspace_categories[sc] = defItems;
      await saveLocalSnapshot(snap);
      return _jsonResponse({ ..._bootstrapPayloadFromSnap(snap), scope: sc, items: defItems });
    }
    match = p.match(/^\/api\/workspace-categories\/([^/]+)$/);
    if (match && m === 'PUT') {
      const sc = decodeURIComponent(match[1]).trim().toLowerCase();
      snap.workspace_categories = snap.workspace_categories || {};
      const oldItems = Array.isArray(snap.workspace_categories[sc]) && snap.workspace_categories[sc].length
        ? snap.workspace_categories[sc]
        : (DEFAULT_WORKSPACE_CATEGORIES[sc] || []);
      const oldMap = new Map(oldItems.map((x) => [x.key, x.label]));
      const renamePairs = [];
      const seenKeys = new Set();
      const newItems = [];
      (body.items || []).forEach((it) => {
        const rawLbl = String(it.label || it.key || '').trim();
        if (!rawLbl) return;
        const origK = String(it.original_key || '').trim();
        let k = '';
        let lbl = rawLbl.toUpperCase();
        if (origK && oldMap.has(origK)) {
          if (sc === 'repair' || sc === 'knowledge') {
            k = origK;
          } else if (rawLbl.toUpperCase() === String(oldMap.get(origK) || '').toUpperCase() && rawLbl === origK) {
            k = origK;
            lbl = oldMap.get(origK);
          } else if (rawLbl.toUpperCase() === String(oldMap.get(origK) || '').toUpperCase()) {
            k = origK;
          } else {
            k = rawLbl;
            if (k !== origK) renamePairs.push([origK, k]);
          }
        } else {
          k = String(it.key || '').trim() || rawLbl;
        }
        if (seenKeys.has(k.toLowerCase())) return;
        seenKeys.add(k.toLowerCase());
        newItems.push({ key: k, label: lbl });
      });
      if (!newItems.length) return _jsonResponse({ detail: 'Phải giữ lại ít nhất 1 danh mục' }, 400);

      const scopeColMap = {
        repair: [snap.repair_cases || [], 'device_category'],
        knowledge: [snap.knowledge_items || [], 'source_group'],
        plc: [snap.plc_notes || [], 'category'],
        network: [snap.network_notes || [], 'protocol'],
        english: [snap.english_cards || [], 'category'],
      };
      const pair = scopeColMap[sc];
      if (pair) {
        const [arr, col] = pair;
        const nowIso = utcNowIso();
        renamePairs.forEach(([oldK, newK]) => {
          arr.forEach((rec) => {
            if (rec && rec[col] === oldK) {
              rec[col] = newK;
              rec.updated_at = nowIso;
            }
          });
        });
        const validKeys = new Set(newItems.map((x) => x.key));
        const renamedOld = new Set(renamePairs.map(([ok]) => ok));
        const fallbackKey = (body.fallback_key && validKeys.has(body.fallback_key)) ? body.fallback_key : newItems[0].key;
        const removedKeys = new Set(oldItems.map((x) => x.key).filter((ok) => !validKeys.has(ok) && !renamedOld.has(ok)));
        if (removedKeys.size) {
          arr.forEach((rec) => {
            if (rec && removedKeys.has(rec[col])) {
              rec[col] = fallbackKey;
              rec.updated_at = nowIso;
            }
          });
        }
      }
      snap.workspace_categories[sc] = newItems;
      await saveLocalSnapshot(snap);
      return _jsonResponse({ ..._bootstrapPayloadFromSnap(snap), scope: sc, items: newItems });
    }
    match = p.match(/^\/api\/records\/([^/]+)\/([^/]+)\/category$/);
    if (match && m === 'PATCH') {
      const kind = decodeURIComponent(match[1]);
      const id = decodeURIComponent(match[2]);
      const cat = String(body.category_key || '').trim();
      const map = { repair: [snap.repair_cases, 'device_category'], knowledge: [snap.knowledge_items, 'source_group'], plc: [snap.plc_notes, 'category'], network: [snap.network_notes, 'protocol'] };
      const pair = map[kind];
      if (!pair) return _jsonResponse({ detail: 'Unknown kind' }, 400);
      const rec = (pair[0] || []).find((x) => x.id === id);
      if (!rec) return _jsonResponse({ detail: 'Not found' }, 404);
      rec[pair[1]] = cat;
      rec.updated_at = utcNowIso();
      await saveLocalSnapshot(snap);
      return _jsonResponse(rec);
    }
    match = p.match(/^\/api\/cross-reference\/(.+)$/);
    if (match && m === 'GET') {
      const clean = decodeURIComponent(match[1]).trim();
      const low = clean.toLowerCase();
      const hasTag = (arr) => (arr || []).some((t) => String(t || '').trim().toLowerCase() === low);
      return _jsonResponse({
        tag: clean,
        repair_cases: (snap.repair_cases || []).filter((r) => hasTag(r.component_tags) || hasTag(r.fault_codes)),
        knowledge_items: (snap.knowledge_items || []).filter((k) => hasTag(k.component_tags)),
        plc_notes: (snap.plc_notes || []).filter((n) => hasTag(n.tags)),
        network_notes: (snap.network_notes || []).filter((n) => hasTag(n.tags)),
      });
    }

    // ---- Legacy Quick Vocab Modal (/api/en/vocabulary) ----
    if (p === '/api/en/vocabulary' && m === 'POST') {
      const viTerm = String(body.vi_term || '').trim();
      const enTerm = String(body.en_term || '').trim();
      if (!viTerm || !enTerm) return _jsonResponse({ detail: 'Missing vi_term or en_term' }, 400);
      snap.english_cards = snap.english_cards || [];
      let card = snap.english_cards.find((c) => String(c.term || '').trim().toLowerCase() === enTerm.toLowerCase());
      if (card) {
        card.meaning_vi = viTerm;
        if (body.example_en) card.example_en = body.example_en;
        if (body.example_vi) card.example_vi = body.example_vi;
        if (body.source_ref) card.linked_record_id = body.source_ref;
        card.updated_at = utcNowIso();
      } else {
        const cid = _nextSeqId(snap.english_cards, 'ENG');
        card = {
          id: cid,
          term: enTerm,
          ipa: '/.../',
          word_class: enTerm.split(/\s+/).length >= 4 ? 'Lexical Chunk' : 'Noun',
          category: _normalizeEnCat(body.category || '', enTerm),
          meaning_vi: viTerm,
          collocations: '',
          example_en: body.example_en || '',
          example_vi: body.example_vi || '',
          linked_record_id: body.source_ref || '',
          srs_stage: 'new',
          interval_days: 0,
          ease_factor: 2.5,
          repetitions: 0,
          next_review_at: '',
          last_reviewed_at: '',
          created_at: utcNowIso(),
          updated_at: utcNowIso(),
        };
        delete snap.tombstones[`english_card:${cid}`];
        snap.english_cards.unshift(card);
      }
      await saveLocalSnapshot(snap);
      const item = (snap.english_vocab || []).find((v) => String(v.term_or_chunk || '').toLowerCase() === enTerm.toLowerCase()) || card;
      return _jsonResponse({ item, ..._bootstrapPayloadFromSnap(snap) }, 201);
    }
    match = p.match(/^\/api\/en\/vocabulary\/([^/]+)$/);
    if (match && m === 'DELETE') {
      const rawId = decodeURIComponent(match[1]).trim();
      snap.english_cards = snap.english_cards || [];
      let idx = snap.english_cards.findIndex((c) => String(c.id) === rawId);
      if (idx < 0) {
        const vocabEntry = (snap.en_vocabulary || []).find((v) => String(v.id) === rawId || String(v.card_id || '') === rawId);
        if (vocabEntry) {
          if (vocabEntry.card_id) {
            idx = snap.english_cards.findIndex((c) => String(c.id) === String(vocabEntry.card_id));
          }
          if (idx < 0 && vocabEntry.en_term) {
            const targetTerm = String(vocabEntry.en_term).trim().toLowerCase();
            idx = snap.english_cards.findIndex((c) => !_isRoadmapCardJS(c) && String(c.term || '').trim().toLowerCase() === targetTerm);
            if (idx < 0) {
              idx = snap.english_cards.findIndex((c) => String(c.term || '').trim().toLowerCase() === targetTerm);
            }
          }
        }
      }
      if (idx >= 0) {
        const removed = snap.english_cards.splice(idx, 1)[0];
        if (removed?.id) snap.tombstones[`english_card:${removed.id}`] = utcNowIso();
        await saveLocalSnapshot(snap);
      }
      return _jsonResponse({ deleted: true, ..._bootstrapPayloadFromSnap(snap) });
    }

    // ---- English SRS Cards, Review, Combat & AI Config (100% Independent Offline) ----
    if (p === '/api/english/ai-config') {
      if (m === 'GET') {
        const cfg = getAiConfig();
        const k = cfg.gemini_api_key || '';
        return _jsonResponse({ has_key: Boolean(k), masked_key: k ? `${k.slice(0, 6)}...${k.slice(-4)}` : '', model: cfg.gemini_model || 'gemini-3.5-flash-lite' });
      }
      const rawIn = String(body.gemini_api_key || '').trim();
      const cleanedIn = rawIn === '__KEEP__' ? '__KEEP__' : _sanitizeGeminiKeyJS(rawIn);
      if (cleanedIn && cleanedIn !== '__KEEP__') {
        const badMsg = _validateGeminiKeyJS(cleanedIn);
        if (badMsg) return _jsonResponse({ detail: badMsg, error: badMsg }, 400);
      }
      const saved = saveAiConfig(cleanedIn, body.gemini_model);
      const k = saved.gemini_api_key || '';
      return _jsonResponse({ saved: true, has_key: Boolean(k), masked_key: k ? `${k.slice(0, 6)}...${k.slice(-4)}` : '', model: saved.gemini_model });
    }
    if (p === '/api/english/ai-config/test' && m === 'POST') {
      const cfg = getAiConfig();
      const rawIn = String(body.gemini_api_key || '').trim();
      const rawKey = rawIn === '__KEEP__' ? '__KEEP__' : _sanitizeGeminiKeyJS(rawIn);
      const testKey = (rawKey && rawKey !== '__KEEP__') ? rawKey : _sanitizeGeminiKeyJS(cfg.gemini_api_key || '');
      const testModel = String(body.gemini_model || cfg.gemini_model || 'gemini-3.5-flash-lite').trim() || 'gemini-3.5-flash-lite';
      if (!testKey) {
        return _jsonResponse({ ok: false, http_status: 0, model: testModel, endpoint: '', error: 'Chưa nhập hoặc chưa lưu Gemini API Key.' });
      }
      const badMsg = _validateGeminiKeyJS(testKey);
      if (badMsg) {
        return _jsonResponse({ ok: false, http_status: 400, model: testModel, endpoint: '', error: badMsg });
      }
      const out = await _callGeminiJsonDetailedDirect('Reply with ONLY valid JSON: {"ok": true, "pong": "ready"}', testKey, testModel);
      if (out.data !== null) {
        const epLabel = out.endpoint || 'Google AI';
        return _jsonResponse({
          ok: true,
          http_status: 200,
          model: out.model,
          endpoint: epLabel,
          message: `✓ Kết nối thành công (Model: ${out.model} · Endpoint: ${epLabel})`,
        });
      }
      return _jsonResponse({
        ok: false,
        http_status: out.http_status || 0,
        model: out.model || testModel,
        endpoint: out.endpoint || '',
        error: out.error || (out.http_status ? `HTTP ${out.http_status}: Không thể kết nối máy chủ AI` : 'Không thể kết nối tới máy chủ AI'),
      });
    }
    if (p === '/api/english/cards' && m === 'POST') {
      const ext = _normalizeEnglishCardExtendedJS(body);
      const chunkEnVal = ext.chunk_en;
      const sitViVal = ext.situation_vi;
      const term = String(body.term || '').trim() || chunkEnVal;
      const meaningVi = String(body.meaning_vi || '').trim() || sitViVal;
      if (!term || !meaningVi) {
        return _jsonResponse({ detail: 'Thiếu term/chunk_en hoặc meaning_vi/situation_vi' }, 422);
      }
      snap.english_cards = snap.english_cards || [];
      const explicitId = String(body.id || '').trim();
      let existingIdx = explicitId ? snap.english_cards.findIndex((c) => String(c.id) === explicitId) : -1;
      if (existingIdx < 0) {
        existingIdx = snap.english_cards.findIndex((c) => String(c.term || '').trim().toLowerCase() === term.toLowerCase());
      }
      let card;
      if (existingIdx >= 0) {
        const prev = _sanitizeEnglishCardForPersist(snap.english_cards[existingIdx]);
        card = _sanitizeEnglishCardForPersist({
          ...prev,
          term,
          ipa: body.ipa || prev.ipa || '',
          word_class: body.word_class || prev.word_class || 'Noun',
          category: _normalizeEnCat(body.category || prev.category, term),
          meaning_vi: meaningVi,
          collocations: body.collocations !== undefined ? body.collocations : prev.collocations,
          example_en: body.example_en || chunkEnVal || prev.example_en || '',
          example_vi: body.example_vi || sitViVal || prev.example_vi || '',
          linked_record_id: body.linked_record_id || prev.linked_record_id || '',
          tag: body.tag !== undefined ? ext.tag : prev.tag,
          card_type: body.card_type !== undefined ? ext.card_type : prev.card_type,
          situation_vi: body.situation_vi !== undefined ? ext.situation_vi : prev.situation_vi,
          chunk_en: body.chunk_en !== undefined ? ext.chunk_en : prev.chunk_en,
          visual_cue: body.visual_cue !== undefined ? ext.visual_cue : prev.visual_cue,
          phonetic_alert: body.phonetic_alert !== undefined ? ext.phonetic_alert : prev.phonetic_alert,
          keywords: body.keywords !== undefined ? ext.keywords : prev.keywords,
          slots: (body.slots !== undefined || body.slot_swaps !== undefined) ? ext.slots : prev.slots,
          track: (body.track !== undefined || body.is_roadmap !== undefined) ? ext.track : prev.track,
          lesson_day: (body.lesson_day !== undefined || body.tag !== undefined) ? ext.lesson_day : prev.lesson_day,
          updated_at: utcNowIso(),
        });
        snap.english_cards[existingIdx] = card;
      } else {
        const id = explicitId || _nextSeqId(snap.english_cards, 'ENG');
        const defaultWc = ext.card_type === 'slot_swap' ? 'Slot Swap' : (chunkEnVal ? 'Sentence Chunk' : 'Noun');
        card = _sanitizeEnglishCardForPersist({
          id,
          term,
          ipa: body.ipa || '',
          word_class: body.word_class || defaultWc,
          category: _normalizeEnCat(body.category || '', term),
          meaning_vi: meaningVi,
          collocations: body.collocations || (ext.keywords.length ? ext.keywords.join(', ') : ''),
          example_en: body.example_en || chunkEnVal || '',
          example_vi: body.example_vi || sitViVal || '',
          linked_record_id: body.linked_record_id || '',
          ...ext,
          srs_stage: body.srs_stage || 'new',
          interval_days: 0,
          ease_factor: 2.5,
          repetitions: 0,
          next_review_at: '',
          last_reviewed_at: '',
          created_at: utcNowIso(),
          updated_at: utcNowIso(),
        });
        delete snap.tombstones[`english_card:${id}`];
        snap.english_cards.unshift(card);
      }
      await saveLocalSnapshot(snap);
      return _jsonResponse({ card, item: card, ..._bootstrapPayloadFromSnap(snap) }, 201);
    }
    match = p.match(/^\/api\/english\/cards\/([^/]+)\/review$/);
    if (match && m === 'POST') {
      const cid = decodeURIComponent(match[1]);
      const card = (snap.english_cards || []).find((c) => c.id === cid);
      if (!card) return _jsonResponse({ detail: 'Card not found' }, 404);
      const grade = Number(body.grade || 3);
      let ef = Number(card.ease_factor || 2.5);
      let ivl = Number(card.interval_days || 0);
      let reps = Number(card.repetitions || 0);
      const now = new Date();
      let stage = 'review';
      let nextDate = new Date(now);
      let xp = 12;
      if (grade === 1) {
        reps = 0; ivl = 0; ef = Math.max(1.3, Number((ef - 0.2).toFixed(2))); stage = 'learning'; xp = 5;
        nextDate = new Date(now.getTime() + 10 * 60000);
      } else if (grade === 2) {
        if (ivl < 1) ivl = 1;
        else if (ivl < 2) ivl = 2;
        else if (ivl < 3) ivl = 3;
        else ivl = Math.max(Math.floor(ivl) + 1, Math.round(ivl * 1.25));
        reps = Math.max(1, reps + 1);
        ef = Math.max(1.3, Number((ef - 0.12).toFixed(2)));
        stage = ivl >= 21 ? 'mastered' : (ivl >= 3 ? 'review' : 'learning');
        xp = 8;
        nextDate.setDate(nextDate.getDate() + ivl);
      } else if (grade === 3) {
        ivl = (reps === 0 || ivl <= 0) ? 1 : ((reps === 1 || ivl <= 1.5) ? 3 : Math.max(4, Math.round(ivl * ef)));
        reps += 1; stage = ivl >= 21 ? 'mastered' : (ivl <= 1 ? 'learning' : 'review'); xp = 12;
        nextDate.setDate(nextDate.getDate() + ivl);
      } else {
        ivl = Math.max(4, Math.round(Math.max(1, ivl) * ef * 1.3));
        reps += 1; ef = Number(Math.min(3.2, ef + 0.15).toFixed(2));
        stage = ivl >= 21 ? 'mastered' : 'review'; xp = 15;
        nextDate.setDate(nextDate.getDate() + ivl);
      }
      const modeStepMap = { audio_reflex: 'A', combat_reflex: 'B', slot_swap: 'C' };
      const stepLetter = modeStepMap[String(body.mode || '').trim().toLowerCase()] || '';
      const stepSet = new Set(_normalizeStepsDoneJS(card.steps_done));
      if (stepLetter) stepSet.add(stepLetter);
      card.steps_done = ['A', 'B', 'C'].filter((s) => stepSet.has(s));
      card.srs_stage = stage;
      card.interval_days = ivl;
      card.ease_factor = ef;
      card.repetitions = reps;
      card.last_reviewed_at = localDateTimeStr(now);
      card.next_review_at = localDateTimeStr(nextDate);
      card.updated_at = utcNowIso();
      _recordStreakHit(snap, 1, 0, xp);
      await saveLocalSnapshot(snap);
      return _jsonResponse({ card, ..._bootstrapPayloadFromSnap(snap) });
    }
    match = p.match(/^\/api\/english\/cards\/([^/]+)\/reset$/);
    if (match && m === 'POST') {
      const cid = decodeURIComponent(match[1]);
      const card = (snap.english_cards || []).find((c) => c.id === cid);
      if (!card) return _jsonResponse({ detail: 'Card not found' }, 404);
      card.srs_stage = 'new'; card.interval_days = 0; card.ease_factor = 2.5; card.repetitions = 0; card.next_review_at = ''; card.last_reviewed_at = ''; card.steps_done = []; card.updated_at = utcNowIso();
      await saveLocalSnapshot(snap);
      return _jsonResponse({ card, ..._bootstrapPayloadFromSnap(snap) });
    }
    if (p === '/api/english/cards/delete-batch' && m === 'POST') {
      const targetIds = new Set((body.ids || []).map((x) => String(x || '').trim()).filter(Boolean));
      const before = (snap.english_cards || []).length;
      const kept = [];
      (snap.english_cards || []).forEach((c) => {
        if (targetIds.has(String(c.id || '').trim())) {
          snap.tombstones[`english_card:${c.id}`] = utcNowIso();
        } else {
          kept.push(c);
        }
      });
      snap.english_cards = kept;
      await saveLocalSnapshot(snap);
      return _jsonResponse({ deleted_count: before - kept.length, ..._bootstrapPayloadFromSnap(snap) });
    }
    match = p.match(/^\/api\/english\/cards\/([^/]+)$/);
    if (match) {
      const cid = decodeURIComponent(match[1]);
      const idx = (snap.english_cards || []).findIndex((c) => c.id === cid);
      if (idx < 0) return _jsonResponse({ detail: 'Card not found' }, 404);
      if (m === 'PUT') {
        const prev = _sanitizeEnglishCardForPersist(snap.english_cards[idx]);
        const mergedForExt = { ...prev, ...body, id: cid };
        const extBody = _normalizeEnglishCardExtendedJS(mergedForExt);
        let nextTerm = String(body.term !== undefined ? body.term : prev.term || '').trim();
        let nextMeaning = String(body.meaning_vi !== undefined ? body.meaning_vi : prev.meaning_vi || '').trim();
        let nextExEn = String(body.example_en !== undefined ? body.example_en : prev.example_en || '').trim();
        let nextExVi = String(body.example_vi !== undefined ? body.example_vi : prev.example_vi || '').trim();
        let nextChunk = body.chunk_en !== undefined && body.chunk_en !== null ? extBody.chunk_en : prev.chunk_en;
        let nextSit = body.situation_vi !== undefined && body.situation_vi !== null ? extBody.situation_vi : prev.situation_vi;

        if (_isRoadmapCardJS(mergedForExt)) {
          const oldTerm = String(prev.term || '').trim();
          const oldChunk = String(prev.chunk_en || '').trim();
          const oldMeaning = String(prev.meaning_vi || '').trim();
          const oldSit = String(prev.situation_vi || '').trim();
          const chunkChanged = Boolean(nextChunk) && nextChunk !== oldChunk;
          const termChanged = Boolean(nextTerm) && nextTerm !== oldTerm;
          if (chunkChanged && !termChanged) {
            nextTerm = nextChunk;
            nextExEn = nextChunk;
          } else if (termChanged && !chunkChanged) {
            nextChunk = nextTerm;
            if (!nextExEn || nextExEn === oldChunk || nextExEn === oldTerm) nextExEn = nextTerm;
          } else if (!nextChunk && nextTerm) {
            nextChunk = nextTerm;
          }

          const sitChanged = Boolean(nextSit) && nextSit !== oldSit;
          const meaningChanged = Boolean(nextMeaning) && nextMeaning !== oldMeaning;
          if (sitChanged && !meaningChanged) {
            nextMeaning = nextSit;
            nextExVi = nextSit;
          } else if (meaningChanged && !sitChanged) {
            nextSit = nextMeaning;
            if (!nextExVi || nextExVi === oldSit || nextExVi === oldMeaning) nextExVi = nextMeaning;
          } else if (!nextSit && nextMeaning) {
            nextSit = nextMeaning;
          }
        }

        snap.english_cards[idx] = _sanitizeEnglishCardForPersist({
          ...prev,
          ...body,
          id: cid,
          term: nextTerm || nextChunk || prev.term,
          meaning_vi: nextMeaning || nextSit || prev.meaning_vi,
          example_en: nextExEn || nextChunk,
          example_vi: nextExVi || nextSit,
          tag: body.tag !== undefined && body.tag !== null ? extBody.tag : prev.tag,
          card_type: body.card_type !== undefined && body.card_type !== null ? extBody.card_type : prev.card_type,
          situation_vi: nextSit,
          chunk_en: nextChunk,
          visual_cue: body.visual_cue !== undefined && body.visual_cue !== null ? extBody.visual_cue : prev.visual_cue,
          phonetic_alert: body.phonetic_alert !== undefined && body.phonetic_alert !== null ? extBody.phonetic_alert : prev.phonetic_alert,
          keywords: body.keywords !== undefined && body.keywords !== null ? extBody.keywords : prev.keywords,
          slots: (body.slots !== undefined && body.slots !== null) || (body.slot_swaps !== undefined && body.slot_swaps !== null) ? extBody.slots : prev.slots,
          track: (body.track !== undefined && body.track !== null) || (body.is_roadmap !== undefined && body.is_roadmap !== null) ? extBody.track : prev.track,
          lesson_day: (body.lesson_day !== undefined && body.lesson_day !== null) || (body.tag !== undefined && body.tag !== null) ? extBody.lesson_day : prev.lesson_day,
          updated_at: utcNowIso(),
        });
        await saveLocalSnapshot(snap);
        return _jsonResponse({ card: snap.english_cards[idx], item: snap.english_cards[idx], ..._bootstrapPayloadFromSnap(snap) });
      }
      if (m === 'DELETE') {
        snap.english_cards.splice(idx, 1);
        snap.tombstones[`english_card:${cid}`] = utcNowIso();
        await saveLocalSnapshot(snap);
        return _jsonResponse({ deleted: true, id: cid, ..._bootstrapPayloadFromSnap(snap) });
      }
    }
    if (p === '/api/english/reading-sync' && m === 'POST') {
      const ids = body.card_ids || [];
      const ratio = body.total > 0 ? body.score / body.total : 1;
      const synced = [];
      const now = new Date();
      ids.slice(0, 10).forEach((cid) => {
        const c = (snap.english_cards || []).find((x) => x.id === cid);
        if (!c) return;
        let ivl = Number(c.interval_days || 0);
        c.repetitions = Number(c.repetitions || 0) + 1;
        if (ratio >= 0.66) {
          ivl = ivl <= 0 ? 1 : Math.max(2, Math.round(ivl * 1.6));
          c.srs_stage = ivl >= 21 ? 'mastered' : (ivl <= 1 ? 'learning' : 'review');
          const d = new Date(now);
          d.setDate(d.getDate() + ivl);
          c.next_review_at = localDateTimeStr(d);
        } else {
          ivl = Math.min(ivl, 1);
          c.srs_stage = 'learning';
          c.next_review_at = localDateTimeStr(now);
        }
        c.interval_days = ivl;
        c.last_reviewed_at = localDateTimeStr(now);
        c.updated_at = utcNowIso();
        synced.push({ id: c.id, term: c.term, srs_stage: c.srs_stage, interval_days: ivl });
      });
      _recordStreakHit(snap, Math.min(2, synced.length), 0, 15);
      await saveLocalSnapshot(snap);
      return _jsonResponse({ synced, ..._bootstrapPayloadFromSnap(snap) });
    }
    if (p === '/api/english/ai-coach-reflex' && m === 'POST') {
      const chunkEn = String(body.chunk_en || '').trim();
      const situationVi = String(body.situation_vi || '').trim();
      const phoneticAlert = String(body.phonetic_alert || '').trim();
      const keywords = Array.isArray(body.keywords) ? body.keywords.map((k) => String(k || '').trim()).filter(Boolean) : [];
      const userSpoken = String(body.user_spoken || '').trim();
      const spLow = userSpoken.toLowerCase();
      const matched = [];
      const missing = [];
      keywords.forEach((kw) => {
        if (spLow.includes(kw.toLowerCase())) matched.push(kw);
        else missing.push(kw);
      });
      const apiKey = String(body.api_key || getAiConfig().gemini_api_key || '').trim();
      const errBox = {};
      if (apiKey && userSpoken) {
        const prompt =
          'You are a concise, practical Field Service Engineering English Speech Coach.\n' +
          'Compare the student\'s spoken transcript against the target sentence chunk and phonetic alert.\n' +
          'Return ONLY valid JSON with these exact keys:\n' +
          '{\n' +
          '  "score": <int 0-100>,\n' +
          '  "verdict": "<1 short Vietnamese summary sentence>",\n' +
          '  "pronunciation_tips": ["<Vietnamese tip focused on stress/phonetic_alert>", "..."],\n' +
          '  "grammar_notes": ["<Vietnamese grammar/phrasing feedback>", "..."],\n' +
          '  "improved_en": "<natural spoken version keeping student intent close to target>"\n' +
          '}\n\n' +
          `Vietnamese situation: ${situationVi}\n` +
          `Target chunk: ${chunkEn}\n` +
          `Phonetic alert: ${phoneticAlert}\n` +
          `Core keywords: ${keywords.join(', ')}\n` +
          `Student transcript: ${userSpoken}`;
        const aiOut = await _callGeminiJsonDirect(prompt, apiKey, errBox);
        if (aiOut && typeof aiOut === 'object' && aiOut.verdict) {
          return _jsonResponse({
            engine: 'gemini',
            used_model: errBox.model || getAiConfig().gemini_model || 'gemini-3.5-flash-lite',
            score: Math.max(0, Math.min(100, Number(aiOut.score || 80))),
            verdict: String(aiOut.verdict || ''),
            pronunciation_tips: Array.isArray(aiOut.pronunciation_tips) ? aiOut.pronunciation_tips.map(String) : [],
            grammar_notes: Array.isArray(aiOut.grammar_notes) ? aiOut.grammar_notes.map(String) : [],
            improved_en: String(aiOut.improved_en || chunkEn).trim(),
            matched_keywords: matched,
            missing_keywords: missing,
          });
        }
      }
      const totalKw = keywords.length;
      const score = (userSpoken && totalKw) ? Math.round((matched.length * 100) / totalKw) : (userSpoken ? 72 : 0);
      const tips = [];
      if (phoneticAlert) tips.push(`Lưu ý phát âm: ${phoneticAlert}`);
      if (missing.length) tips.push(`Chưa bắt được từ khóa: ${missing.join(', ')}`);
      else if (totalKw && userSpoken) tips.push('Đã bật đủ toàn bộ từ khóa cốt lõi!');
      const notes = [];
      if (!apiKey) notes.push('Chưa cài Gemini API Key — đang hiển thị đánh giá nhanh Offline. Bấm nút AI trên thanh tiêu đề để bật AI Coach chấm sâu.');
      else if (!userSpoken) notes.push('Chưa có transcript giọng nói. Hãy nói rõ hoặc nhập câu bạn vừa nói để AI Coach chấm chi tiết.');
      else if (errBox.error) notes.push(`AI Coach tạm chuyển Offline: ${errBox.error}`);
      return _jsonResponse({
        engine: 'offline',
        needs_api_key: !apiKey,
        ai_error: errBox.error || '',
        score,
        verdict: (userSpoken && totalKw)
          ? `Khớp ${matched.length}/${totalKw} từ khóa mục tiêu (Offline Mobile).`
          : (!userSpoken ? 'Chưa có nội dung transcript để chấm.' : 'Đã ghi nhận câu nói (Offline Mobile).'),
        pronunciation_tips: tips,
        grammar_notes: notes,
        improved_en: chunkEn,
        matched_keywords: matched,
        missing_keywords: missing,
      });
    }
    if ((p === '/api/english/evaluate-combat' || p === '/api/english/evaluate-translation') && m === 'POST') {
      const kws = body.target_keywords || [];
      const userLow = String(body.user_en || '').toLowerCase();
      const matched = [];
      const missing = [];
      kws.forEach((kw) => {
        if (userLow.includes(String(kw).toLowerCase())) matched.push(kw);
        else missing.push(kw);
      });
      const errBox = {};
      const aiRes = await _callGeminiJsonDirect(
        `Evaluate this English engineering sentence.\nPrompt: ${body.prompt_vi}\nReference: ${body.reference_en}\nUser: ${body.user_en}\nKeywords: ${kws.join(', ')}\nReturn JSON keys: score(0-100), verdict(Vietnamese), corrected_user_en, grammar_notes(array Vietnamese), natural_en_report, natural_en_interview.`,
        body.api_key || '',
        errBox
      );
      const score = aiRes?.score ?? Math.min(100, Math.max(40, Math.round((matched.length / Math.max(1, kws.length)) * 55 + 42)));
      const drill = (snap.english_combat_drills || []).find((d) => d.id === body.drill_id);
      if (drill) {
        drill.last_score = score;
        drill.attempts = Number(drill.attempts || 0) + 1;
        drill.updated_at = utcNowIso();
      }
      const relatedTerms = _extractMatchingTerms(`${body.prompt_vi || ''} ${body.reference_en || ''}`, snap).slice(0, 6);
      const coreVocab = relatedTerms.map((t) => {
        const hitCard = (snap.english_cards || []).find((c) => String(c.term || '').toLowerCase() === t.en.toLowerCase());
        return {
          term: t.en,
          meaning_vi: t.vi,
          ipa: hitCard?.ipa || '',
          in_bank: Boolean(hitCard),
          srs_stage: hitCard?.srs_stage || '',
        };
      });
      _recordStreakHit(snap, 0, 1, 18);
      await saveLocalSnapshot(snap);
      return _jsonResponse({
        engine: aiRes ? 'gemini' : 'offline',
        ai_error: (!aiRes && (body.api_key || getAiConfig().gemini_api_key)) ? (errBox.error || '') : '',
        mode: body.mode || 'speaking',
        score,
        verdict: aiRes?.verdict || (missing.length ? `Khớp ${matched.length}/${kws.length} từ khóa bắt buộc (Offline Mobile).` : 'Xuất sắc! Bạn đã dùng đủ toàn bộ từ khóa mục tiêu (Offline Mobile).'),
        user_original: body.user_en || '',
        corrected_user_en: aiRes?.corrected_user_en || body.user_en || '',
        grammar_notes: aiRes?.grammar_notes || [missing.length ? `Cần bổ sung: ${missing.join(', ')}` : 'Cấu trúc rõ ràng, giữ vững phản xạ tự nhiên.'],
        natural_en_report: aiRes?.natural_en_report || body.reference_en || body.user_en,
        natural_en_interview: aiRes?.natural_en_interview || drill?.spoken_en || body.reference_en || body.user_en,
        matched_keywords: matched,
        missing_keywords: missing,
        core_vocab: coreVocab,
        active_recall_synced: [],
        ..._bootstrapPayloadFromSnap(snap),
      });
    }
    if (p === '/api/english/generate-reading' && m === 'POST') {
      const count = Math.min(10, Math.max(5, Number(body.count || 7)));
      const cards = snap.english_cards || [];
      const picked = [...cards.filter((c) => c.is_due), ...cards.filter((c) => !c.is_due)].slice(0, count);
      const termsTxt = picked.map((c) => `${c.term} (${c.meaning_vi})`).join('; ');
      const errBox = {};
      const aiReading = picked.length ? await _callGeminiJsonDirect(
        `Write an authentic 3-paragraph English industrial electronics / PLC field engineering report incorporating these ${picked.length} terms verbatim: ${termsTxt}.\nAlso create 3 Vietnamese/English comprehension MCQ questions testing these terms.\nReturn JSON ONLY: {"title_en": "...", "title_vi": "...", "paragraphs": [{"en": "...", "vi": "..."}], "questions": [{"question": "...", "options": ["A","B","C","D"], "correct_index": 0, "explanation_vi": "..."}]}`,
        body.api_key || '',
        errBox
      ) : null;
      if (aiReading && Array.isArray(aiReading.paragraphs) && aiReading.paragraphs.length) {
        return _jsonResponse({
          engine: 'gemini',
          title_en: aiReading.title_en || 'Field Service Bulletin',
          title_vi: aiReading.title_vi || 'Bản tin Xử lý Sự cố Kỹ thuật',
          target_cards: picked,
          paragraphs: aiReading.paragraphs.slice(0, 4),
          questions: Array.isArray(aiReading.questions) ? aiReading.questions.slice(0, 3) : [],
        });
      }
      const p1 = picked.slice(0, 3).map((c) => c.example_en || `Inspect ${c.term} first during troubleshooting.`).join(' ');
      const p2 = picked.slice(3, 6).map((c) => c.example_en || `Verify ${c.term} under load conditions.`).join(' ');
      const p3 = picked.slice(6).map((c) => c.example_en || `Document ${c.term} in the maintenance log.`).join(' ') || `Remember to log ${picked[0]?.term || 'key findings'} cleanly after verification.`;
      return _jsonResponse({
        engine: 'offline',
        ai_error: (picked.length && (body.api_key || getAiConfig().gemini_api_key)) ? (errBox.error || '') : '',
        title_en: `Offline Field Bulletin: ${picked[0]?.term || 'Diagnostics'} (${picked.length} Terms)`,
        title_vi: `Bản tin Kỹ thuật Offline: ${picked[0]?.term || 'Chẩn đoán'} (${picked.length} từ mục tiêu)`,
        target_cards: picked,
        paragraphs: [
          { en: p1, vi: picked.slice(0, 3).map((c) => c.example_vi || c.meaning_vi).join(' ') },
          { en: p2, vi: picked.slice(3, 6).map((c) => c.example_vi || c.meaning_vi).join(' ') },
          { en: p3, vi: picked.slice(6).map((c) => c.example_vi || c.meaning_vi).join(' ') },
        ],
        questions: picked.slice(0, 3).map((c, idx) => ({
          question: `What does "${c.term}" refer to in this troubleshooting context?`,
          options: [
            picked[(idx + 1) % picked.length]?.meaning_vi || 'Thiết bị phụ trợ',
            c.meaning_vi,
            picked[(idx + 2) % picked.length]?.meaning_vi || 'Lỗi kết nối',
            'Không liên quan đến phần cứng',
          ],
          correct_index: 1,
          explanation_vi: `"${c.term}" mang nghĩa: ${c.meaning_vi}.`,
        })),
      });
    }
    if (p === '/api/english/magic-fill' && m === 'POST') {
      const term = String(body.term || '').trim();
      const low = term.toLowerCase();
      const errBox = {};
      const ai = await _callGeminiJsonDirect(
        `Fill technical English SRS flashcard for electronics/automation term "${term}". Return JSON: term, ipa, word_class, category, meaning_vi, collocations, example_en, example_vi.`,
        body.api_key || '',
        errBox
      );
      if (ai && ai.meaning_vi) return _jsonResponse({ engine: 'gemini', ...ai });
      const aiErr = (body.api_key || getAiConfig().gemini_api_key) ? (errBox.error || '') : '';
      const cardHit = (snap.english_cards || []).find((c) => String(c.term || '').trim().toLowerCase() === low);
      if (cardHit) return _jsonResponse({ engine: 'database', ai_error: aiErr, ...cardHit });
      const glossHit = (snap.en_glossary || []).find((g) => {
        const ge = String(g.en || '').trim().toLowerCase();
        return ge === low || ge.includes(low) || low.includes(ge);
      });
      if (glossHit) {
        return _jsonResponse({
          engine: 'offline',
          ai_error: aiErr,
          term,
          ipa: '/.../',
          word_class: term.split(/\s+/).length >= 4 ? 'Lexical Chunk' : 'Noun',
          category: _normalizeEnCat(glossHit.category || body.category_hint, term),
          meaning_vi: glossHit.vi,
          collocations: `inspect ${term}, verify ${term}`,
          example_en: `Technicians inspect ${term} during routine drive and PLC diagnostics.`,
          example_vi: `Kỹ thuật viên kiểm tra ${glossHit.vi.toLowerCase()} trong quá trình chẩn đoán biến tần và PLC.`,
        });
      }
      return _jsonResponse({
        engine: 'offline',
        ai_error: aiErr,
        term,
        ipa: '/.../',
        word_class: term.includes(',') || term.split(' ').length >= 4 ? 'Lexical Chunk' : 'Noun',
        category: _normalizeEnCat(body.category_hint, term),
        meaning_vi: `Thuật ngữ kỹ thuật: ${term}`,
        collocations: `inspect ${term}, verify ${term}`,
        example_en: `Always verify ${term} according to the engineering datasheet.`,
        example_vi: `Luôn kiểm tra ${term} theo đúng tài liệu kỹ thuật.`,
      });
    }
    if (p === '/api/english/scan-mrl-records' && m === 'GET') {
      const cards = snap.english_cards || [];
      const existingLow = new Set(cards.map((c) => String(c.term || '').trim().toLowerCase()));
      const existingDrillsLow = new Set((snap.english_combat_drills || []).map((d) => String(d.source_vi || '').trim().toLowerCase()));

      const corpus = [];
      (snap.repair_cases || []).forEach((r) => {
        const txt = [
          r.brand_model || '',
          r.cold_check_raw || '',
          r.fault_symptom_raw || '',
          r.root_cause_raw || '',
          r.solution_raw || '',
          r.note || '',
          ...(r.fault_codes || []),
          ...(r.component_tags || []),
        ].join(' ');
        corpus.push({ id: r.id, scope: 'MRL Repair', title: r.brand_model || r.id, text: txt, vi_line: r.fault_symptom_raw || r.root_cause_raw || '' });
      });
      (snap.knowledge_items || []).forEach((k) => {
        const txt = [k.topic_model || '', k.key_takeaway || '', k.core_concept_workflow || '', k.actionable_application || ''].join(' ');
        corpus.push({ id: k.id, scope: 'MRL Knowledge', title: k.topic_model || k.id, text: txt, vi_line: k.key_takeaway || k.core_concept_workflow || '' });
      });
      (snap.plc_notes || []).forEach((pl) => {
        const txt = [pl.title || '', pl.core_summary || '', pl.code_snippet || ''].join(' ');
        corpus.push({ id: pl.id, scope: 'PLC', title: pl.title || pl.id, text: txt, vi_line: pl.core_summary || '' });
      });
      (snap.network_notes || []).forEach((n) => {
        const txt = [
          n.protocol || '',
          n.target_device || '',
          n.physical_wiring || '',
          n.comm_settings || '',
          n.troubleshooting_tips || '',
        ].join(' ');
        corpus.push({ id: n.id, scope: 'Network', title: n.target_device || n.protocol || n.id, text: txt, vi_line: n.troubleshooting_tips || n.physical_wiring || '' });
      });

      const candidateCards = [];
      const seenCands = new Set();
      (snap.en_glossary || []).forEach((g) => {
        const enT = String(g.en || '').trim();
        const viT = String(g.vi || '').trim();
        const lowEn = enT.toLowerCase();
        if (!enT || existingLow.has(lowEn) || seenCands.has(lowEn)) return;
        const baseEn = enT.replace(/\s*[\(\[].*?[\)\]]/g, '').trim().toLowerCase();
        for (const item of corpus) {
          const tLow = item.text.toLowerCase();
          if ((baseEn.length >= 4 && tLow.includes(baseEn)) || (viT.length >= 4 && tLow.includes(viT.toLowerCase()))) {
            seenCands.add(lowEn);
            candidateCards.push({
              term: enT,
              ipa: '/.../',
              word_class: enT.split(/\s+/).length >= 4 ? 'Lexical Chunk' : 'Noun',
              category: _normalizeEnCat(g.category, enT),
              meaning_vi: viT || g.note || enT,
              example_en: `Observed in ${item.id}: technicians inspect ${enT} during diagnostics.`,
              example_vi: `Trích từ ${item.id}: ${item.title}.`,
              linked_record_id: item.id,
              source_scope: item.scope,
            });
            break;
          }
        }
      });

      if (candidateCards.length < 6) {
        (snap.en_glossary || []).forEach((g) => {
          if (candidateCards.length >= 15) return;
          const enT = String(g.en || '').trim();
          const lowEn = enT.toLowerCase();
          if (!enT || existingLow.has(lowEn) || seenCands.has(lowEn)) return;
          seenCands.add(lowEn);
          candidateCards.push({
            term: enT,
            ipa: '/.../',
            word_class: enT.split(/\s+/).length >= 4 ? 'Lexical Chunk' : 'Noun',
            category: _normalizeEnCat(g.category, enT),
            meaning_vi: g.vi || g.note || enT,
            example_en: `Check ${enT} during system inspection.`,
            example_vi: g.vi || '',
            linked_record_id: 'GLOSSARY',
            source_scope: 'Glossary',
          });
        });
      }

      const candidateDrills = [];
      for (const item of corpus) {
        if (candidateDrills.length >= 6) break;
        const line = String(item.vi_line || '').split(/[\n.]/)[0].trim();
        if (line.length < 18 || existingDrillsLow.has(line.toLowerCase())) continue;
        existingDrillsLow.add(line.toLowerCase());
        const refTr = _offlineTechnicalTranslate(line, snap, 'vi', 'en');
        const terms = _extractMatchingTerms(line, snap).slice(0, 3).map((t) => t.en);
        candidateDrills.push({
          drill_mode: 'translation',
          category: item.scope === 'Network' ? 'Mạng truyền thông' : (item.scope === 'PLC' ? 'PLC & Tự động hóa' : 'Biến tần & Phần cứng'),
          source_vi: line,
          prompt_en: `Explain/report issue from ${item.id} (${item.title}) in Technical English:`,
          target_keywords: terms.length ? terms : ['inspect', 'fault'],
          reference_en: refTr,
          spoken_en: refTr,
          grammar_notes: `Trích xuất tự động từ ${item.id}.`,
          linked_record_id: item.id,
        });
      }

      return _jsonResponse({
        scanned_records: corpus.length,
        candidate_cards: candidateCards.slice(0, 15),
        candidate_drills: candidateDrills,
      });
    }
    if (p === '/api/english/extract-manual' && m === 'POST') {
      const txt = String(body.manual_text || '');
      const cards = snap.english_cards || [];
      const existingLow = new Set(cards.map((c) => String(c.term || '').toLowerCase()));

      const errBox = {};
      const aiExt = await _callGeminiJsonDirect(
        `Extract 6 to 10 important technical English terms or lexical chunks from this industrial engineering manual excerpt and translate to Vietnamese.\nText:\n${txt.slice(0, 3000)}\nReturn JSON ONLY: {"summary_vi": "...", "terms": [{"term": "...", "ipa": "...", "word_class": "...", "category": "...", "meaning_vi": "...", "collocations": "...", "example_en": "...", "example_vi": "..."}]}`,
        body.api_key || '',
        errBox
      );
      if (aiExt && Array.isArray(aiExt.terms) && aiExt.terms.length) {
        const aiTerms = aiExt.terms.slice(0, 10).map((it) => ({
          term: String(it.term || '').trim(),
          ipa: String(it.ipa || '/.../'),
          word_class: String(it.word_class || 'Noun'),
          category: _normalizeEnCat(it.category, it.term),
          meaning_vi: String(it.meaning_vi || '').trim(),
          collocations: String(it.collocations || ''),
          example_en: String(it.example_en || ''),
          example_vi: String(it.example_vi || ''),
          already_in_bank: existingLow.has(String(it.term || '').trim().toLowerCase()),
        })).filter((it) => it.term && it.meaning_vi);
        if (aiTerms.length) {
          return _jsonResponse({
            engine: 'gemini',
            summary_vi: aiExt.summary_vi || `Đã bóc tách ${aiTerms.length} thuật ngữ bằng Gemini AI.`,
            terms: aiTerms,
          });
        }
      }

      const lowTxt = txt.toLowerCase();
      const sents = txt.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
      const findSent = (phrase) => sents.find((s) => s.toLowerCase().includes(phrase.toLowerCase())) || sents[0] || txt.slice(0, 160);
      const seen = new Set();
      const terms = [];

      [...cards, ...(snap.en_glossary || []).map((g) => ({ term: g.en, meaning_vi: g.vi, category: g.category, ipa: '' }))].forEach((entry) => {
        if (terms.length >= 10) return;
        const enT = String(entry.term || '').trim();
        const base = enT.replace(/\s*[\(\[].*?[\)\]]/g, '').trim().toLowerCase();
        if (base.length >= 4 && lowTxt.includes(base) && !seen.has(enT.toLowerCase())) {
          seen.add(enT.toLowerCase());
          terms.push({
            term: enT,
            ipa: entry.ipa || '/.../',
            word_class: enT.split(/\s+/).length >= 4 ? 'Lexical Chunk' : 'Noun',
            category: _normalizeEnCat(entry.category, enT),
            meaning_vi: entry.meaning_vi || enT,
            example_en: findSent(base),
            example_vi: entry.example_vi || `Ngữ cảnh Manual: ${entry.meaning_vi || enT}.`,
            already_in_bank: existingLow.has(enT.toLowerCase()),
          });
        }
      });

      const compMatches = txt.match(/\b(?:[A-Z]{2,6}\s+[A-Za-z]{3,14}|(?:DC|AC|PWM|IGBT|PLC|PID|RS485|PROFINET|Modbus)\s+[A-Za-z-]{3,16}|[a-z]+(?:ing|ed)\s+(?:resistor|capacitor|circuit|voltage|current|fault|alarm|sensor|module|signal))\b/g) || [];
      compMatches.forEach((mStr) => {
        if (terms.length >= 10) return;
        const clean = mStr.replace(/\s+/g, ' ').trim();
        if (clean.length < 5 || seen.has(clean.toLowerCase())) return;
        seen.add(clean.toLowerCase());
        terms.push({
          term: clean,
          ipa: '/.../',
          word_class: 'Noun',
          category: _normalizeEnCat('', clean),
          meaning_vi: `Cụm thuật ngữ trích từ Manual (${clean})`,
          example_en: findSent(clean),
          already_in_bank: existingLow.has(clean.toLowerCase()),
        });
      });

      return _jsonResponse({
        engine: 'offline',
        ai_error: (body.api_key || getAiConfig().gemini_api_key) ? (errBox.error || '') : '',
        summary_vi: `Đã bóc tách ${terms.length} thuật ngữ từ Manual (Offline Mobile).`,
        terms: terms.slice(0, 10),
      });
    }
    if (p === '/api/english/bulk-ingest' && m === 'POST') {
      let insertedCards = 0;
      let skippedCards = 0;
      let insertedDrills = 0;
      snap.english_cards = snap.english_cards || [];
      const existingIds = new Set(snap.english_cards.map((c) => String(c.id || '').trim()).filter(Boolean));
      const existingLow = new Set(snap.english_cards.map((c) => String(c.term || '').trim().toLowerCase()));
      const defaultDayStr = String(body.default_day || '').trim();
      const forceRoadmap = Boolean(body.force_roadmap);
      (body.cards || []).forEach((rawCard) => {
        const c = { ...(rawCard || {}) };
        if (defaultDayStr && !String(c.tag || '').trim()) c.tag = defaultDayStr;
        if (defaultDayStr && !String(c.lesson_day || '').trim()) c.lesson_day = defaultDayStr;
        if (forceRoadmap) { c.track = 'roadmap'; c.is_roadmap = true; }
        const explicitId = String(c.id || '').trim();
        if (explicitId && existingIds.has(explicitId)) {
          skippedCards += 1;
          return;
        }
        const ext = _normalizeEnglishCardExtendedJS(c);
        const chunkEn = ext.chunk_en;
        const sitVi = ext.situation_vi;
        const term = String(c.term || c.term_or_chunk || chunkEn).trim();
        const meaningVi = String(c.meaning_vi || sitVi || term).trim();
        if (!term || !meaningVi) return;
        if (!explicitId && existingLow.has(term.toLowerCase())) {
          skippedCards += 1;
          return;
        }
        const tagLow = ext.tag.toLowerCase();
        const rawCat = String(c.category || '').trim();
        let cat;
        if (rawCat) cat = _normalizeEnCat(rawCat, term);
        else if (tagLow.includes('cứu nguy')) cat = 'Giao tiếp & Hội thoại';
        else if (ext.tag || chunkEn) cat = 'Giao tiếp Phỏng vấn';
        else cat = _normalizeEnCat('', term);

        const id = explicitId || _nextSeqId(snap.english_cards, 'ENG');
        const defaultWc = ext.card_type === 'slot_swap' ? 'Slot Swap' : (chunkEn ? 'Sentence Chunk' : 'Noun');
        delete snap.tombstones[`english_card:${id}`];
        snap.english_cards.unshift(_sanitizeEnglishCardForPersist({
          id,
          term,
          ipa: c.ipa || '',
          word_class: c.word_class || defaultWc,
          category: cat,
          meaning_vi: meaningVi,
          collocations: c.collocations || (ext.keywords.length ? ext.keywords.join(', ') : ''),
          example_en: c.example_en || chunkEn || '',
          example_vi: c.example_vi || sitVi || '',
          linked_record_id: c.linked_record_id || c.source_ref || (explicitId ? '' : 'MOBILE'),
          ...ext,
          srs_stage: 'new',
          interval_days: 0,
          ease_factor: 2.5,
          repetitions: 0,
          next_review_at: '',
          last_reviewed_at: '',
          created_at: utcNowIso(),
          updated_at: utcNowIso(),
        }));
        existingIds.add(id);
        existingLow.add(term.toLowerCase());
        insertedCards += 1;
      });
      snap.english_combat_drills = snap.english_combat_drills || [];
      const existingPrompts = new Set(snap.english_combat_drills.map((d) => String(d.source_vi || '').trim().toLowerCase()));
      (body.drills || []).forEach((d) => {
        const pVi = String(d.source_vi || d.prompt_vi || '').trim();
        if (!pVi || existingPrompts.has(pVi.toLowerCase())) return;
        const dMode = (d.drill_mode || d.mode) === 'interview' ? 'interview' : 'translation';
        const did = _nextSeqId(snap.english_combat_drills, dMode === 'interview' ? 'CMB-INT' : 'CMB');
        snap.english_combat_drills.push({
          id: did,
          drill_mode: dMode,
          category: _normalizeEnCat(d.category || 'PLC & Tự động hóa'),
          source_vi: pVi,
          prompt_en: d.prompt_en || 'Translate or explain this engineering scenario in fluent English:',
          target_keywords: d.target_keywords || [],
          reference_en: d.reference_en || '',
          spoken_en: d.spoken_en || '',
          grammar_notes: d.grammar_notes || '',
          linked_record_id: d.linked_record_id || '',
          attempts: 0,
          last_score: 0,
          updated_at: utcNowIso(),
        });
        existingPrompts.add(pVi.toLowerCase());
        insertedDrills += 1;
      });
      await saveLocalSnapshot(snap);
      return _jsonResponse({ inserted_cards: insertedCards, skipped_cards: skippedCards, inserted_drills: insertedDrills, ..._bootstrapPayloadFromSnap(snap) });
    }
    if (p === '/api/english/generate-quiz' && m === 'POST') {
      const count = Math.min(12, Math.max(4, Number(body.count || 8)));
      const catFilter = String(body.category || 'ALL');
      const manualText = String(body.manual_text || '').trim();
      let pool = (snap.english_cards || []).filter((c) => catFilter === 'ALL' || c.category === catFilter);
      if (!pool.length) pool = (snap.english_cards || []);

      let quizErr = '';
      if (manualText && (body.api_key || getAiConfig().gemini_api_key)) {
        const errBox = {};
        const aiQuiz = await _callGeminiJsonDirect(
          `Create ${count} Technical English OpenQuiz questions (mix of mcq and cloze) from this industrial manual:\n${manualText.slice(0, 2800)}\nReturn JSON ONLY: JSON array of objects with keys quiz_type("mcq"|"cloze"), category, question_text, blank_answer, options(array of 4 strings), correct_index(0-3), explanation_vi, context_quote.`,
          body.api_key || '',
          errBox
        );
        quizErr = errBox.error || '';
        if (Array.isArray(aiQuiz) && aiQuiz.length) {
          const formatted = aiQuiz.slice(0, count).map((q, idx) => ({
            id: `MOB-QZ-${Date.now()}-${idx}`,
            quiz_type: q.quiz_type === 'cloze' ? 'cloze' : 'mcq',
            category: _normalizeEnCat(q.category || catFilter),
            question_text: String(q.question_text || '').trim(),
            blank_answer: String(q.blank_answer || '').trim(),
            options: Array.isArray(q.options) ? q.options.slice(0, 4) : [],
            correct_index: Number(q.correct_index || 0),
            explanation_vi: String(q.explanation_vi || ''),
            context_quote: String(q.context_quote || ''),
            source_ref: 'GEMINI-MOBILE',
            status_code: 'review',
          })).filter((q) => q.question_text && q.options.length >= 2);
          if (formatted.length) {
            return _jsonResponse({
              engine: 'gemini',
              generated_count: formatted.length,
              items: formatted,
              generated: formatted,
              english_quizzes: snap.english_quizzes || [],
            });
          }
        }
      }

      const quizzes = pool.slice(0, count).map((c, idx) => {
        const isCloze = idx % 2 === 1 && c.example_en && c.example_en.toLowerCase().includes(c.term.toLowerCase());
        if (isCloze) {
          const masked = c.example_en.replace(new RegExp(_escapeRx(c.term), 'i'), '________');
          const opts = [c.term];
          (snap.english_cards || []).forEach((x) => {
            if (opts.length < 4 && x.id !== c.id && x.term && !opts.includes(x.term)) opts.push(x.term);
          });
          while (opts.length < 4) opts.push('scan cycle');
          const shift = idx % 4;
          const rotated = opts.map((_, i) => opts[(i + shift) % 4]);
          return {
            id: `MOB-CLZ-${Date.now()}-${idx}`,
            quiz_type: 'cloze',
            category: c.category,
            question_text: masked,
            blank_answer: c.term,
            options: rotated,
            correct_index: rotated.indexOf(c.term),
            explanation_vi: `${c.term}: ${c.meaning_vi}`,
            context_quote: c.example_vi || '',
            card_id: c.id,
            status_code: 'review',
          };
        }
        const opts = [c.meaning_vi];
        (snap.english_cards || []).forEach((x) => {
          if (opts.length < 4 && x.id !== c.id && x.meaning_vi && !opts.includes(x.meaning_vi)) opts.push(x.meaning_vi);
        });
        while (opts.length < 4) opts.push('Thông số điều khiển phụ trợ');
        const shift = idx % 4;
        const rotated = opts.map((_, i) => opts[(i + shift) % 4]);
        return {
          id: `MOB-QZ-${Date.now()}-${idx}`,
          quiz_type: 'mcq',
          category: c.category,
          question_text: `Thuật ngữ "${c.term}" (${c.ipa || ''}) có nghĩa chuyên ngành nào đúng nhất?`,
          blank_answer: '',
          options: rotated,
          correct_index: rotated.indexOf(c.meaning_vi),
          explanation_vi: `${c.term}: ${c.meaning_vi}`,
          context_quote: c.example_en || '',
          card_id: c.id,
          status_code: 'review',
        };
      });
      return _jsonResponse({
        engine: 'offline',
        ai_error: quizErr,
        generated_count: quizzes.length,
        items: quizzes,
        generated: quizzes,
        english_quizzes: snap.english_quizzes || [],
      });
    }
    if (p === '/api/en/translate' && m === 'POST') {
      const res = await _translateSingleOfflineOrHybrid(body.text, body.source_lang, body.target_lang, snap);
      return _jsonResponse(res);
    }
    if (p === '/api/en/translate-batch' && m === 'POST') {
      const res = await _translateBatchOfflineOrHybrid(body.texts, body.source_lang, body.target_lang, snap);
      return _jsonResponse(res);
    }
    if (p === '/api/sync/config') {
      if (m === 'GET') {
        const cfg = getSyncConfig();
        return _jsonResponse({ has_token: Boolean(cfg.github_token), gist_id: cfg.gist_id || '', auto_sync: cfg.auto_sync !== false, last_sync_at: cfg.last_sync_at || '', last_sync_status: cfg.last_sync_status || '' });
      }
      const saved = saveSyncConfig({ github_token: body.github_token, gist_id: body.gist_id, auto_sync: body.auto_sync });
      return _jsonResponse({ saved: true, has_token: Boolean(saved.github_token), gist_id: saved.gist_id || '', auto_sync: saved.auto_sync !== false });
    }
    if (p === '/api/sync/create-gist' && m === 'POST') {
      const res = await createPrivateGist(body.github_token || getSyncConfig().github_token);
      return _jsonResponse(res);
    }
    if ((p === '/api/sync' || p === '/api/sync/now') && m === 'POST') {
      const res = await syncNow(body.github_token, body.gist_id);
      return _jsonResponse(res);
    }
    if (p.startsWith('/api/excel/')) {
      return _jsonResponse(
        { detail: 'Xuất/Nhập Excel chỉ khả dụng khi kết nối máy tính (PC LAN). Trên điện thoại hãy dùng Sao lưu JSON / Cloud Sync.' },
        400
      );
    }

    return _jsonResponse({ ok: true, offline: true });
  }

  // Intercept same-origin /api/* calls for seamless Offline IndexedDB mode
  window.fetch = async function patchedFetch(input, init) {
    const rawUrl = typeof input === 'string' ? input : (input && input.url ? input.url : '');
    let urlObj = null;
    try { urlObj = new URL(rawUrl, window.location.href); } catch (_) { /* external/bad */ }
    const isSameApi = Boolean(urlObj && urlObj.origin === window.location.origin && urlObj.pathname.startsWith('/api/'));
    if (!isSameApi) {
      return _nativeFetch(input, init);
    }

    const method = (init && init.method) || (typeof input !== 'string' && input.method) || 'GET';

    // Bootstrap probes whether Python server is reachable (falls back immediately if static host)
    if (urlObj.pathname === '/api/bootstrap') {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 2200) : null;
      try {
        const res = await _nativeFetch(input, { ...(init || {}), signal: ctrl ? ctrl.signal : undefined });
        if (timer) clearTimeout(timer);
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (res.ok && ct.includes('json')) {
          const cloneData = await res.clone().json();
          if (cloneData && Array.isArray(cloneData.repair_cases)) {
            _mode = 'online';
            await _idbSet('snapshot', cloneData);
            _snapshot = cloneData;
            return res;
          }
        }
      } catch (_) {
        if (timer) clearTimeout(timer);
      }
      _mode = 'offline';
      return _handleOfflineApi(rawUrl, method, init);
    }

    if (_mode === 'offline') {
      return _handleOfflineApi(rawUrl, method, init);
    }

    try {
      const res = await _nativeFetch(input, init);
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (res.status === 404 && !ct.includes('json')) {
        _mode = 'offline';
        return _handleOfflineApi(rawUrl, method, init);
      }
      return res;
    } catch (err) {
      _mode = 'offline';
      return _handleOfflineApi(rawUrl, method, init);
    }
  };

  // -------------------------------------------------------------------------
  // Browser Two-Way Cloud Sync Engine (GitHub Private Gist API)
  // -------------------------------------------------------------------------
  function getSyncConfig() {
    try {
      const raw = localStorage.getItem(SYNC_CFG_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) { /* ignore */ }
    return { github_token: '', gist_id: '', auto_sync: true, last_sync_at: '', last_sync_status: '' };
  }

  function saveSyncConfig(partial) {
    const cur = getSyncConfig();
    const next = { ...cur };
    if (partial.github_token !== undefined && partial.github_token !== '__KEEP__') {
      next.github_token = String(partial.github_token || '').trim();
    }
    if (partial.gist_id !== undefined) next.gist_id = String(partial.gist_id || '').trim();
    if (partial.auto_sync !== undefined) next.auto_sync = Boolean(partial.auto_sync);
    if (partial.last_sync_at !== undefined) next.last_sync_at = String(partial.last_sync_at || '');
    if (partial.last_sync_status !== undefined) next.last_sync_status = String(partial.last_sync_status || '');
    try { localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(next)); } catch (_) {}
    return next;
  }

  function _mergeById(locList, remList, kind, tombstones, stats) {
    const locMap = new Map((locList || []).filter((x) => x && x.id).map((x) => [String(x.id), x]));
    const remMap = new Map((remList || []).filter((x) => x && x.id).map((x) => [String(x.id), x]));
    const ids = Array.from(new Set([...locMap.keys(), ...remMap.keys()])).sort();
    const out = [];
    ids.forEach((id) => {
      const tKey = `${kind}:${id}`;
      const tombTs = parseTs(tombstones[tKey] || '');
      const loc = locMap.get(id);
      const rem = remMap.get(id);
      const locTs = _recordTs(loc);
      const remTs = _recordTs(rem);
      const bestTs = Math.max(locTs, remTs);

      if (tombTs > 0 && tombTs >= bestTs) {
        if (loc) stats.deleted += 1;
        return;
      }
      if (tombTs > 0 && bestTs > tombTs) delete tombstones[tKey];

      if (rem && !loc) { stats.pulled += 1; out.push({ ...rem }); }
      else if (loc && !rem) { stats.pushed += 1; out.push({ ...loc }); }
      else if (rem && loc) {
        if (remTs > locTs) { stats.pulled += 1; out.push({ ...rem }); }
        else { if (locTs > remTs) stats.pushed += 1; out.push({ ...loc }); }
      }
    });
    return out;
  }

  function mergeSnapshots(localSnap, remoteSnap) {
    const stats = { pulled: 0, pushed: 0, deleted: 0 };
    if (!remoteSnap || typeof remoteSnap !== 'object') return { merged: { ...localSnap }, stats };

    const tombstones = {};
    [localSnap.tombstones || {}, remoteSnap.tombstones || {}].forEach((src) => {
      Object.entries(src).forEach(([k, v]) => {
        if (!tombstones[k] || parseTs(v) > parseTs(tombstones[k])) tombstones[k] = ensureIsoTs(v);
      });
    });

    const streakMap = new Map();
    [...(localSnap.english_streak_logs || []), ...(remoteSnap.english_streak_logs || [])].forEach((r) => {
      if (!r || !r.study_date) return;
      const prev = streakMap.get(r.study_date);
      if (!prev) streakMap.set(r.study_date, { ...r });
      else {
        prev.cards_reviewed = Math.max(Number(prev.cards_reviewed || 0), Number(r.cards_reviewed || 0));
        prev.combat_completed = Math.max(Number(prev.combat_completed || 0), Number(r.combat_completed || 0));
        prev.xp_earned = Math.max(Number(prev.xp_earned || 0), Number(r.xp_earned || 0));
        prev.goal_reached = Math.max(Number(prev.goal_reached || 0), Number(r.goal_reached || 0));
        if (parseTs(r.updated_at) > parseTs(prev.updated_at)) prev.updated_at = ensureIsoTs(r.updated_at);
      }
    });

    const locSp = localSnap.scratchpads || {};
    const remSp = remoteSnap.scratchpads || {};
    const mergedSp = {};
    new Set([...Object.keys(locSp), ...Object.keys(remSp), 'mrl', 'plc', 'network', 'english']).forEach((ws) => {
      const l = locSp[ws]; const r = remSp[ws];
      if (r && !l) mergedSp[ws] = r;
      else if (l && !r) mergedSp[ws] = l;
      else if (l && r) mergedSp[ws] = parseTs(r.updated_at) > parseTs(l.updated_at) ? r : l;
      else mergedSp[ws] = { workspace: ws, content: '', images_json: [], font_mode: 'sans', updated_at: '' };
    });

    const locRp = localSnap.review_progress || {};
    const remRp = remoteSnap.review_progress || {};
    const mergedRp = {};
    new Set([...Object.keys(locRp), ...Object.keys(remRp)]).forEach((ck) => {
      const l = locRp[ck]; const r = remRp[ck];
      if (r && !l) mergedRp[ck] = r;
      else if (l && !r) mergedRp[ck] = l;
      else mergedRp[ck] = parseTs(r.last_reviewed) > parseTs(l.last_reviewed) ? r : l;
    });

    const remNewerCats = parseTs(remoteSnap.exported_at) > parseTs(localSnap.exported_at) && remoteSnap.workspace_categories;
    const mergedCats = remNewerCats
      ? { ...(localSnap.workspace_categories || {}), ...(remoteSnap.workspace_categories || {}) }
      : { ...(remoteSnap.workspace_categories || {}), ...(localSnap.workspace_categories || {}) };

    const merged = {
      ...localSnap,
      schema_version: 2,
      exported_at: utcNowIso(),
      repair_cases: _mergeById(localSnap.repair_cases, remoteSnap.repair_cases, 'repair', tombstones, stats),
      knowledge_items: _mergeById(localSnap.knowledge_items, remoteSnap.knowledge_items, 'knowledge', tombstones, stats),
      plc_notes: _mergeById(localSnap.plc_notes, remoteSnap.plc_notes, 'plc', tombstones, stats),
      network_notes: _mergeById(localSnap.network_notes, remoteSnap.network_notes, 'network', tombstones, stats),
      english_cards: _mergeById(localSnap.english_cards, remoteSnap.english_cards, 'english_card', tombstones, stats).map(_sanitizeEnglishCardForPersist),
      english_combat_drills: _mergeById(localSnap.english_combat_drills, remoteSnap.english_combat_drills, 'combat_drill', tombstones, stats),
      english_quizzes: _mergeById(localSnap.english_quizzes, remoteSnap.english_quizzes, 'english_quiz', tombstones, stats),
      english_streak_logs: Array.from(streakMap.values()).sort((a, b) => a.study_date.localeCompare(b.study_date)),
      scratchpads: mergedSp,
      review_progress: mergedRp,
      workspace_categories: mergedCats,
      en_glossary: (localSnap.en_glossary && localSnap.en_glossary.length) ? localSnap.en_glossary : (remoteSnap.en_glossary || []),
      translation_cache: _mergeTranslationMaps(localSnap.translation_cache, remoteSnap.translation_cache),
      tombstones,
    };
    _refreshDerivedFields(merged);
    return { merged, stats };
  }

  async function _ghFetch(url, method, token, body) {
    const res = await _nativeFetch(url, {
      method,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`GitHub HTTP ${res.status}: ${txt.slice(0, 160)}`);
    }
    return res.json();
  }

  async function createPrivateGist(tokenOverride) {
    const cfg = getSyncConfig();
    const tok = String(tokenOverride || cfg.github_token || '').trim();
    if (!tok) throw new Error('Vui lòng nhập GitHub Personal Access Token (quyền gist)');
    if (_mode === 'online') {
      const res = await _nativeFetch('/api/sync/create-gist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ github_token: tok }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).detail || 'Tạo Gist thất bại');
      const data = await res.json();
      saveSyncConfig({ github_token: tok, gist_id: data.gist_id, last_sync_at: data.updated_at, last_sync_status: 'Đã tạo Private Gist' });
      return data;
    }
    const snap = await ensureLocalSnapshot();
    const data = await _ghFetch('https://api.github.com/gists', 'POST', tok, {
      description: 'MRL Workbench Two-Way Cloud Sync',
      public: false,
      files: { 'mrl_cloud_sync.json': { content: JSON.stringify(snap) } },
    });
    saveSyncConfig({ github_token: tok, gist_id: data.id, last_sync_at: utcNowIso(), last_sync_status: 'Đã tạo Private Gist (Mobile)' });
    return { gist_id: data.id, html_url: data.html_url, updated_at: utcNowIso() };
  }

  async function syncNow(tokenOverride, gistOverride) {
    const cfg = getSyncConfig();
    const tok = String(tokenOverride || cfg.github_token || '').trim();
    let gid = String(gistOverride || cfg.gist_id || '').trim();

    if (_mode === 'online') {
      const res = await _nativeFetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ github_token: tok || '__KEEP__', gist_id: gid }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Đồng bộ Cloud thất bại');
      }
      const data = await res.json();
      saveSyncConfig({
        github_token: tok || undefined,
        gist_id: data.gist_id,
        last_sync_at: data.last_sync_at,
        last_sync_status: data.cloud_sync?.last_sync_status || `↓${data.pulled} ↑${data.pushed} 🗑${data.deleted}`,
      });
      _setUnsyncedFlag(false);
      if (data.bootstrap && typeof applyBootstrapData === 'function') {
        await _idbSet('snapshot', data.bootstrap);
        _snapshot = data.bootstrap;
        applyBootstrapData(data.bootstrap, true);
      }
      return data;
    }

    if (!tok) throw new Error('Vui lòng nhập GitHub Personal Access Token để đồng bộ');
    if (!gid) {
      const created = await createPrivateGist(tok);
      gid = created.gist_id;
    }
    const gMeta = await _ghFetch(`https://api.github.com/gists/${encodeURIComponent(gid)}`, 'GET', tok);
    const fobj = gMeta.files?.['mrl_cloud_sync.json'] || Object.values(gMeta.files || {})[0];
    let remoteSnap = {};
    if (fobj) {
      let rawText = fobj.content || '{}';
      if (fobj.truncated && fobj.raw_url) {
        rawText = await _nativeFetch(fobj.raw_url).then((r) => r.text());
      }
      try { remoteSnap = JSON.parse(rawText); } catch (_) { remoteSnap = {}; }
    }
    const localSnap = await ensureLocalSnapshot();
    const { merged, stats } = mergeSnapshots(localSnap, remoteSnap);
    await saveLocalSnapshot(merged, false);
    await _ghFetch(`https://api.github.com/gists/${encodeURIComponent(gid)}`, 'PATCH', tok, {
      description: 'MRL Workbench Two-Way Cloud Sync',
      files: { 'mrl_cloud_sync.json': { content: JSON.stringify(merged) } },
    });
    const nowIso = utcNowIso();
    const statusMsg = `OK (Offline Mobile) · ↓${stats.pulled} ↑${stats.pushed} 🗑${stats.deleted}`;
    saveSyncConfig({ github_token: tok, gist_id: gid, last_sync_at: nowIso, last_sync_status: statusMsg });
    _setUnsyncedFlag(false);
    const boot = _bootstrapPayloadFromSnap(merged);
    if (typeof applyBootstrapData === 'function') applyBootstrapData(boot, true);
    return { ok: true, gist_id: gid, ...stats, last_sync_at: nowIso, bootstrap: boot };
  }

  function scheduleAutoPush() {
    const cfg = getSyncConfig();
    if (_mode !== 'offline' || !cfg.github_token || !cfg.gist_id || cfg.auto_sync === false) return;
    clearTimeout(_autoPushTimer);
    _autoPushTimer = setTimeout(() => {
      syncNow(cfg.github_token, cfg.gist_id).catch(() => {});
    }, 2000);
  }

  async function exportBackupJson() {
    const snap = _mode === 'online'
      ? await _nativeFetch('/mrl_initial_seed.json').then((r) => r.json())
      : await ensureLocalSnapshot();
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mrl_backup_${localDateKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  async function importBackupJson(file) {
    const txt = await file.text();
    const parsed = JSON.parse(txt);
    if (!parsed || !Array.isArray(parsed.repair_cases)) throw new Error('File JSON không đúng định dạng MRL');
    const localSnap = await ensureLocalSnapshot();
    const { merged, stats } = mergeSnapshots(localSnap, parsed);
    await saveLocalSnapshot(merged, true);
    if (typeof applyBootstrapData === 'function') applyBootstrapData(_bootstrapPayloadFromSnap(merged), true);
    return stats;
  }

  // -------------------------------------------------------------------------
  // Service Worker & OTA Auto-Update Registration
  // -------------------------------------------------------------------------
  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (!['http:', 'https:'].includes(location.protocol)) return;
    const swUrl = location.pathname.includes('mobile_dist') || document.querySelector('meta[name="mrl-build"]')
      ? './service-worker.js'
      : '/service-worker.js';
    navigator.serviceWorker.register(swUrl).then((reg) => {
      _swReg = reg;
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller && !_otaBannerShown) {
            _otaBannerShown = true;
            if (typeof showToast === 'function') {
              showToast('✨ Có bản cập nhật giao diện mới (OTA)! Đang áp dụng...', 'success');
            }
          }
        });
      });
    }).catch(() => {});
  }

  async function checkOtaUpdate() {
    if (_swReg && typeof _swReg.update === 'function') {
      await _swReg.update().catch(() => {});
    }
    if (typeof caches !== 'undefined') {
      const keys = await caches.keys().catch(() => []);
      await Promise.all(keys.filter((k) => k.startsWith('mrl-pwa-')).map((k) => caches.delete(k)));
    }
    window.location.reload();
  }

  registerServiceWorker();

  window.MRLCoreStore = {
    getMode: () => _mode,
    resolveAssetUrl,
    hasUnsyncedChanges,
    ensureLocalSnapshot,
    saveLocalSnapshot,
    getAiConfig,
    saveAiConfig,
    checkOtaUpdate,
    utcNowIso,
    evaluateFlashcardOffline: evaluateFlashcardOfflineJS,
    followUpFlashcardOffline: buildFlashcardFollowUpOfflineJS,
    normalizeColdCheckRows,
    parseColdCheckTextToRows,
    serializeColdCheckRowsToText,
    resolveColdCheckRows,
    normalizeRepairBlocks,
    convertLegacyStepsToBlocks,
    serializeRepairBlocksToText,
    CAP_UNITS: CAP_UNITS_JS,
    isCapacitorColdRow,
    normalizeCapUnit,
    normalizeCapItems,
    serializeCapsToResult,
    parseCapacitorLines,
  };

  window.MRLSyncEngine = {
    getConfig: getSyncConfig,
    saveConfig: saveSyncConfig,
    mergeSnapshots,
    createPrivateGist,
    syncNow,
    scheduleAutoPush,
    exportBackupJson,
    importBackupJson,
  };
})();
