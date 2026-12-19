/* ---------------------------------------------------------------------------
 * 11 Phân hệ 04 // ENG — Lộ trình Phản xạ Theo Ngày (Desktop & Mobile PWA)
 *   - Tách ly hoàn toàn Lộ trình theo Ngày khỏi 57 từ từ điển hệ thống (ENG-xxx)
 *   - Màn hình mặc định: 01 Lộ trình theo Ngày (Day Dashboard + Ôn bài cũ đến hạn)
 *   - Phiên học tập trung: Khóa cứng phạm vi Ngày · Đúng 3 bước A -> B -> C
 *   - Trình nạp Ngày mới (JSON) với live validation + Fix CSS đè chữ
 *   - Phím tắt Desktop: Space (Lật), R (Nghe lại), 1/2/3 (Chấm), <-/-> (Chuyển thẻ)
 * --------------------------------------------------------------------------- */
(function (global) {
  'use strict';

  const LMW_WEEK1_DAY1_CARDS = [
    {
      id: 'lmw_w1_d1_01',
      tag: 'Tuần 1 - Ngày 1',
      card_type: 'chunk',
      situation_vi: 'Giới thiệu nghề kỹ thuật viên sửa điện tử công nghiệp hơn 1 năm',
      chunk_en: "I've been working as an industrial electronics repair technician for over a year.",
      visual_cue: 'Hình dung bản thân đứng tại bàn sửa chữa với biến tần và servo trước mặt',
      phonetic_alert: 'technician /tekˈnɪʃ.ən/ (nhấn âm 2: téc-ní-sần)',
      keywords: ['industrial electronics', 'repair technician', 'over a year'],
      slots: [],
    },
    {
      id: 'lmw_w1_d1_02',
      tag: 'Tuần 1 - Ngày 1',
      card_type: 'chunk',
      situation_vi: 'Nói công việc hàng ngày là chẩn đoán và sửa biến tần, servo drive và HMI',
      chunk_en: 'My daily job is diagnosing and repairing VFDs, servo drives, and HMIs.',
      visual_cue: 'Hình dung 3 thiết bị đặt cạnh nhau: biến tần, bộ servo, màn hình HMI',
      phonetic_alert: 'diagnosing /ˌdaɪ.əɡˈnoʊ.zɪŋ/ (đai-ơg-nâu-ding)',
      keywords: ['daily job', 'diagnosing', 'repairing', 'VFDs', 'servo drives', 'HMIs'],
      slots: [],
    },
    {
      id: 'lmw_w1_d1_03',
      tag: 'Tuần 1 - Ngày 1',
      card_type: 'chunk',
      situation_vi: 'Khẳng định mình sửa bo mạch tới tận mức linh kiện, không chỉ thay nguyên cụm',
      chunk_en: 'I troubleshoot boards down to the component level, not just module swapping.',
      visual_cue: 'Hình dung cảnh tay cầm mỏ hàn khò thay con optocoupler/điện trở trên PCB',
      phonetic_alert: 'component /kəmˈpoʊ.nənt/ (nhấn âm 2)',
      keywords: ['troubleshoot', 'component level', 'module swapping'],
      slots: [],
    },
    {
      id: 'lmw_w1_d1_04',
      tag: 'Tuần 1 - Ngày 1',
      card_type: 'chunk',
      situation_vi: 'Kể các thiết bị đo hay dùng: đồng hồ vạn năng, máy hiện sóng, camera nhiệt',
      chunk_en: 'I regularly use a multimeter, an oscilloscope, and a thermal camera.',
      visual_cue: 'Hình dung 3 đồ nghề đặt trên bàn kỹ thuật: đồng hồ đo, máy hiện sóng, camera nhiệt',
      phonetic_alert: 'oscilloscope /əˈsɪl.ə.skoʊp/; thermal /ˈθɜːr.məl/',
      keywords: ['multimeter', 'oscilloscope', 'thermal camera'],
      slots: [],
    },
    {
      id: 'lmw_w1_d1_05',
      tag: 'Tuần 1 - Ngày 1',
      card_type: 'chunk',
      situation_vi: 'Nói mình dò lỗi từ tầng công suất, mạch kích (gate driver) tới mạch điều khiển',
      chunk_en: 'I trace faults from the power stage and gate drivers to the control circuit.',
      visual_cue: 'Hình dung đường dò mạch từ khối IGBT -> bo kích -> bo CPU điều khiển',
      phonetic_alert: 'circuit /ˈsɜːr.kɪt/ (đọc là sơ-kịt, không đọc sơ-cui)',
      keywords: ['trace faults', 'power stage', 'gate drivers', 'control circuit'],
      slots: [],
    },
    {
      id: 'lmw_w1_d1_06',
      tag: 'Tuần 1 - Cứu nguy',
      card_type: 'chunk',
      situation_vi: '(Cứu nguy 1) Đối phương nói quá nhanh, xin nhắc lại chậm hơn một chút',
      chunk_en: 'Sorry, could you repeat that a bit slower?',
      visual_cue: 'Hình dung đang gọi điện thoại, ra hiệu tay nhẹ nhàng xin nói chậm lại',
      phonetic_alert: 'Nhấn rõ repeat /rɪˈpiːt/ và slower /ˈsloʊ.ər/',
      keywords: ['repeat', 'bit slower'],
      slots: [],
    },
    {
      id: 'lmw_w1_d1_07',
      tag: 'Tuần 1 - Cứu nguy',
      card_type: 'chunk',
      situation_vi: '(Cứu nguy 2) Muốn xác nhận lại xem mình có nghe hiểu đúng ý họ không',
      chunk_en: 'Just to make sure I got it right, you mean...?',
      visual_cue: 'Hình dung gật đầu xác nhận lại thao tác trước khi chạm que đo vào bo mạch',
      phonetic_alert: 'Nối âm mượt: got it right',
      keywords: ['make sure', 'got it right', 'you mean'],
      slots: [],
    },
    {
      id: 'lmw_w1_d1_08',
      tag: 'Tuần 1 - Cứu nguy',
      card_type: 'chunk',
      situation_vi: '(Cứu nguy 3) Nhờ kỹ sư hãng đánh vần lại mã lỗi cho chắc chắn',
      chunk_en: 'Could you spell out that alarm code for me?',
      visual_cue: 'Hình dung tay cầm bút chuẩn bị ghi mã lỗi vào sổ tay',
      phonetic_alert: 'spell out /spel aʊt/, alarm /əˈlɑːrm/',
      keywords: ['spell out', 'alarm code'],
      slots: [],
    },
    {
      id: 'lmw_w1_d1_slot_01',
      tag: 'Tuần 1 - Slot Swap',
      card_type: 'slot_swap',
      situation_vi: 'Luyện thay biến số: Công việc hàng ngày là sửa [Thiết bị] của các hãng như [Hãng]',
      chunk_en: 'My daily job is repairing [A] from brands like [B].',
      visual_cue: 'Nói liền mạch 5 cặp không dừng giữa chừng',
      phonetic_alert: 'Nhấn vào tên thiết bị và tên hãng',
      keywords: ['daily job', 'repairing', 'brands like'],
      slots: [
        { A: 'VFDs', B: 'Siemens' },
        { A: 'servo drives', B: 'Yaskawa' },
        { A: 'HMIs', B: 'Delta' },
        { A: 'power supplies', B: 'Danfoss' },
        { A: 'control boards', B: 'Schneider' },
      ],
    },
    {
      id: 'lmw_w1_d1_slot_02',
      tag: 'Tuần 1 - Slot Swap',
      card_type: 'slot_swap',
      situation_vi: 'Luyện thay biến số: Tôi dùng [Dụng cụ đo] để kiểm tra [Hạng mục]',
      chunk_en: 'I use [A] to check [B].',
      visual_cue: 'Mắt hình dung đúng đồ nghề đang đo trên bàn sửa chữa',
      phonetic_alert: 'oscilloscope /əˈsɪl.ə.skoʊp/; waveforms /ˈweɪv.fɔːrmz/',
      keywords: ['use', 'check'],
      slots: [
        { A: 'a multimeter', B: 'the DC bus' },
        { A: 'an oscilloscope', B: 'the gate drive waveforms' },
        { A: 'a thermal camera', B: 'shorted components' },
        { A: 'a component analyzer', B: 'faulty transistors' },
      ],
    },
  ];

  // -------------------------------------------------------------------------
  // Thin-Stroke SVG Icon Helpers (Pro UI, Zero Emojis)
  // -------------------------------------------------------------------------
  function _svg(path, size = 15, cls = '') {
    return `<svg class="rm-ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  }

  const ICONS = {
    flame: (s = 15) => _svg('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>', s),
    plus: (s = 15) => _svg('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>', s),
    upload: (s = 15) => _svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>', s),
    clock: (s = 15) => _svg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>', s),
    play: (s = 14) => _svg('<polygon points="6 4 20 12 6 20 6 4"/>', s),
    pause: (s = 14) => _svg('<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>', s),
    stop: (s = 14) => _svg('<rect x="5" y="5" width="14" height="14" rx="2"/>', s),
    list: (s = 14) => _svg('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>', s),
    trash: (s = 14) => _svg('<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>', s),
    arrowLeft: (s = 14) => _svg('<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>', s),
    arrowRight: (s = 14) => _svg('<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>', s),
    volume: (s = 15) => _svg('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>', s),
    mic: (s = 15) => _svg('<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>', s),
    eye: (s = 15) => _svg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>', s),
    repeat: (s = 15) => _svg('<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>', s),
    check: (s = 14) => _svg('<polyline points="20 6 9 17 4 12"/>', s),
    edit: (s = 14) => _svg('<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>', s),
    copy: (s = 14) => _svg('<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', s),
    sparkles: (s = 14) => _svg('<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z"/>', s),
    lock: (s = 13) => _svg('<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', s),
    unlock: (s = 13) => _svg('<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>', s),
    headphones: (s = 15) => _svg('<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>', s),
    refresh: (s = 14) => _svg('<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>', s),
    bolt: (s = 14) => _svg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', s),
    bell: (s = 15) => _svg('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>', s),
    alert: (s = 15) => _svg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', s),
    target: (s = 15) => _svg('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>', s),
  };

  function _esc(v) {
    return typeof escapeHtml === 'function'
      ? escapeHtml(v)
      : String(v ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // -------------------------------------------------------------------------
  // Local RAM-only Audio Recorder (MediaRecorder + ObjectURL cleanup)
  // Tuyệt đối không lưu Blob/base64 vào localStorage hay đồng bộ lên Gist.
  // -------------------------------------------------------------------------
  const audioRecorderService = (() => {
    let _mediaRecorder = null;
    let _stream = null;
    let _chunks = [];
    let _startTs = 0;
    let _activeAudioEl = null;

    function isSupported() {
      return Boolean(
        typeof global !== 'undefined'
        && global.navigator?.mediaDevices?.getUserMedia
        && typeof global.MediaRecorder !== 'undefined'
      );
    }

    function pickMimeType() {
      if (typeof global.MediaRecorder === 'undefined' || typeof global.MediaRecorder.isTypeSupported !== 'function') {
        return '';
      }
      const candidates = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/mp4;codecs=mp4a.40.2',
        'audio/ogg;codecs=opus',
      ];
      for (const m of candidates) {
        try {
          if (global.MediaRecorder.isTypeSupported(m)) return m;
        } catch (_) {}
      }
      return '';
    }

    function _releaseStream() {
      if (_stream) {
        try { _stream.getTracks().forEach((t) => t.stop()); } catch (_) {}
        _stream = null;
      }
    }

    async function start() {
      if (!isSupported()) throw new Error('Trình duyệt không hỗ trợ ghi âm MediaRecorder');
      abort();
      _stream = await global.navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = pickMimeType();
      _chunks = [];
      _startTs = Date.now();
      _mediaRecorder = mimeType
        ? new global.MediaRecorder(_stream, { mimeType })
        : new global.MediaRecorder(_stream);
      _mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) _chunks.push(ev.data);
      };
      _mediaRecorder.start(250);
      return { mimeType: _mediaRecorder.mimeType || mimeType || 'audio/webm' };
    }

    function stop() {
      return new Promise((resolve) => {
        if (!_mediaRecorder) {
          _releaseStream();
          resolve(null);
          return;
        }
        const rec = _mediaRecorder;
        const durationMs = Math.max(0, Date.now() - _startTs);
        const finalize = () => {
          const outMime = rec.mimeType || (_chunks[0]?.type) || 'audio/webm';
          const blob = new Blob(_chunks, { type: outMime });
          _chunks = [];
          _mediaRecorder = null;
          _releaseStream();
          if (!blob.size) {
            resolve(null);
            return;
          }
          const url = URL.createObjectURL(blob);
          resolve({ blob, url, mimeType: outMime, durationMs });
        };
        if (rec.state === 'inactive') {
          finalize();
          return;
        }
        rec.onstop = finalize;
        rec.onerror = finalize;
        try { rec.stop(); } catch (_) { finalize(); }
      });
    }

    function abort() {
      stopPlayback();
      if (_mediaRecorder && _mediaRecorder.state !== 'inactive') {
        try { _mediaRecorder.onstop = null; _mediaRecorder.stop(); } catch (_) {}
      }
      _mediaRecorder = null;
      _chunks = [];
      _releaseStream();
    }

    function stopPlayback() {
      if (_activeAudioEl) {
        try { _activeAudioEl.pause(); _activeAudioEl.src = ''; } catch (_) {}
        _activeAudioEl = null;
      }
    }

    function playUrl(url, onEnd) {
      if (!url) return false;
      stopPlayback();
      const audio = new Audio(url);
      _activeAudioEl = audio;
      audio.onended = () => {
        if (_activeAudioEl === audio) _activeAudioEl = null;
        if (typeof onEnd === 'function') onEnd();
      };
      audio.onerror = () => {
        if (_activeAudioEl === audio) _activeAudioEl = null;
        if (typeof onEnd === 'function') onEnd();
      };
      audio.play().catch(() => {
        if (_activeAudioEl === audio) _activeAudioEl = null;
        if (typeof onEnd === 'function') onEnd();
      });
      return true;
    }

    function revokeUrl(url) {
      stopPlayback();
      if (url && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        try { URL.revokeObjectURL(url); } catch (_) {}
      }
    }

    return { isSupported, pickMimeType, start, stop, abort, playUrl, stopPlayback, revokeUrl };
  })();

  // -------------------------------------------------------------------------
  // Card Normalization & Grouping Helpers
  // -------------------------------------------------------------------------
  function normalizeEnglishCard(raw) {
    const c = raw || {};
    const cardType = String(c.card_type || '').trim().toLowerCase() === 'slot_swap' ? 'slot_swap' : 'chunk';
    const chunkEn = String(c.chunk_en || '').trim() || String(c.example_en || '').trim() || String(c.term || '').trim();
    const situationVi = String(c.situation_vi || '').trim() || String(c.example_vi || '').trim() || String(c.meaning_vi || '').trim();
    const visualCue = String(c.visual_cue || '').trim();
    const phoneticAlert = String(c.phonetic_alert || '').trim() || String(c.ipa || '').trim();
    const tag = String(c.tag || '').trim();
    const rawKeywords = Array.isArray(c.keywords) ? c.keywords.map((k) => String(k || '').trim()).filter(Boolean) : [];
    const fallbackKeywords = rawKeywords.length
      ? rawKeywords
      : (String(c.collocations || '').trim()
        ? String(c.collocations).split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5)
        : (String(c.term || '').trim() ? [String(c.term).trim()] : []));
    const slotSource = Array.isArray(c.slots) ? c.slots : (Array.isArray(c.slot_swaps) ? c.slot_swaps : []);
    const slots = slotSource.filter((s) => s && typeof s === 'object' && Object.keys(s).length > 0);
    const rawSteps = Array.isArray(c.steps_done) ? c.steps_done : [];
    const stepSet = new Set(rawSteps.map((x) => String(x || '').trim().toUpperCase()));
    const stepsDone = ['A', 'B', 'C'].filter((s) => stepSet.has(s));
    const roadmap = typeof isRoadmapCard === 'function' ? isRoadmapCard(c) : false;
    const dayKey = roadmap && typeof getRoadmapDayKey === 'function' ? getRoadmapDayKey(c) : '';
    return {
      ...c,
      id: String(c.id || ''),
      tag,
      lessonDay: dayKey,
      isRoadmap: roadmap,
      cardType,
      chunkEn,
      situationVi,
      visualCue,
      phoneticAlert,
      keywords: rawKeywords,
      effectiveKeywords: fallbackKeywords,
      slots,
      stepsDone,
    };
  }

  function _resolveSpeakableText(card) {
    if (!card) return '';
    if (card.cardType === 'slot_swap' && card.slots && card.slots.length) {
      return _resolveSlotSentenceText(card.chunkEn, card.slots[0]);
    }
    return card.chunkEn || '';
  }

  function _resolveSlotSentenceText(chunkEn, slotObj) {
    const slot = slotObj || {};
    return String(chunkEn || '').replace(/\[([A-Za-z0-9_]+)\]/g, (full, k) => (slot[k] !== undefined ? String(slot[k]) : full));
  }

  function _formatElapsedSec(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function _matchKeywordPhrase(kw, transcript) {
    const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    const tNorm = ` ${norm(transcript)} `;
    const kNorm = norm(kw);
    if (!kNorm || !tNorm.trim()) return false;
    if (tNorm.includes(` ${kNorm} `) || tNorm.includes(kNorm)) return true;
    const kWords = kNorm.split(' ').filter((w) => w.length >= 3);
    return kWords.length >= 2 && kWords.every((w) => tNorm.includes(w));
  }

  function _highlightKeywordsInSentenceHtml(sentence, keywords) {
    const clean = String(sentence || '');
    const kws = (keywords || []).filter((k) => String(k || '').trim().length >= 2);
    if (!kws.length) return _esc(clean);
    const sorted = [...kws].sort((a, b) => b.length - a.length);
    const escaped = sorted.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(`(${escaped.join('|')})`, 'gi');
    const parts = clean.split(re);
    return parts.map((p, idx) => (idx % 2 === 1 ? `<mark class="rm-kw-mark">${_esc(p)}</mark>` : _esc(p))).join('');
  }

  function _getAllCards() {
    return (typeof state !== 'undefined' && Array.isArray(state.englishCards)) ? state.englishCards : [];
  }

  function getRoadmapCards() {
    return _getAllCards().filter((c) => (typeof isRoadmapCard === 'function' ? isRoadmapCard(c) : false));
  }

  const CLEARED_DAYS_STORAGE_KEY = 'mrl-eng-cleared-days-v1';

  function _localTodayKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function _parseLocalDateTimeMs(raw) {
    const s = String(raw || '').trim();
    if (!s) return 0;
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(s)) {
      const ms = Date.parse(s.slice(0, 19).replace(' ', 'T'));
      return Number.isNaN(ms) ? 0 : ms;
    }
    const ms = Date.parse(s);
    return Number.isNaN(ms) ? 0 : ms;
  }

  function _getStoredClearedDaysToday() {
    const today = _localTodayKey();
    try {
      const raw = localStorage.getItem(CLEARED_DAYS_STORAGE_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.date !== today || !Array.isArray(parsed.days)) return new Set();
      return new Set(parsed.days.map((x) => String(x || '').trim()).filter(Boolean));
    } catch (_) {
      return new Set();
    }
  }

  function markRoadmapDayClearedToday(dayKey) {
    const clean = String(dayKey || '').trim();
    if (!clean) return;
    const today = _localTodayKey();
    const set = _getStoredClearedDaysToday();
    set.add(clean);
    try {
      localStorage.setItem(CLEARED_DAYS_STORAGE_KEY, JSON.stringify({ date: today, days: Array.from(set) }));
    } catch (_) {}
  }

  function getRoadmapDaysSummary() {
    const map = new Map();
    const todayKey = _localTodayKey();
    const nowMs = Date.now();
    const storedCleared = _getStoredClearedDaysToday();

    getRoadmapCards().forEach((raw) => {
      const card = normalizeEnglishCard(raw);
      const dayKey = card.lessonDay || 'Lộ trình chung';
      if (!map.has(dayKey)) map.set(dayKey, []);
      map.get(dayKey).push(card);
    });
    const list = Array.from(map.entries()).map(([dayKey, cards]) => {
      const sortedCards = [...cards].sort((a, b) => String(a.id).localeCompare(String(b.id), undefined, { numeric: true }));
      const mastered = sortedCards.filter((c) => (typeof isRoadmapCardMastered === 'function' ? isRoadmapCardMastered(c) : c.srs_stage === 'mastered')).length;
      const studied = sortedCards.filter((c) => (typeof isRoadmapCardStudied === 'function' ? isRoadmapCardStudied(c) : c.srs_stage !== 'new')).length;
      const dueCards = sortedCards.filter((c) => (typeof isRoadmapCardDue === 'function' ? isRoadmapCardDue(c) : false));
      const due = dueCards.length;
      const freshCards = sortedCards.filter((c) => !(typeof isRoadmapCardStudied === 'function' ? isRoadmapCardStudied(c) : c.srs_stage !== 'new'));
      const waiting = sortedCards.filter((c) => {
        const isMast = typeof isRoadmapCardMastered === 'function' ? isRoadmapCardMastered(c) : c.srs_stage === 'mastered';
        const isStud = typeof isRoadmapCardStudied === 'function' ? isRoadmapCardStudied(c) : c.srs_stage !== 'new';
        const isDueNow = typeof isRoadmapCardDue === 'function' ? isRoadmapCardDue(c) : false;
        return isStud && !isMast && !isDueNow;
      }).length;
      const fresh = Math.max(0, sortedCards.length - studied);
      const masteredPct = sortedCards.length ? Math.round((mastered * 100) / sortedCards.length) : 0;
      const studiedPct = sortedCards.length ? Math.round((studied * 100) / sortedCards.length) : 0;
      const learningPct = Math.max(0, studiedPct - masteredPct);
      const stepCounts = {
        A: sortedCards.filter((c) => (c.stepsDone || []).includes('A')).length,
        B: sortedCards.filter((c) => (c.stepsDone || []).includes('B')).length,
        C: sortedCards.filter((c) => (c.stepsDone || []).includes('C')).length,
      };

      let maxOverdueDays = 0;
      dueCards.forEach((c) => {
        const dueMs = _parseLocalDateTimeMs(c.next_review_at);
        if (dueMs > 0 && nowMs > dueMs) {
          const dDiff = Math.floor((nowMs - dueMs) / 86400000);
          if (dDiff > maxOverdueDays) maxOverdueDays = dDiff;
        }
      });

      const reviewedTodayCount = sortedCards.filter((c) => String(c.last_reviewed_at || '').slice(0, 10) === todayKey).length;
      const clearedToday = Boolean(
        sortedCards.length > 0 && due === 0 && (
          (storedCleared.has(dayKey) && fresh === 0)
          || (fresh === 0 && reviewedTodayCount > 0)
          || (reviewedTodayCount >= sortedCards.length)
        )
      );

      let decayLevel = 'fresh';
      let decayLabel = 'Trí nhớ còn tươi';
      let retentionPct = 100;
      if (clearedToday) {
        decayLevel = 'cleared';
        decayLabel = 'Đã xử gọn hôm nay!';
        retentionPct = 100;
      } else if (due > 0 && maxOverdueDays >= 3) {
        decayLevel = 'critical';
        decayLabel = `Nguy cơ quên sạch (trễ ${maxOverdueDays} ngày!)`;
        retentionPct = Math.max(12, 74 - maxOverdueDays * 11);
      } else if (due > 0 && maxOverdueDays >= 1) {
        decayLevel = 'overdue';
        decayLabel = `Đang rơi rụng (trễ ${maxOverdueDays} ngày)`;
        retentionPct = Math.max(38, 82 - maxOverdueDays * 11);
      } else if (due > 0) {
        decayLevel = 'due_today';
        decayLabel = 'Đến hạn ôn hôm nay';
        retentionPct = 72;
      } else if (studied === 0) {
        decayLevel = 'unstarted';
        decayLabel = 'Bài mới chưa mở';
        retentionPct = 0;
      } else if (fresh > 0) {
        decayLevel = 'in_progress';
        decayLabel = `Đang học dở (${studied}/${sortedCards.length} câu)`;
        retentionPct = Math.max(35, studiedPct);
      }

      const estQuickMin = Math.max(1, Math.ceil(((due > 0 ? due : sortedCards.length) * 12) / 60));

      return {
        dayKey,
        cards: sortedCards,
        dueCardIds: dueCards.map((c) => c.id),
        freshCardIds: freshCards.map((c) => c.id),
        total: sortedCards.length,
        mastered,
        studied,
        due,
        waiting,
        fresh,
        completed: sortedCards.length > 0 && mastered === sortedCards.length,
        pct: masteredPct,
        masteredPct,
        studiedPct,
        learningPct,
        stepCounts,
        maxOverdueDays,
        reviewedTodayCount,
        clearedToday,
        decayLevel,
        decayLabel,
        retentionPct,
        estQuickMin,
      };
    });
    list.sort((a, b) => {
      if (typeof parseRoadmapDayOrder === 'function') {
        const oa = parseRoadmapDayOrder(a.dayKey);
        const ob = parseRoadmapDayOrder(b.dayKey);
        if (oa.week !== ob.week) return oa.week - ob.week;
        if (oa.day !== ob.day) return oa.day - ob.day;
      }
      return a.dayKey.localeCompare(b.dayKey, 'vi', { numeric: true });
    });
    return list;
  }

  function getRoadmapCoachStatus() {
    const days = getRoadmapDaysSummary();
    const dueDays = [...days.filter((d) => d.due > 0)].sort((a, b) => {
      if (b.maxOverdueDays !== a.maxOverdueDays) return b.maxOverdueDays - a.maxOverdueDays;
      if (b.due !== a.due) return b.due - a.due;
      return 0;
    });
    const freshDays = days.filter((d) => d.fresh > 0 && d.due === 0);
    const clearedDaysToday = days.filter((d) => d.clearedToday);
    const clearedCountToday = clearedDaysToday.length;
    const dailyDayGoal = 1;
    const dayGoalReached = clearedCountToday >= dailyDayGoal;
    const totalDueCards = days.reduce((acc, d) => acc + d.due, 0);
    const totalFreshCards = days.reduce((acc, d) => acc + d.fresh, 0);
    const hasWorkPending = totalDueCards > 0 || totalFreshCards > 0;
    const strictAlertActive = Boolean(days.length > 0 && !dayGoalReached && hasWorkPending);
    const worstOverdueDays = dueDays.length ? dueDays[0].maxOverdueDays : 0;
    const topTargetDay = dueDays[0] || freshDays[0] || days[0] || null;
    return {
      days,
      dueDays,
      freshDays,
      clearedDaysToday,
      clearedCountToday,
      dailyDayGoal,
      dayGoalReached,
      totalDueCards,
      totalFreshCards,
      hasWorkPending,
      strictAlertActive,
      worstOverdueDays,
      topTargetDay,
    };
  }

  function _getRoadmapSessionDeck() {
    const rm = state.enRoadmap || {};
    const allRm = getRoadmapCards().map(normalizeEnglishCard);
    const byId = new Map(allRm.map((c) => [c.id, c]));
    if (rm.sessionScope === 'due') {
      if (rm.sessionStep === 'Q' && Array.isArray(rm.quickQueueIds) && rm.quickQueueIds.length) {
        const qDeck = rm.quickQueueIds.map((id) => byId.get(id)).filter(Boolean);
        if (qDeck.length) return qDeck;
      }
      const idSet = new Set(rm.dueCardIds || []);
      let deck = allRm.filter((c) => idSet.has(c.id));
      if (!deck.length) {
        deck = allRm.filter((c) => (typeof isRoadmapCardDue === 'function' ? isRoadmapCardDue(c) : false));
      }
      return deck;
    }
    if (rm.sessionStep === 'Q' && Array.isArray(rm.quickQueueIds) && rm.quickQueueIds.length) {
      const qDeck = rm.quickQueueIds.map((id) => byId.get(id)).filter(Boolean);
      if (qDeck.length) return qDeck;
    }
    if (Array.isArray(rm.scopedCardIds) && rm.scopedCardIds.length) {
      const scoped = rm.scopedCardIds.map((id) => byId.get(id)).filter(Boolean);
      if (scoped.length) return scoped;
    }
    const dayKey = rm.sessionDayKey || '';
    const days = getRoadmapDaysSummary();
    const hit = days.find((d) => d.dayKey === dayKey);
    return hit ? hit.cards : [];
  }

  // -------------------------------------------------------------------------
  // Ephemeral Reflex Session State (Timers & RAM Audio Only)
  // -------------------------------------------------------------------------
  const reflexState = {
    aStarted: false,
    aCardId: '',
    aPhase: 'idle', // 'idle' | 'speaking' | 'countdown' | 'flipped'
    aTimedOut: false,
    aSoftUnlocked: false,
    aReactionMs: null,
    aTimerId: null,
    aStartAt: 0,

    bCardId: '',
    bFlipped: false,
    bCountdownStartedAt: 0,
    bTimedOut: false,
    bReactionMs: null,
    bTimerId: null,
    bRecording: false,
    bRecTimerId: null,
    bRecStartAt: 0,
    bAudioUrl: '',
    bPlayingSelf: false,
    bTranscript: '',
    bManualTranscript: '',
    bAiLoading: false,
    bAiResult: null,
    bRecognition: null,

    cCardId: '',
    cSlotIdx: 0,
    cRunning: false,
    cPaused: false,
    cIntervalSec: 4,
    cTimerId: null,
    cElapsedMs: 0,
    cLastTickAt: 0,
    cRecording: false,
    cAudioUrl: '',
    cPlayingSelf: false,

    qCardId: '',
    qFlipped: false,
    qCountdownStartedAt: 0,
    qTimedOut: false,
    qReactionMs: null,
    qTimerId: null,
  };

  function _clearModeQTimer() {
    if (reflexState.qTimerId) {
      clearInterval(reflexState.qTimerId);
      reflexState.qTimerId = null;
    }
  }

  function _clearModeATimer() {
    if (reflexState.aTimerId) {
      clearInterval(reflexState.aTimerId);
      reflexState.aTimerId = null;
    }
  }

  function _clearModeBTimer() {
    if (reflexState.bTimerId) {
      clearInterval(reflexState.bTimerId);
      reflexState.bTimerId = null;
    }
    if (reflexState.bRecTimerId) {
      clearInterval(reflexState.bRecTimerId);
      reflexState.bRecTimerId = null;
    }
  }

  function _clearModeCTimer() {
    if (reflexState.cTimerId) {
      clearInterval(reflexState.cTimerId);
      reflexState.cTimerId = null;
    }
  }

  function _stopSpeechRecognition() {
    if (reflexState.bRecognition) {
      try {
        reflexState.bRecognition.onresult = null;
        reflexState.bRecognition.onerror = null;
        reflexState.bRecognition.onend = null;
        reflexState.bRecognition.stop();
      } catch (_) {}
      reflexState.bRecognition = null;
    }
  }

  function _revokeModeBAudio() {
    if (reflexState.bAudioUrl) {
      audioRecorderService.revokeUrl(reflexState.bAudioUrl);
      reflexState.bAudioUrl = '';
      reflexState.bPlayingSelf = false;
    }
  }

  function _revokeModeCAudio() {
    if (reflexState.cAudioUrl) {
      audioRecorderService.revokeUrl(reflexState.cAudioUrl);
      reflexState.cAudioUrl = '';
      reflexState.cPlayingSelf = false;
    }
  }

  function cleanupReflexSession(options = {}) {
    _clearModeQTimer();
    _clearModeATimer();
    _clearModeBTimer();
    _clearModeCTimer();
    _stopSpeechRecognition();
    if (global.ttsService) global.ttsService.stop();
    audioRecorderService.abort();
    reflexState.qCardId = '';
    reflexState.qFlipped = false;
    reflexState.qTimedOut = false;
    reflexState.aCardId = '';
    reflexState.aPhase = 'idle';
    reflexState.bCardId = '';
    reflexState.bFlipped = false;
    reflexState.bTimedOut = false;
    reflexState.bRecording = false;
    reflexState.cRunning = false;
    reflexState.cPaused = false;
    reflexState.cRecording = false;
    if (!options.keepAudioUrls) {
      _revokeModeBAudio();
      _revokeModeCAudio();
    }
  }

  if (typeof global !== 'undefined' && typeof global.addEventListener === 'function') {
    global.addEventListener('beforeunload', () => cleanupReflexSession());
  }

  // -------------------------------------------------------------------------
  // Navigation & Roadmap Actions
  // -------------------------------------------------------------------------
  function _rerenderRoadmap() {
    if (typeof renderEnQuizView === 'function') renderEnQuizView();
  }

  function backToRoadmapDashboard() {
    cleanupReflexSession();
    state.enRoadmap.view = 'dashboard';
    state.enRoadmap.stepDone = false;
    if (typeof saveWorkspaceMemory === 'function') saveWorkspaceMemory('english');
    _rerenderRoadmap();
  }

  function openRoadmapDayList(dayKey) {
    cleanupReflexSession();
    state.enRoadmap.view = 'day_list';
    state.enRoadmap.listDayKey = dayKey;
    if (typeof saveWorkspaceMemory === 'function') saveWorkspaceMemory('english');
    _rerenderRoadmap();
  }

  function _ensureInEnglishRoadmapTab() {
    if (typeof closeStrictCoachModal === 'function') closeStrictCoachModal(true);
    if (state.activeWorkspace !== 'english' || state.activeTab !== 'en-quiz') {
      if (typeof enterWorkspace === 'function') {
        enterWorkspace('english', 'en-quiz', { skipSaveMemory: false });
      }
    }
  }

  function startRoadmapDaySession(dayKey, step = 'A', startIdx = 0, scopeMode = 'day_all') {
    _ensureInEnglishRoadmapTab();
    cleanupReflexSession();
    const days = getRoadmapDaysSummary();
    const dayObj = days.find((d) => d.dayKey === dayKey);
    let scopedIds = dayObj ? dayObj.cards.map((c) => c.id) : [];
    let resolvedScopeMode = scopeMode || 'day_all';
    if (dayObj) {
      if (resolvedScopeMode === 'day_due' && dayObj.dueCardIds.length) {
        scopedIds = [...dayObj.dueCardIds];
      } else if (resolvedScopeMode === 'day_new' && dayObj.freshCardIds.length) {
        scopedIds = [...dayObj.freshCardIds];
      } else {
        resolvedScopeMode = 'day_all';
      }
    }

    state.enRoadmap.view = 'session';
    state.enRoadmap.sessionScope = 'day';
    state.enRoadmap.sessionScopeMode = resolvedScopeMode;
    state.enRoadmap.sessionDayKey = dayKey;
    state.enRoadmap.sessionStep = ['Q', 'A', 'B', 'C'].includes(step) ? step : 'A';
    state.enRoadmap.scopedCardIds = scopedIds;
    state.enRoadmap.quickQueueIds = [...scopedIds];
    state.enRoadmap.quickRetryMap = {};
    state.enRoadmap.cardIdx = Math.max(0, Math.min(Number(startIdx) || 0, Math.max(0, scopedIds.length - 1)));
    state.enRoadmap.stepDone = false;
    state.enRoadmap.weakCardIds = [];
    reflexState.cSlotIdx = 0;
    reflexState.cElapsedMs = 0;

    const deck = _getRoadmapSessionDeck();
    const firstCard = deck[state.enRoadmap.cardIdx];
    if (state.enRoadmap.sessionStep === 'Q' && firstCard) {
      _prepareModeQState(firstCard);
      _rerenderRoadmap();
    } else if (state.enRoadmap.sessionStep === 'A' && firstCard) {
      reflexState.aStarted = true;
      _prepareModeAState(firstCard, 'speaking');
      _rerenderRoadmap();
      _triggerModeASpeech(firstCard);
    } else if (state.enRoadmap.sessionStep === 'B' && firstCard) {
      _prepareModeBState(firstCard);
      _rerenderRoadmap();
    } else {
      _rerenderRoadmap();
    }
    if (typeof saveWorkspaceMemory === 'function') saveWorkspaceMemory('english');
  }

  function startRoadmapQuickDayDue(dayKey) {
    const days = getRoadmapDaysSummary();
    const hit = days.find((d) => d.dayKey === dayKey);
    if (hit && hit.due > 0) {
      startRoadmapDaySession(dayKey, 'Q', 0, 'day_due');
    } else {
      startRoadmapDaySession(dayKey, 'Q', 0, 'day_all');
    }
  }

  function startRoadmapQuickDayAll(dayKey) {
    startRoadmapDaySession(dayKey, 'Q', 0, 'day_all');
  }

  function startRoadmapNewCardsDay(dayKey) {
    startRoadmapDaySession(dayKey, 'A', 0, 'day_new');
  }

  function startRoadmapDueSession(stepOverride = 'Q') {
    _ensureInEnglishRoadmapTab();
    const dueCards = getRoadmapCards()
      .map(normalizeEnglishCard)
      .filter((c) => (typeof isRoadmapCardDue === 'function' ? isRoadmapCardDue(c) : false));
    if (!dueCards.length) {
      if (typeof showToast === 'function') showToast('Hôm nay bạn đã hoàn thành hết bài ôn cũ lộ trình.', 'info');
      return;
    }
    cleanupReflexSession();
    const chosenStep = ['Q', 'A', 'B', 'C'].includes(stepOverride) ? stepOverride : 'Q';
    state.enRoadmap.view = 'session';
    state.enRoadmap.sessionScope = 'due';
    state.enRoadmap.sessionScopeMode = 'all_due';
    state.enRoadmap.sessionDayKey = 'Ôn gộp bài cũ đến hạn';
    state.enRoadmap.dueCardIds = dueCards.map((c) => c.id);
    state.enRoadmap.scopedCardIds = [...state.enRoadmap.dueCardIds];
    state.enRoadmap.quickQueueIds = [...state.enRoadmap.dueCardIds];
    state.enRoadmap.quickRetryMap = {};
    state.enRoadmap.sessionStep = chosenStep;
    state.enRoadmap.cardIdx = 0;
    state.enRoadmap.stepDone = false;
    state.enRoadmap.weakCardIds = [];
    if (chosenStep === 'Q') {
      _prepareModeQState(dueCards[0]);
      _rerenderRoadmap();
    } else {
      reflexState.aStarted = true;
      _prepareModeAState(dueCards[0], 'speaking');
      _rerenderRoadmap();
      _triggerModeASpeech(dueCards[0]);
    }
    if (typeof saveWorkspaceMemory === 'function') saveWorkspaceMemory('english');
  }

  function setRoadmapSessionStep(step) {
    if (!['Q', 'A', 'B', 'C'].includes(step)) return;
    cleanupReflexSession();
    state.enRoadmap.sessionStep = step;
    state.enRoadmap.cardIdx = 0;
    state.enRoadmap.stepDone = false;
    const baseIds = state.enRoadmap.sessionScope === 'due'
      ? (state.enRoadmap.dueCardIds || [])
      : (state.enRoadmap.scopedCardIds || []);
    if (step === 'Q') {
      state.enRoadmap.quickQueueIds = [...baseIds];
      state.enRoadmap.quickRetryMap = {};
    }
    reflexState.cSlotIdx = 0;
    reflexState.cElapsedMs = 0;
    const deck = _getRoadmapSessionDeck();
    if (step === 'Q' && deck.length) {
      _prepareModeQState(deck[0]);
      _rerenderRoadmap();
    } else if (step === 'A' && deck.length) {
      reflexState.aStarted = true;
      _prepareModeAState(deck[0], 'speaking');
      _rerenderRoadmap();
      _triggerModeASpeech(deck[0]);
    } else if (step === 'B' && deck.length) {
      _prepareModeBState(deck[0]);
      _rerenderRoadmap();
    } else {
      _rerenderRoadmap();
    }
    if (typeof saveWorkspaceMemory === 'function') saveWorkspaceMemory('english');
  }

  function restartRoadmapStep(step) {
    setRoadmapSessionStep(step || state.enRoadmap.sessionStep || 'A');
  }

  function startWeakCardsReview() {
    const weakIds = state.enRoadmap.weakCardIds || [];
    if (!weakIds.length) {
      backToRoadmapDashboard();
      return;
    }
    cleanupReflexSession();
    state.enRoadmap.sessionScope = 'due';
    state.enRoadmap.sessionDayKey = 'Ôn lại câu còn yếu';
    state.enRoadmap.dueCardIds = [...weakIds];
    state.enRoadmap.sessionStep = 'A';
    state.enRoadmap.cardIdx = 0;
    state.enRoadmap.stepDone = false;
    state.enRoadmap.weakCardIds = [];
    const deck = _getRoadmapSessionDeck();
    if (deck.length) {
      reflexState.aStarted = true;
      _prepareModeAState(deck[0], 'speaking');
      _rerenderRoadmap();
      _triggerModeASpeech(deck[0]);
    } else {
      _rerenderRoadmap();
    }
  }

  function moveRoadmapCard(delta) {
    const deck = _getRoadmapSessionDeck();
    if (!deck.length) return;
    cleanupReflexSession();
    const cur = state.enRoadmap.cardIdx || 0;
    const nextIdx = (cur + delta + deck.length) % deck.length;
    state.enRoadmap.cardIdx = nextIdx;
    state.enRoadmap.stepDone = false;
    reflexState.cSlotIdx = 0;
    reflexState.cElapsedMs = 0;
    const nextCard = deck[nextIdx];
    const step = state.enRoadmap.sessionStep || 'A';
    if (step === 'Q' && nextCard) {
      _prepareModeQState(nextCard);
      _rerenderRoadmap();
    } else if (step === 'A' && nextCard) {
      reflexState.aStarted = true;
      _prepareModeAState(nextCard, 'speaking');
      _rerenderRoadmap();
      _triggerModeASpeech(nextCard);
    } else if (step === 'B' && nextCard) {
      _prepareModeBState(nextCard);
      _rerenderRoadmap();
    } else {
      _rerenderRoadmap();
    }
    if (typeof saveWorkspaceMemory === 'function') saveWorkspaceMemory('english');
  }

  function setReflexTtsRate(rate) {
    if (global.ttsService) global.ttsService.setRate(rate);
    const step = state.enRoadmap?.sessionStep;
    _rerenderRoadmap();
    if (state.enRoadmap?.view === 'session' && step === 'A' && reflexState.aStarted && reflexState.aPhase !== 'flipped') {
      const deck = _getRoadmapSessionDeck();
      const card = deck[Math.min(state.enRoadmap.cardIdx || 0, Math.max(0, deck.length - 1))];
      if (card) _startModeACardAudio(card, rate);
    }
  }

  async function deleteRoadmapSingleCard(cardId) {
    const msg = `Xóa câu "${cardId}" khỏi lộ trình?`;
    const ok = typeof uiConfirm === 'function' ? await uiConfirm(msg) : confirm(msg);
    if (!ok) return;
    try {
      const res = await fetch(`/api/english/cards/${encodeURIComponent(cardId)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Không thể xóa câu này');
      const data = await res.json();
      if (typeof _applyEnglishCardsResponse === 'function') _applyEnglishCardsResponse(data);
      const days = getRoadmapDaysSummary();
      if (state.enRoadmap.view === 'day_list' && !days.some((d) => d.dayKey === state.enRoadmap.listDayKey)) {
        state.enRoadmap.view = 'dashboard';
      }
      _rerenderRoadmap();
      if (typeof showToast === 'function') showToast(`Đã xóa câu ${cardId}`, 'info');
    } catch (err) {
      if (typeof showToast === 'function') showToast(err.message, 'error');
    }
  }

  async function confirmDeleteRoadmapDay(dayKey) {
    const days = getRoadmapDaysSummary();
    const target = days.find((d) => d.dayKey === dayKey);
    if (!target || !target.cards.length) return;
    const msg = `Xóa toàn bộ ${target.total} câu của "${dayKey}"? Thao tác sẽ đồng bộ xóa cả trên Cloud Gist.`;
    const ok = typeof uiConfirm === 'function' ? await uiConfirm(msg) : confirm(msg);
    if (!ok) return;
    try {
      const res = await fetch('/api/english/cards/delete-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: target.cards.map((c) => c.id) }),
      });
      if (!res.ok) throw new Error('Không thể xóa ngày học');
      const data = await res.json();
      if (typeof _applyEnglishCardsResponse === 'function') _applyEnglishCardsResponse(data);
      if (state.enRoadmap.view !== 'dashboard') state.enRoadmap.view = 'dashboard';
      _rerenderRoadmap();
      if (typeof showToast === 'function') showToast(`Đã xóa ${data.deleted_count || target.total} câu của "${dayKey}"`, 'info');
    } catch (err) {
      if (typeof showToast === 'function') showToast(err.message, 'error');
    }
  }

  // -------------------------------------------------------------------------
  // 3-Button Memory Grader (1: Quên -> SM-2 1 | 2: Nhớ mờ -> SM-2 2 | 3: Thuộc chắc -> SM-2 4)
  // -------------------------------------------------------------------------
  let _isGradingRoadmapCard = false;

  async function gradeRoadmapMemory(cardId, memoryChoice) {
    if (_isGradingRoadmapCard) return;
    const choice = Number(memoryChoice); // 1, 2, or 3
    const step = state.enRoadmap.sessionStep || 'A';
    if (step === 'A' && reflexState.aTimedOut && !reflexState.aSoftUnlocked && choice === 3) {
      reflexState.aSoftUnlocked = true;
      if (typeof showToast === 'function') {
        showToast('Đã mở khóa "Thuộc chắc" — bấm lại lần nữa để xác nhận, hoặc chọn Quên / Nhớ mờ.', 'info');
      }
      _refreshModeASoftLockDom();
      return;
    }

    _isGradingRoadmapCard = true;
    try {
      const sm2Grade = choice === 1 ? 1 : (choice === 2 ? 2 : 4);
      if (choice <= 2) {
        if (!Array.isArray(state.enRoadmap.weakCardIds)) state.enRoadmap.weakCardIds = [];
        if (!state.enRoadmap.weakCardIds.includes(cardId)) state.enRoadmap.weakCardIds.push(cardId);
      }

      // In Quick Review (Step Q), re-queue forgotten cards (choice === 1) at the end of the round!
      let forgotUnresolved = false;
      if (step === 'Q' && choice === 1) {
        if (!Array.isArray(state.enRoadmap.quickQueueIds) || !state.enRoadmap.quickQueueIds.length) {
          state.enRoadmap.quickQueueIds = _getRoadmapSessionDeck().map((c) => c.id);
        }
        state.enRoadmap.quickRetryMap = state.enRoadmap.quickRetryMap || {};
        const curRetries = Number(state.enRoadmap.quickRetryMap[cardId] || 0);
        if (curRetries < 3) {
          state.enRoadmap.quickQueueIds.push(cardId);
          state.enRoadmap.quickRetryMap[cardId] = curRetries + 1;
          if (typeof showToast === 'function') {
            showToast('Đã xếp câu này xuống cuối vòng để hỏi lại cho tới khi bạn nhớ!', 'info');
          }
        } else {
          forgotUnresolved = true;
        }
      }

      const deck = _getRoadmapSessionDeck();
      const curIdx = Math.min(state.enRoadmap.cardIdx || 0, Math.max(0, deck.length - 1));
      const isLastInStep = curIdx >= deck.length - 1;

      // Pre-trigger audio synchronously for Step A next card (mobile autoplay safe)
      if (step === 'A' && !isLastInStep && deck[curIdx + 1]) {
        const nextCard = deck[curIdx + 1];
        _clearModeATimer();
        _prepareModeAState(nextCard, 'speaking');
        _triggerModeASpeech(nextCard);
      } else {
        cleanupReflexSession();
      }

      const prevCoach = getRoadmapCoachStatus();
      const modeMap = { Q: 'combat_reflex', A: 'audio_reflex', B: 'combat_reflex', C: 'slot_swap' };
      try {
        const res = await fetch(`/api/english/cards/${encodeURIComponent(cardId)}/review`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ grade: sm2Grade, mode: modeMap[step] || 'audio_reflex' }),
        });
        if (!res.ok) throw new Error('Không thể lưu tiến độ SRS');
        const data = await res.json();
        if (typeof _applyEnglishCardsResponse === 'function') _applyEnglishCardsResponse(data);
      } catch (err) {
        if (typeof showToast === 'function') showToast(err.message, 'error');
      }

      if (isLastInStep) {
        cleanupReflexSession();
        state.enRoadmap.stepDone = true;
        if (!forgotUnresolved && choice > 1 && state.enRoadmap.sessionScope === 'day' && state.enRoadmap.sessionDayKey) {
          const afterDays = getRoadmapDaysSummary();
          const afterDayObj = afterDays.find((d) => d.dayKey === state.enRoadmap.sessionDayKey);
          if (
            afterDayObj
            && afterDayObj.due === 0
            && (afterDayObj.fresh === 0 || (state.enRoadmap.sessionScopeMode === 'day_all' && (step === 'Q' || step === 'C')))
          ) {
            markRoadmapDayClearedToday(afterDayObj.dayKey);
          }
        }
        const nextCoach = getRoadmapCoachStatus();
        if (!prevCoach.dayGoalReached && nextCoach.dayGoalReached && typeof showToast === 'function') {
          showToast('🎉 Tuyệt vời! Bạn đã hoàn thành mục tiêu 1 Ngày Tiếng Anh hôm nay!', 'success');
        }
      } else {
        state.enRoadmap.cardIdx = curIdx + 1;
        state.enRoadmap.stepDone = false;
        reflexState.cSlotIdx = 0;
        reflexState.cElapsedMs = 0;
        const updatedDeck = _getRoadmapSessionDeck();
        const upcoming = updatedDeck[state.enRoadmap.cardIdx];
        if (step === 'Q' && upcoming) {
          _prepareModeQState(upcoming);
        } else if (step === 'B' && upcoming) {
          _prepareModeBState(upcoming);
        }
      }
      if (typeof refreshStrictCoachUi === 'function') refreshStrictCoachUi();
      if (typeof saveWorkspaceMemory === 'function') saveWorkspaceMemory('english');
      _rerenderRoadmap();
    } finally {
      _isGradingRoadmapCard = false;
    }
  }

  function _computeNextFuzzyDays(card) {
    const ivl = Number(card?.interval_days || 0);
    if (ivl < 1) return 1;
    if (ivl < 2) return 2;
    if (ivl < 3) return 3;
    return Math.max(Math.floor(ivl) + 1, Math.round(ivl * 1.25));
  }

  function _renderThreeGradeButtonsHtml(cardOrId, softLocked = false) {
    const cardObj = (cardOrId && typeof cardOrId === 'object')
      ? cardOrId
      : (_getAllCards().find((c) => c.id === String(cardOrId || '')) || { id: String(cardOrId || ''), interval_days: 0 });
    const cardId = String(cardObj.id || '');
    const nextFuzzyDays = _computeNextFuzzyDays(cardObj);
    const isQuick = state.enRoadmap?.sessionStep === 'Q';
    return `
      <div class="rm-grade-bar">
        <button type="button" class="rm-grade-btn g-forgot" onclick="gradeRoadmapMemory('${_esc(cardId)}', 1)">
          <span class="rm-grade-title">Quên <kbd>1</kbd></span>
          <small>${isQuick ? 'Hỏi lại cuối vòng' : 'Ôn lại sau 10 phút'}</small>
        </button>
        <button type="button" class="rm-grade-btn g-fuzzy" onclick="gradeRoadmapMemory('${_esc(cardId)}', 2)">
          <span class="rm-grade-title">Nhớ mờ <kbd>2</kbd></span>
          <small>Ôn sau ${nextFuzzyDays} ngày</small>
        </button>
        <button type="button" class="rm-grade-btn g-solid ${softLocked ? 'soft-locked' : ''}" onclick="gradeRoadmapMemory('${_esc(cardId)}', 3)">
          <span class="rm-grade-title">${softLocked ? ICONS.lock(13) : ''} Thuộc chắc <kbd>3</kbd></span>
          <small>Cộng tiến độ Ngày</small>
        </button>
      </div>`;
  }

  // -------------------------------------------------------------------------
  // STEP Q: ÔN NHANH 1 VÒNG (~2 PHÚT / NGÀY)
  // -------------------------------------------------------------------------
  function _prepareModeQState(card) {
    _clearModeQTimer();
    if (!card) return;
    reflexState.qCardId = card.id;
    reflexState.qFlipped = false;
    reflexState.qTimedOut = false;
    reflexState.qReactionMs = null;
    reflexState.qCountdownStartedAt = performance.now();
    _startModeQCountdown(card.id);
  }

  function _startModeQCountdown(cardId) {
    _clearModeQTimer();
    reflexState.qCountdownStartedAt = performance.now();
    reflexState.qTimerId = setInterval(() => {
      if (reflexState.qCardId !== cardId || reflexState.qFlipped) {
        _clearModeQTimer();
        return;
      }
      const elapsed = performance.now() - reflexState.qCountdownStartedAt;
      const rem = Math.max(0, 3000 - elapsed);
      const fill = document.getElementById('reflex-q-timer-fill');
      const txt = document.getElementById('reflex-q-timer-text');
      const pct = Math.max(0, Math.min(100, (rem / 3000) * 100));
      if (fill) {
        fill.style.width = `${pct.toFixed(1)}%`;
        fill.classList.toggle('warn', rem > 0 && rem <= 1000);
        fill.classList.toggle('expired', rem <= 0);
      }
      if (txt) {
        if (rem <= 0) {
          txt.textContent = 'Quá 3s — Bật câu Tiếng Anh ngay rồi bấm Space!';
          txt.classList.add('is-expired');
        } else {
          txt.textContent = `Bật câu Tiếng Anh ra miệng trong ${(rem / 1000).toFixed(1)}s`;
          txt.classList.remove('is-expired');
        }
      }
      if (rem <= 0) {
        _clearModeQTimer();
        reflexState.qTimedOut = true;
      }
    }, 50);
  }

  function previewModeQAudio() {
    const deck = _getRoadmapSessionDeck();
    const card = deck[Math.min(state.enRoadmap.cardIdx || 0, Math.max(0, deck.length - 1))];
    if (card && global.ttsService) {
      global.ttsService.speak(_resolveSpeakableText(card));
    }
  }

  function flipModeQCard() {
    if (reflexState.qFlipped) return;
    _clearModeQTimer();
    if (!reflexState.qTimedOut && reflexState.qCountdownStartedAt > 0) {
      reflexState.qReactionMs = Math.max(100, Math.round(performance.now() - reflexState.qCountdownStartedAt));
    }
    reflexState.qFlipped = true;
    const deck = _getRoadmapSessionDeck();
    const card = deck[Math.min(state.enRoadmap.cardIdx || 0, Math.max(0, deck.length - 1))];
    _rerenderRoadmap();
    if (card && global.ttsService) {
      global.ttsService.speak(_resolveSpeakableText(card));
    }
  }

  function replayModeQAudio(rateOverride) {
    const deck = _getRoadmapSessionDeck();
    const card = deck[Math.min(state.enRoadmap.cardIdx || 0, Math.max(0, deck.length - 1))];
    if (!card || !global.ttsService) return;
    if (rateOverride !== undefined) global.ttsService.setRate(rateOverride);
    global.ttsService.speak(_resolveSpeakableText(card), { rate: rateOverride });
  }

  function _renderStepQHtml(card) {
    if (reflexState.qCardId !== card.id) {
      _prepareModeQState(card);
    }
    const retryCnt = Number(state.enRoadmap?.quickRetryMap?.[card.id] || 0);
    const firstSlotHint = (card.cardType === 'slot_swap' && card.slots && card.slots.length)
      ? Object.entries(card.slots[0]).map(([k, v]) => `[${k}] = ${v}`).join(' · ')
      : '';

    return `
      <div class="srs-fc-card reflex-card reflex-mode-q">
        ${!reflexState.qFlipped ? `
          <div class="reflex-front-wrap">
            <div class="reflex-back-top">
              <span class="reflex-mode-badge is-quick">${ICONS.bolt(13)} ÔN NHANH 1 VÒNG (~2 PHÚT / NGÀY)</span>
              ${retryCnt > 0 ? `<span class="rm-retry-pill">${ICONS.repeat(12)} Nhắc lại câu vừa quên (#${retryCnt})</span>` : ''}
            </div>
            <div class="reflex-situation-prompt">${_esc(card.situationVi)}</div>
            ${firstSlotHint ? `<div class="rm-q-slot-hint">Biến mẫu: <b>${_esc(firstSlotHint)}</b></div>` : ''}

            <div class="reflex-countdown-wrap">
              <div class="reflex-countdown-head">
                <span id="reflex-q-timer-text" class="reflex-timer-text ${reflexState.qTimedOut ? 'is-expired' : ''}">
                  ${reflexState.qTimedOut ? 'Quá 3s — Bật câu Tiếng Anh ngay rồi bấm Space!' : 'Bật câu Tiếng Anh ra miệng trong 3.0s'}
                </span>
              </div>
              <div class="reflex-countdown-bar">
                <div id="reflex-q-timer-fill" class="reflex-countdown-fill ${reflexState.qTimedOut ? 'expired' : ''}" style="width:${reflexState.qTimedOut ? '0%' : '100%'};"></div>
              </div>
            </div>

            <div class="reflex-mic-actions">
              <button type="button" class="btn btn-indigo reflex-big-btn" onclick="flipModeQCard()">
                ${ICONS.eye(15)} Lật đối chiếu &amp; Nghe mẫu <kbd>Space</kbd>
              </button>
              <button type="button" class="btn reflex-flip-secondary" onclick="previewModeQAudio()">
                ${ICONS.headphones(15)} Nghe gợi ý trước <kbd>R</kbd>
              </button>
            </div>
          </div>
        ` : `
          <div class="reflex-back-wrap">
            <div class="reflex-back-top">
              <span class="reflex-mode-badge is-quick">${ICONS.bolt(13)} ĐÁP ÁN ÔN NHANH</span>
              ${reflexState.qTimedOut
                ? `<span class="reflex-perf-pill slow">Phản xạ &gt; 3s</span>`
                : `<span class="reflex-perf-pill fast">Phản xạ nhanh${reflexState.qReactionMs ? ` (${(reflexState.qReactionMs / 1000).toFixed(1)}s)` : ''}</span>`}
            </div>

            <div class="reflex-chunk-en">${_highlightKeywordsInSentenceHtml(_resolveSpeakableText(card), card.effectiveKeywords)}</div>
            <div class="reflex-situation-vi">${_esc(card.situationVi)}</div>

            ${card.cardType === 'slot_swap' && card.slots && card.slots.length > 1 ? `
              <div class="rm-q-slots-preview">
                ${card.slots.slice(0, 4).map((sl, si) => `<span class="rm-q-slot-chip">${si + 1}. ${_esc(Object.values(sl).join(' → '))}</span>`).join('')}
              </div>` : ''}

            <div class="reflex-audio-actions" style="justify-content:flex-start;margin:10px 0;">
              <button type="button" class="btn btn-sm btn-indigo" onclick="replayModeQAudio(1.0)">${ICONS.volume(14)} Nghe lại 1.0x <kbd>R</kbd></button>
              <button type="button" class="btn btn-sm" onclick="replayModeQAudio(1.15)">Nghe lại 1.15x</button>
            </div>

            ${card.phoneticAlert ? `
              <div class="reflex-phonetic-box">
                <b>Lưu ý phát âm:</b> ${_esc(card.phoneticAlert)}
              </div>` : ''}

            ${_renderThreeGradeButtonsHtml(card, false)}
          </div>
        `}
      </div>`;
  }

  // -------------------------------------------------------------------------
  // STEP A: NGHE PHẢN XẠ (Audio-First 2s)
  // -------------------------------------------------------------------------
  function _prepareModeAState(card, phase) {
    reflexState.aCardId = card.id;
    reflexState.aPhase = phase || 'idle';
    reflexState.aTimedOut = false;
    reflexState.aSoftUnlocked = false;
    reflexState.aReactionMs = null;
    reflexState.aStartAt = 0;
  }

  function _updateModeATimerDom(remMs, totalMs = 2000) {
    const fill = document.getElementById('reflex-a-timer-fill');
    const txt = document.getElementById('reflex-a-timer-text');
    const warn = document.getElementById('reflex-a-timeout-warn');
    const pct = Math.max(0, Math.min(100, (remMs / totalMs) * 100));
    if (fill) {
      fill.style.width = `${pct.toFixed(1)}%`;
      fill.classList.toggle('warn', remMs > 0 && remMs <= 800);
      fill.classList.toggle('expired', remMs <= 0);
    }
    if (txt) {
      if (remMs <= 0) {
        txt.textContent = 'Quá 2 giây — Phản xạ chậm';
        txt.classList.add('is-expired');
      } else {
        txt.textContent = `Còn ${(remMs / 1000).toFixed(1)}s để bật nghĩa`;
        txt.classList.remove('is-expired');
      }
    }
    if (warn) warn.classList.toggle('hidden', remMs > 0);
  }

  function _refreshModeASoftLockDom() {
    const locked = Boolean(reflexState.aTimedOut && !reflexState.aSoftUnlocked);
    document.querySelectorAll('.rm-step-a-grade .rm-grade-btn.g-solid').forEach((btn) => {
      btn.classList.toggle('soft-locked', locked);
    });
    const banner = document.getElementById('reflex-a-softlock-banner');
    if (banner) banner.classList.toggle('hidden', !locked);
  }

  function _startModeACountdown(cardId) {
    _clearModeATimer();
    if (reflexState.aCardId !== cardId || reflexState.aPhase === 'flipped') return;
    reflexState.aPhase = 'countdown';
    reflexState.aStartAt = performance.now();
    _updateModeATimerDom(2000, 2000);
    const statusEl = document.getElementById('reflex-a-audio-status');
    if (statusEl) statusEl.textContent = 'Bắt đầu đếm ngược 2 giây — hãy bấm Lật thẻ ngay!';

    reflexState.aTimerId = setInterval(() => {
      if (reflexState.aCardId !== cardId || reflexState.aPhase !== 'countdown') {
        _clearModeATimer();
        return;
      }
      const elapsed = performance.now() - reflexState.aStartAt;
      const rem = Math.max(0, 2000 - elapsed);
      _updateModeATimerDom(rem, 2000);
      if (rem <= 0) {
        _clearModeATimer();
        reflexState.aTimedOut = true;
        reflexState.aSoftUnlocked = false;
      }
    }, 50);
  }

  function _triggerModeASpeech(card, rateOverride) {
    if (!card || !global.ttsService) return;
    _clearModeATimer();
    reflexState.aCardId = card.id;
    reflexState.aPhase = 'speaking';
    const statusEl = document.getElementById('reflex-a-audio-status');
    if (statusEl) statusEl.textContent = 'Đang phát âm (chờ đọc xong để đếm 2s)...';
    _updateModeATimerDom(2000, 2000);

    global.ttsService.speak(_resolveSpeakableText(card), {
      rate: rateOverride !== undefined ? rateOverride : global.ttsService.getRate(),
      onEnd: () => {
        if (reflexState.aCardId === card.id && reflexState.aPhase === 'speaking') {
          _startModeACountdown(card.id);
        }
      },
    });
  }

  function _startModeACardAudio(card, rateOverride) {
    reflexState.aStarted = true;
    _prepareModeAState(card, 'speaking');
    _rerenderRoadmap();
    _triggerModeASpeech(card, rateOverride);
  }

  function startModeAAudioSession() {
    const deck = _getRoadmapSessionDeck();
    if (!deck.length) return;
    const card = deck[Math.min(state.enRoadmap.cardIdx || 0, deck.length - 1)];
    _startModeACardAudio(card);
  }

  function replayModeACard(rateOverride) {
    const deck = _getRoadmapSessionDeck();
    if (!deck.length) return;
    const card = deck[Math.min(state.enRoadmap.cardIdx || 0, deck.length - 1)];
    if (rateOverride !== undefined && global.ttsService) global.ttsService.setRate(rateOverride);
    if (reflexState.aPhase === 'flipped') {
      if (global.ttsService) global.ttsService.speak(_resolveSpeakableText(card), { rate: rateOverride });
      _rerenderRoadmap();
      return;
    }
    _startModeACardAudio(card, rateOverride);
  }

  function flipModeACard() {
    if (reflexState.aPhase === 'flipped') return;
    _clearModeATimer();
    if (global.ttsService) global.ttsService.stop();
    if (reflexState.aPhase === 'countdown' && reflexState.aStartAt > 0) {
      reflexState.aReactionMs = Math.max(100, Math.round(performance.now() - reflexState.aStartAt));
    } else if (reflexState.aPhase === 'speaking') {
      reflexState.aReactionMs = 0;
    }
    reflexState.aPhase = 'flipped';
    _rerenderRoadmap();
  }

  function unlockModeASoftLock() {
    reflexState.aSoftUnlocked = true;
    _refreshModeASoftLockDom();
    if (typeof showToast === 'function') showToast('Đã mở khóa nút Thuộc chắc [3]', 'info');
  }

  function _renderStepAHtml(card) {
    if (reflexState.aCardId !== card.id) {
      _clearModeATimer();
      _prepareModeAState(card, 'idle');
    }
    const flipped = reflexState.aPhase === 'flipped';
    const rate = global.ttsService ? global.ttsService.getRate() : 1.0;
    const softLocked = Boolean(reflexState.aTimedOut && !reflexState.aSoftUnlocked);
    const aRemMs = reflexState.aTimedOut
      ? 0
      : (reflexState.aPhase === 'countdown' && reflexState.aStartAt > 0
        ? Math.max(0, 2000 - (performance.now() - reflexState.aStartAt))
        : 2000);
    const aPct = Math.max(0, Math.min(100, (aRemMs / 2000) * 100));

    return `
      <div class="srs-fc-card reflex-card reflex-mode-a">
        ${!flipped ? `
          <div class="reflex-front-wrap">
            <div class="reflex-mode-badge">${ICONS.headphones(13)} BƯỚC A · NGHE PHẢN XẠ (2 GIÂY)</div>
            ${!reflexState.aStarted ? `
              <div class="reflex-start-gate">
                <p style="font-size:13.5px;color:var(--muted);margin:0 0 14px;">Bấm <b>Bắt đầu nghe</b> để phát âm thanh câu tiếng Anh (ẩn chữ và nghĩa). Sau khi đọc xong, bạn có <b>2 giây</b> để bật nghĩa và lật thẻ.</p>
                <button type="button" class="btn btn-indigo reflex-big-btn" onclick="startModeAAudioSession()">${ICONS.play(14)} Bắt đầu nghe thẻ này</button>
              </div>
            ` : `
              <div id="reflex-a-audio-status" class="reflex-status-line">
                ${reflexState.aPhase === 'speaking' ? 'Đang phát âm (chờ đọc xong để đếm 2s)...' : (reflexState.aTimedOut ? 'Quá 2 giây — Phản xạ chậm' : 'Hãy bật nghĩa trong đầu và bấm Lật thẻ!')}
              </div>

              <div class="reflex-audio-actions">
                <button type="button" class="btn btn-indigo reflex-play-main" onclick="replayModeACard()">${ICONS.volume(15)} Nghe lại <kbd>R</kbd></button>
                <button type="button" class="btn ${Math.abs(rate - 1.0) < 0.01 ? 'btn-indigo' : ''}" onclick="replayModeACard(1.0)">1.0x</button>
                <button type="button" class="btn ${Math.abs(rate - 1.15) < 0.01 ? 'btn-indigo' : ''}" onclick="replayModeACard(1.15)">1.15x</button>
              </div>

              <div class="reflex-countdown-wrap">
                <div class="reflex-countdown-head">
                  <span id="reflex-a-timer-text" class="reflex-timer-text ${reflexState.aTimedOut ? 'is-expired' : ''}">
                    ${reflexState.aTimedOut ? 'Quá 2 giây — Phản xạ chậm' : (reflexState.aPhase === 'speaking' ? 'Đang phát âm...' : 'Đếm ngược 2.0s')}
                  </span>
                </div>
                <div class="reflex-countdown-bar">
                  <div id="reflex-a-timer-fill" class="reflex-countdown-fill ${reflexState.aTimedOut ? 'expired' : (aRemMs <= 800 ? 'warn' : '')}" style="width:${aPct.toFixed(1)}%;"></div>
                </div>
                <div id="reflex-a-timeout-warn" class="reflex-timeout-banner ${reflexState.aTimedOut ? '' : 'hidden'}">
                  Quá 2 giây — Phản xạ chậm (khuyến nghị chọn Quên hoặc Nhớ mờ ở mặt sau)
                </div>
              </div>

              <div class="reflex-flip-row">
                <button type="button" class="btn btn-indigo reflex-big-btn" onclick="flipModeACard()">${ICONS.eye(15)} Lật thẻ xem đáp án <kbd>Space</kbd></button>
              </div>
            `}
          </div>
        ` : `
          <div class="reflex-back-wrap">
            <div class="reflex-back-top">
              <span class="reflex-mode-badge">${ICONS.headphones(13)} ĐÁP ÁN BƯỚC A</span>
              ${reflexState.aTimedOut
                ? `<span class="reflex-perf-pill slow">Quá 2 giây — Phản xạ chậm</span>`
                : `<span class="reflex-perf-pill fast">Phản xạ đạt chuẩn${reflexState.aReactionMs ? ` (${(reflexState.aReactionMs / 1000).toFixed(1)}s)` : ''}</span>`}
            </div>

            <div class="reflex-chunk-en">${_highlightKeywordsInSentenceHtml(card.chunkEn, card.effectiveKeywords)}</div>
            <div class="reflex-situation-vi">${_esc(card.situationVi)}</div>

            <div class="reflex-audio-actions" style="justify-content:flex-start;margin:10px 0;">
              <button type="button" class="btn btn-sm btn-indigo" onclick="replayModeACard(1.0)">${ICONS.volume(14)} Nghe lại 1.0x <kbd>R</kbd></button>
              <button type="button" class="btn btn-sm" onclick="replayModeACard(1.15)">Nghe lại 1.15x</button>
            </div>

            ${card.visualCue ? `
              <div class="reflex-visual-cue-box">
                <div class="reflex-box-lbl">HÌNH DUNG NGỮ CẢNH</div>
                <div>${_esc(card.visualCue)}</div>
              </div>` : ''}

            ${card.phoneticAlert ? `
              <div class="reflex-phonetic-box">
                <b>Lưu ý phát âm:</b> ${_esc(card.phoneticAlert)}
              </div>` : ''}

            <div id="reflex-a-softlock-banner" class="reflex-timeout-banner ${softLocked ? '' : 'hidden'}">
              <span>Quá 2 giây — Khuyến nghị chọn Quên hoặc Nhớ mờ.</span>
              <button type="button" class="btn btn-sm" onclick="unlockModeASoftLock()">${ICONS.unlock(13)} Mở khóa Thuộc chắc</button>
            </div>

            <div class="rm-step-a-grade">${_renderThreeGradeButtonsHtml(card, softLocked)}</div>
          </div>
        `}
      </div>`;
  }

  // -------------------------------------------------------------------------
  // STEP B: NÓI PHẢN XẠ (Combat Reflex 3s)
  // -------------------------------------------------------------------------
  function _prepareModeBState(card) {
    _clearModeBTimer();
    _stopSpeechRecognition();
    audioRecorderService.abort();
    _revokeModeBAudio();
    reflexState.bCardId = card.id;
    reflexState.bFlipped = false;
    reflexState.bTimedOut = false;
    reflexState.bReactionMs = null;
    reflexState.bRecording = false;
    reflexState.bTranscript = '';
    reflexState.bManualTranscript = '';
    reflexState.bAiLoading = false;
    reflexState.bAiResult = null;
    reflexState.bCountdownStartedAt = performance.now();
    _startModeBCountdown(card.id);
  }

  function _startModeBCountdown(cardId) {
    _clearModeBTimer();
    reflexState.bCountdownStartedAt = performance.now();
    reflexState.bTimerId = setInterval(() => {
      if (reflexState.bCardId !== cardId || reflexState.bFlipped || reflexState.bRecording) {
        _clearModeBTimer();
        return;
      }
      const elapsed = performance.now() - reflexState.bCountdownStartedAt;
      const rem = Math.max(0, 3000 - elapsed);
      const fill = document.getElementById('reflex-b-timer-fill');
      const txt = document.getElementById('reflex-b-timer-text');
      const pct = Math.max(0, Math.min(100, (rem / 3000) * 100));
      if (fill) {
        fill.style.width = `${pct.toFixed(1)}%`;
        fill.classList.toggle('warn', rem > 0 && rem <= 1000);
        fill.classList.toggle('expired', rem <= 0);
      }
      if (txt) {
        if (rem <= 0) {
          txt.textContent = 'Quá 3 giây — Hãy mở miệng nói ngay!';
          txt.classList.add('is-expired');
        } else {
          txt.textContent = `Phản xạ mở miệng trong ${(rem / 1000).toFixed(1)}s`;
          txt.classList.remove('is-expired');
        }
      }
      if (rem <= 0) {
        clearInterval(reflexState.bTimerId);
        reflexState.bTimerId = null;
        reflexState.bTimedOut = true;
      }
    }, 50);
  }

  function _hasSpeechRecognition() {
    return typeof global !== 'undefined' && Boolean(global.SpeechRecognition || global.webkitSpeechRecognition);
  }

  function _startParallelSpeechRecognition(onText) {
    const SpeechRec = global.SpeechRecognition || global.webkitSpeechRecognition;
    if (!SpeechRec) return null;
    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = true;
      rec.continuous = typeof global.matchMedia === 'function' ? !global.matchMedia('(max-width: 767px)').matches : true;
      rec.onresult = (ev) => {
        let txt = '';
        for (let i = 0; i < ev.results.length; i += 1) {
          txt += `${ev.results[i][0].transcript} `;
        }
        onText(txt.trim());
      };
      rec.onerror = () => {};
      rec.onend = () => {};
      rec.start();
      return rec;
    } catch (_) {
      return null;
    }
  }

  async function toggleModeBRecording() {
    const deck = _getRoadmapSessionDeck();
    if (!deck.length) return;
    const card = deck[Math.min(state.enRoadmap.cardIdx || 0, deck.length - 1)];

    if (reflexState.bRecording) {
      _clearModeBTimer();
      _stopSpeechRecognition();
      const recOut = await audioRecorderService.stop();
      reflexState.bRecording = false;
      _revokeModeBAudio();
      if (recOut && recOut.url) reflexState.bAudioUrl = recOut.url;
      reflexState.bManualTranscript = reflexState.bTranscript;
      reflexState.bFlipped = true;
      _rerenderRoadmap();
      return;
    }

    _clearModeBTimer();
    _revokeModeBAudio();
    reflexState.bTranscript = '';
    reflexState.bManualTranscript = '';
    reflexState.bAiResult = null;
    if (!reflexState.bTimedOut && reflexState.bCountdownStartedAt > 0) {
      reflexState.bReactionMs = Math.max(100, Math.round(performance.now() - reflexState.bCountdownStartedAt));
    }
    try {
      await audioRecorderService.start();
      reflexState.bRecording = true;
      reflexState.bRecStartAt = Date.now();
      reflexState.bRecognition = _startParallelSpeechRecognition((txt) => {
        reflexState.bTranscript = txt;
        const liveEl = document.getElementById('reflex-b-live-transcript');
        if (liveEl) liveEl.textContent = txt || 'Đang lắng nghe...';
      });
      _rerenderRoadmap();
      reflexState.bRecTimerId = setInterval(() => {
        const lbl = document.getElementById('reflex-b-rec-timer');
        if (lbl) lbl.textContent = _formatElapsedSec(Date.now() - reflexState.bRecStartAt);
      }, 250);
    } catch (_) {
      reflexState.bRecording = false;
      if (typeof showToast === 'function') {
        showToast('Không truy cập được Micro — bạn vẫn có thể lật thẻ để tự đối chiếu và chấm SRS.', 'error');
      }
    }
  }

  function flipModeBWithoutRecording() {
    _clearModeBTimer();
    _stopSpeechRecognition();
    if (!reflexState.bTimedOut && reflexState.bCountdownStartedAt > 0) {
      reflexState.bReactionMs = Math.max(100, Math.round(performance.now() - reflexState.bCountdownStartedAt));
    }
    reflexState.bFlipped = true;
    _rerenderRoadmap();
  }

  function togglePlayModeBSelfAudio() {
    if (!reflexState.bAudioUrl) return;
    if (reflexState.bPlayingSelf) {
      audioRecorderService.stopPlayback();
      reflexState.bPlayingSelf = false;
      const btn = document.getElementById('reflex-b-self-play-btn');
      if (btn) btn.innerHTML = `${ICONS.volume(15)} Nghe lại giọng mình`;
      return;
    }
    reflexState.bPlayingSelf = true;
    const btn = document.getElementById('reflex-b-self-play-btn');
    if (btn) btn.innerHTML = `${ICONS.stop(14)} Dừng phát giọng mình`;
    audioRecorderService.playUrl(reflexState.bAudioUrl, () => {
      reflexState.bPlayingSelf = false;
      const b = document.getElementById('reflex-b-self-play-btn');
      if (b) b.innerHTML = `${ICONS.volume(15)} Nghe lại giọng mình`;
    });
  }

  function playModeBSampleAudio() {
    const deck = _getRoadmapSessionDeck();
    const card = deck[Math.min(state.enRoadmap.cardIdx || 0, Math.max(0, deck.length - 1))];
    if (card && global.ttsService) {
      global.ttsService.speak(_resolveSpeakableText(card));
    }
  }

  function setModeBManualTranscript(val) {
    reflexState.bManualTranscript = String(val || '');
  }

  async function runModeBAiCoach() {
    const deck = _getRoadmapSessionDeck();
    const card = deck[Math.min(state.enRoadmap.cardIdx || 0, Math.max(0, deck.length - 1))];
    if (!card) return;
    const typedEl = document.getElementById('reflex-b-ai-input');
    const spoken = (typedEl ? typedEl.value : (reflexState.bManualTranscript || reflexState.bTranscript || '')).trim();
    reflexState.bManualTranscript = spoken;
    if (!spoken) {
      if (typeof showToast === 'function') {
        showToast('Chưa có câu transcript để AI Coach phân tích — hãy gõ nhanh câu bạn vừa nói hoặc thu âm.', 'info');
      }
      typedEl?.focus();
      return;
    }
    reflexState.bAiLoading = true;
    _rerenderRoadmap();
    try {
      const res = await fetch('/api/english/ai-coach-reflex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          card_id: card.id,
          situation_vi: card.situationVi,
          chunk_en: _resolveSpeakableText(card),
          phonetic_alert: card.phoneticAlert,
          keywords: card.effectiveKeywords,
          user_spoken: spoken,
        }),
      });
      if (!res.ok) throw new Error('Không thể gọi AI Coach');
      reflexState.bAiResult = await res.json();
    } catch (err) {
      if (typeof showToast === 'function') showToast(err.message, 'error');
    } finally {
      reflexState.bAiLoading = false;
      _rerenderRoadmap();
    }
  }

  function _renderStepBHtml(card) {
    if (reflexState.bCardId !== card.id) {
      _prepareModeBState(card);
    }
    const voiceInfo = global.ttsService ? global.ttsService.getVoiceInfo() : { shortCode: 'en-IN' };
    const speechSupported = _hasSpeechRecognition();
    const kws = card.effectiveKeywords || [];

    return `
      <div class="srs-fc-card reflex-card reflex-mode-b">
        ${!reflexState.bFlipped ? `
          <div class="reflex-front-wrap">
            <div class="reflex-mode-badge">${ICONS.mic(13)} BƯỚC B · NÓI PHẢN XẠ (3 GIÂY)</div>
            <div class="reflex-situation-prompt">${_esc(card.situationVi)}</div>

            <div class="reflex-countdown-wrap">
              <div class="reflex-countdown-head">
                <span id="reflex-b-timer-text" class="reflex-timer-text ${reflexState.bTimedOut ? 'is-expired' : ''}">
                  ${reflexState.bRecording
                    ? 'Đang ghi âm tại chỗ (RAM)...'
                    : (reflexState.bTimedOut ? 'Quá 3 giây — Hãy mở miệng nói ngay!' : 'Phản xạ mở miệng trong 3.0s')}
                </span>
              </div>
              <div class="reflex-countdown-bar">
                <div id="reflex-b-timer-fill" class="reflex-countdown-fill ${reflexState.bTimedOut ? 'expired' : ''}" style="width:${reflexState.bTimedOut ? '0%' : '100%'};"></div>
              </div>
            </div>

            ${reflexState.bRecording && speechSupported ? `
              <div class="reflex-live-transcript-box">
                <small>Transcript trực tiếp (Offline):</small>
                <div id="reflex-b-live-transcript">${_esc(reflexState.bTranscript || 'Đang lắng nghe giọng Tiếng Anh...')}</div>
              </div>` : ''}

            <div class="reflex-mic-actions">
              <button type="button" class="btn reflex-mic-btn ${reflexState.bRecording ? 'recording' : 'btn-indigo'}" onclick="toggleModeBRecording()">
                ${reflexState.bRecording
                  ? `${ICONS.stop(14)} Dừng thu &amp; Lật thẻ (<span id="reflex-b-rec-timer">${_formatElapsedSec(Date.now() - reflexState.bRecStartAt)}</span>)`
                  : `${ICONS.mic(15)} Bấm để nói (Ghi âm tại chỗ)`}
              </button>
              <button type="button" class="btn reflex-flip-secondary" onclick="flipModeBWithoutRecording()">${ICONS.eye(15)} Lật thẻ (không thu âm) <kbd>Space</kbd></button>
            </div>
            <div class="reflex-ram-note">Audio chỉ lưu tạm trên RAM để tự nghe lại, không lưu ổ cứng hay đồng bộ Gist.</div>
          </div>
        ` : `
          <div class="reflex-back-wrap">
            <div class="reflex-back-top">
              <span class="reflex-mode-badge">${ICONS.mic(13)} ĐỐI CHIẾU BƯỚC B</span>
              ${reflexState.bTimedOut
                ? `<span class="reflex-perf-pill slow">Mở miệng sau 3s</span>`
                : `<span class="reflex-perf-pill fast">Phản xạ nhanh${reflexState.bReactionMs ? ` (${(reflexState.bReactionMs / 1000).toFixed(1)}s)` : ''}</span>`}
            </div>

            <div class="reflex-audio-compare">
              <button type="button" id="reflex-b-self-play-btn" class="btn reflex-compare-btn" ${reflexState.bAudioUrl ? '' : 'disabled'} onclick="togglePlayModeBSelfAudio()">
                ${reflexState.bAudioUrl ? (reflexState.bPlayingSelf ? `${ICONS.stop(14)} Dừng phát giọng mình` : `${ICONS.volume(15)} Nghe lại giọng mình`) : `${ICONS.volume(15)} Chưa có bản ghi`}
              </button>
              <button type="button" class="btn btn-indigo reflex-compare-btn" onclick="playModeBSampleAudio()">
                ${ICONS.headphones(15)} Nghe giọng mẫu (${_esc(voiceInfo.shortCode)}) <kbd>R</kbd>
              </button>
            </div>

            <div class="reflex-chunk-en">${_highlightKeywordsInSentenceHtml(_resolveSpeakableText(card), card.effectiveKeywords)}</div>
            <div class="reflex-situation-vi">${_esc(card.situationVi)}</div>

            ${card.visualCue ? `
              <div class="reflex-visual-cue-box">
                <div class="reflex-box-lbl">HÌNH DUNG NGỮ CẢNH</div>
                <div>${_esc(card.visualCue)}</div>
              </div>` : ''}

            ${card.phoneticAlert ? `
              <div class="reflex-phonetic-box">
                <b>Lưu ý phát âm:</b> ${_esc(card.phoneticAlert)}
              </div>` : ''}

            ${speechSupported ? `
              <div class="reflex-offline-check-box">
                <div class="reflex-box-lbl">CHẤM TỪ KHÓA TỨC THÌ (OFFLINE)</div>
                <div class="reflex-transcript-line">
                  <b>Bạn đã nói:</b>
                  <span>${_esc(reflexState.bTranscript || '— Không bắt được transcript rõ —')}</span>
                </div>
                ${kws.length ? `
                  <div class="reflex-kw-chips">
                    ${kws.map((kw) => {
                      const hit = _matchKeywordPhrase(kw, reflexState.bTranscript);
                      return `<span class="reflex-kw-chip ${hit ? 'hit' : 'miss'}">${hit ? ICONS.check(12) : 'x'} ${_esc(kw)}</span>`;
                    }).join('')}
                  </div>` : ''}
              </div>` : ''}

            <div class="reflex-ai-coach-panel">
              <div class="reflex-ai-coach-row">
                <input id="reflex-b-ai-input" class="inp mono" type="text"
                  placeholder="Transcript để AI Coach chấm (có thể sửa lại hoặc tự gõ câu bạn vừa nói)..."
                  value="${_esc(reflexState.bManualTranscript || reflexState.bTranscript || '')}"
                  oninput="setModeBManualTranscript(this.value)" />
                <button type="button" class="btn btn-sm" onclick="runModeBAiCoach()" ${reflexState.bAiLoading ? 'disabled' : ''}>
                  ${ICONS.sparkles(13)} ${reflexState.bAiLoading ? 'Đang chấm...' : 'AI Coach chấm sâu'}
                </button>
              </div>
              ${reflexState.bAiResult ? `
                <div class="reflex-ai-result">
                  <div class="reflex-ai-head">
                    <b>${reflexState.bAiResult.engine === 'gemini' ? 'Gemini AI Coach' : 'Đánh giá Offline'}</b>
                    <span class="coach-score-pill">Điểm: ${Number(reflexState.bAiResult.score || 0)}/100</span>
                  </div>
                  <div style="font-size:12.5px;font-weight:700;margin:4px 0;">${_esc(reflexState.bAiResult.verdict || '')}</div>
                  ${(reflexState.bAiResult.pronunciation_tips || []).map((t) => `<div class="reflex-ai-tip">- ${_esc(t)}</div>`).join('')}
                  ${(reflexState.bAiResult.grammar_notes || []).map((n) => `<div class="reflex-ai-note">- ${_esc(n)}</div>`).join('')}
                  ${reflexState.bAiResult.improved_en ? `<div class="reflex-ai-improved"><b>Gợi ý nói mượt:</b> ${_esc(reflexState.bAiResult.improved_en)}</div>` : ''}
                </div>` : ''}
            </div>

            ${_renderThreeGradeButtonsHtml(card, false)}
          </div>
        `}
      </div>`;
  }

  // -------------------------------------------------------------------------
  // STEP C: THAY BIẾN SỐ (Slot Swap — hỗ trợ cả thẻ slot_swap lẫn câu chunk qua keywords)
  // -------------------------------------------------------------------------
  function _getCardSlotTargets(card) {
    if (card.slots && card.slots.length) {
      return { mode: 'slots', items: card.slots };
    }
    const kws = (card.effectiveKeywords || []).filter((k) => String(k || '').trim().length >= 2);
    if (kws.length) {
      return { mode: 'keywords', items: kws.map((k, idx) => ({ key: k, idx })) };
    }
    return { mode: 'keywords', items: [{ key: card.chunkEn, idx: 0 }] };
  }

  function _renderHighlightedSlotSentenceHtml(chunkEn, slotObj) {
    const slot = slotObj || {};
    const tokenRe = /\[([A-Za-z0-9_]+)\]/g;
    let out = '';
    let lastIdx = 0;
    let match;
    while ((match = tokenRe.exec(chunkEn)) !== null) {
      out += _esc(chunkEn.slice(lastIdx, match.index));
      const key = match[1];
      const val = slot[key] !== undefined ? String(slot[key]) : `[${key}]`;
      const cls = key.toUpperCase() === 'B' ? 'slot-token-b' : 'slot-token-a';
      out += `<span class="slot-token ${cls}" title="Biến [${_esc(key)}]">${_esc(val)}</span>`;
      lastIdx = tokenRe.lastIndex;
    }
    out += _esc(chunkEn.slice(lastIdx));
    return out;
  }

  function _renderHighlightedKeywordSlotHtml(chunkEn, keywords, activeIdx) {
    const clean = String(chunkEn || '');
    const kws = (keywords || []).map((x) => x.key).filter(Boolean);
    if (!kws.length) return _esc(clean);
    const activeKw = kws[Math.min(activeIdx, kws.length - 1)] || '';
    const sorted = [...kws].sort((a, b) => b.length - a.length);
    const escaped = sorted.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(`(${escaped.join('|')})`, 'gi');
    const parts = clean.split(re);
    return parts.map((p, idx) => {
      if (idx % 2 !== 1) return _esc(p);
      const isActive = p.toLowerCase() === activeKw.toLowerCase();
      return `<span class="slot-token ${isActive ? 'slot-token-a' : 'slot-token-b'}">${_esc(p)}</span>`;
    }).join('');
  }

  function selectSlotSwapPair(pairIdx) {
    const deck = _getRoadmapSessionDeck();
    const card = deck[Math.min(state.enRoadmap.cardIdx || 0, Math.max(0, deck.length - 1))];
    if (!card) return;
    const targets = _getCardSlotTargets(card);
    if (!targets.items.length) return;
    reflexState.cSlotIdx = Math.max(0, Math.min(targets.items.length - 1, Number(pairIdx) || 0));
    reflexState.cElapsedMs = 0;
    _rerenderRoadmap();
  }

  function setSlotSwapInterval(sec) {
    reflexState.cIntervalSec = [3, 4, 5].includes(Number(sec)) ? Number(sec) : 4;
    reflexState.cElapsedMs = 0;
    _rerenderRoadmap();
  }

  function speakCurrentSlotSwapSentence() {
    const deck = _getRoadmapSessionDeck();
    const card = deck[Math.min(state.enRoadmap.cardIdx || 0, Math.max(0, deck.length - 1))];
    if (!card || !global.ttsService) return;
    const targets = _getCardSlotTargets(card);
    if (targets.mode === 'slots') {
      const slot = targets.items[Math.min(reflexState.cSlotIdx, targets.items.length - 1)];
      global.ttsService.speak(_resolveSlotSentenceText(card.chunkEn, slot));
    } else {
      global.ttsService.speak(card.chunkEn);
    }
  }

  function _startSlotSwapTick() {
    _clearModeCTimer();
    reflexState.cLastTickAt = performance.now();
    reflexState.cTimerId = setInterval(() => {
      if (!reflexState.cRunning || reflexState.cPaused) return;
      const deck = _getRoadmapSessionDeck();
      const card = deck[Math.min(state.enRoadmap.cardIdx || 0, Math.max(0, deck.length - 1))];
      if (!card) {
        _clearModeCTimer();
        return;
      }
      const targets = _getCardSlotTargets(card);
      if (!targets.items.length) {
        _clearModeCTimer();
        return;
      }
      const now = performance.now();
      reflexState.cElapsedMs += (now - reflexState.cLastTickAt);
      reflexState.cLastTickAt = now;
      const totalMs = reflexState.cIntervalSec * 1000;

      const fill = document.getElementById('slotswap-timer-fill');
      const txt = document.getElementById('slotswap-timer-text');
      const rem = Math.max(0, totalMs - reflexState.cElapsedMs);
      if (fill) fill.style.width = `${Math.max(0, Math.min(100, (rem / totalMs) * 100)).toFixed(1)}%`;
      if (txt) txt.textContent = `Biến thể ${reflexState.cSlotIdx + 1}/${targets.items.length} · Chuyển sau ${(rem / 1000).toFixed(1)}s`;

      if (reflexState.cElapsedMs >= totalMs) {
        reflexState.cElapsedMs = 0;
        if (reflexState.cSlotIdx + 1 < targets.items.length) {
          reflexState.cSlotIdx += 1;
          _rerenderRoadmap();
        } else {
          _finishSlotSwapRun();
        }
      }
    }, 80);
  }

  async function _finishSlotSwapRun() {
    _clearModeCTimer();
    reflexState.cRunning = false;
    reflexState.cPaused = false;
    if (reflexState.cRecording) {
      const recOut = await audioRecorderService.stop();
      reflexState.cRecording = false;
      _revokeModeCAudio();
      if (recOut && recOut.url) reflexState.cAudioUrl = recOut.url;
    }
    if (typeof showToast === 'function') {
      showToast('Hoàn tất lượt chạy Thay biến số — bạn có thể nghe lại hoặc chấm độ nhớ.', 'success');
    }
    _rerenderRoadmap();
  }

  async function startSlotSwapAutoRun(withMic = false) {
    const deck = _getRoadmapSessionDeck();
    const card = deck[Math.min(state.enRoadmap.cardIdx || 0, Math.max(0, deck.length - 1))];
    if (!card) return;
    _clearModeCTimer();
    if (withMic && !reflexState.cRecording) {
      _revokeModeCAudio();
      try {
        await audioRecorderService.start();
        reflexState.cRecording = true;
      } catch (_) {
        reflexState.cRecording = false;
        if (typeof showToast === 'function') showToast('Không mở được Micro — tiếp tục chạy tự động không thu âm.', 'info');
      }
    }
    reflexState.cSlotIdx = 0;
    reflexState.cElapsedMs = 0;
    reflexState.cRunning = true;
    reflexState.cPaused = false;
    _rerenderRoadmap();
    _startSlotSwapTick();
  }

  function togglePauseSlotSwapRun() {
    if (!reflexState.cRunning) return;
    reflexState.cPaused = !reflexState.cPaused;
    reflexState.cLastTickAt = performance.now();
    _rerenderRoadmap();
  }

  async function toggleSlotSwapRecording() {
    if (reflexState.cRecording) {
      const recOut = await audioRecorderService.stop();
      reflexState.cRecording = false;
      _revokeModeCAudio();
      if (recOut && recOut.url) reflexState.cAudioUrl = recOut.url;
      _rerenderRoadmap();
      return;
    }
    _revokeModeCAudio();
    try {
      await audioRecorderService.start();
      reflexState.cRecording = true;
      _rerenderRoadmap();
    } catch (_) {
      reflexState.cRecording = false;
      if (typeof showToast === 'function') showToast('Không truy cập được Micro để ghi âm.', 'error');
    }
  }

  function togglePlaySlotSwapAudio() {
    if (!reflexState.cAudioUrl) return;
    if (reflexState.cPlayingSelf) {
      audioRecorderService.stopPlayback();
      reflexState.cPlayingSelf = false;
      _rerenderRoadmap();
      return;
    }
    reflexState.cPlayingSelf = true;
    _rerenderRoadmap();
    audioRecorderService.playUrl(reflexState.cAudioUrl, () => {
      reflexState.cPlayingSelf = false;
      _rerenderRoadmap();
    });
  }

  function _renderStepCHtml(card) {
    const targets = _getCardSlotTargets(card);
    const items = targets.items;
    const slotIdx = Math.min(reflexState.cSlotIdx, Math.max(0, items.length - 1));
    reflexState.cSlotIdx = slotIdx;
    const totalMs = reflexState.cIntervalSec * 1000;
    const remMs = Math.max(0, totalMs - reflexState.cElapsedMs);
    const pct = Math.max(0, Math.min(100, (remMs / totalMs) * 100));

    const sentenceHtml = targets.mode === 'slots'
      ? _renderHighlightedSlotSentenceHtml(card.chunkEn, items[slotIdx])
      : _renderHighlightedKeywordSlotHtml(card.chunkEn, items, slotIdx);

    return `
      <div class="srs-fc-card reflex-card reflex-mode-c">
        <div class="reflex-back-top">
          <span class="reflex-mode-badge">${ICONS.repeat(13)} BƯỚC C · THAY BIẾN SỐ (${targets.mode === 'slots' ? 'SLOT SWAP' : 'BIẾN THỂ TỪ KHÓA'})</span>
          <div class="slotswap-speed-group">
            <span class="tts-rate-lbl">Nhịp:</span>
            ${[3, 4, 5].map((sec) => `
              <button type="button" class="tts-rate-btn ${reflexState.cIntervalSec === sec ? 'active' : ''}" onclick="setSlotSwapInterval(${sec})">${sec}s</button>
            `).join('')}
          </div>
        </div>

        <div class="reflex-situation-vi" style="margin-bottom:10px;">${_esc(card.situationVi)}</div>

        <div class="slotswap-sentence">${sentenceHtml}</div>

        ${targets.mode === 'keywords' ? `
          <div class="rm-slot-hint">Tự đổi cụm tô cam đang chọn bằng thiết bị, mã lỗi hoặc thông số thực tế tại xưởng của bạn rồi nói trọn câu.</div>
        ` : ''}

        <div class="slotswap-pair-pills">
          ${items.map((item, i) => {
            const label = targets.mode === 'slots'
              ? Object.entries(item).map(([k, v]) => `${k}: ${v}`).join(' · ')
              : item.key;
            return `<button type="button" class="slotswap-pair-pill ${i === slotIdx ? 'active' : ''}" onclick="selectSlotSwapPair(${i})">${i + 1}. ${_esc(label)}</button>`;
          }).join('')}
        </div>

        <div class="reflex-countdown-wrap">
          <div class="reflex-countdown-head">
            <span id="slotswap-timer-text" class="reflex-timer-text">
              ${reflexState.cRunning
                ? (reflexState.cPaused ? `Đang tạm dừng ở mục ${slotIdx + 1}/${items.length}` : `Biến thể ${slotIdx + 1}/${items.length} · Chuyển sau ${(remMs / 1000).toFixed(1)}s`)
                : `Biến thể ${slotIdx + 1}/${items.length} · Nhịp ${reflexState.cIntervalSec}s`}
            </span>
          </div>
          <div class="reflex-countdown-bar">
            <div id="slotswap-timer-fill" class="reflex-countdown-fill" style="width:${pct.toFixed(1)}%;"></div>
          </div>
        </div>

        <div class="slotswap-controls">
          ${!reflexState.cRunning ? `
            <button type="button" class="btn btn-indigo reflex-play-main" onclick="startSlotSwapAutoRun(false)">${ICONS.play(14)} Bắt đầu chạy tự động</button>
            <button type="button" class="btn" onclick="startSlotSwapAutoRun(true)">${ICONS.mic(14)} Chạy tự động + Ghi âm</button>
          ` : `
            <button type="button" class="btn btn-indigo reflex-play-main" onclick="togglePauseSlotSwapRun()">${reflexState.cPaused ? `${ICONS.play(14)} Tiếp tục` : `${ICONS.pause(14)} Tạm dừng`} <kbd>Space</kbd></button>
            <button type="button" class="btn" onclick="_finishSlotSwapRun()">${ICONS.stop(14)} Dừng lượt chạy</button>
          `}
          <button type="button" class="btn" onclick="speakCurrentSlotSwapSentence()">${ICONS.volume(15)} Nghe câu này <kbd>R</kbd></button>
          <button type="button" class="btn ${reflexState.cRecording ? 'reflex-rec-active' : ''}" onclick="toggleSlotSwapRecording()">
            ${reflexState.cRecording ? `${ICONS.stop(14)} Dừng micro` : `${ICONS.mic(14)} Micro`}
          </button>
          ${reflexState.cAudioUrl ? `
            <button type="button" class="btn btn-indigo" onclick="togglePlaySlotSwapAudio()">
              ${reflexState.cPlayingSelf ? `${ICONS.stop(14)} Dừng nghe lại` : `${ICONS.volume(15)} Nghe lại`}
            </button>` : ''}
        </div>

        ${card.visualCue ? `
          <div class="reflex-visual-cue-box">
            <div class="reflex-box-lbl">MỤC TIÊU PHẢN XẠ</div>
            <div>${_esc(card.visualCue)}</div>
          </div>` : ''}
        ${card.phoneticAlert ? `
          <div class="reflex-phonetic-box">
            <b>Lưu ý phát âm:</b> ${_esc(card.phoneticAlert)}
          </div>` : ''}

        ${_renderThreeGradeButtonsHtml(card, false)}
      </div>`;
  }

  // -------------------------------------------------------------------------
  // End-of-Step & Session Rendering
  // -------------------------------------------------------------------------
  function _renderStepCompletionHtml(step, dayTitle, totalCards) {
    const weakCnt = (state.enRoadmap.weakCardIds || []).length;
    const coach = getRoadmapCoachStatus();
    const curDayKey = state.enRoadmap.sessionScope === 'day' ? state.enRoadmap.sessionDayKey : '';
    const curDayObj = curDayKey ? coach.days.find((d) => d.dayKey === curDayKey) : null;
    const nextUrgentDay = coach.dueDays.find((d) => d.dayKey !== curDayKey) || coach.dueDays[0] || null;

    let title = '';
    let desc = '';
    let primaryBtn = '';
    let extraActionBtn = '';

    if (step === 'Q') {
      if (curDayObj && curDayObj.clearedToday) {
        title = `🎉 Đã xử gọn "${dayTitle}"! (Hôm nay: ${coach.clearedCountToday}/1 Ngày)`;
        desc = nextUrgentDay
          ? `Tuyệt vời! Bạn đã dứt điểm xong "${dayTitle}" và đạt mục tiêu kỷ luật hôm nay. Muốn thừa thắng xông lên cứu tiếp "${nextUrgentDay.dayKey}" (${nextUrgentDay.due} câu) luôn không?`
          : `Xuất sắc! "${dayTitle}" đã xanh sạch và bạn đã hoàn thành mục tiêu kỷ luật hôm nay.`;
      } else if (curDayObj && curDayObj.due === 0 && curDayObj.fresh > 0) {
        title = `Đã trả sạch ${totalCards} câu đến hạn của "${dayTitle}"!`;
        desc = `"${dayTitle}" vẫn còn ${curDayObj.fresh} câu mới chưa mở học. Học nốt ${curDayObj.fresh} câu mới để đóng dấu Xử gọn trọn vẹn Ngày này nhé!`;
        extraActionBtn = `<button type="button" class="btn btn-indigo reflex-big-btn" onclick="startRoadmapNewCardsDay('${_esc(curDayObj.dayKey)}')">${ICONS.play(15)} Học nốt ${curDayObj.fresh} câu mới của "${_esc(curDayObj.dayKey)}"</button>`;
      } else {
        title = `Hoàn thành vòng Ôn nhanh "${dayTitle}" (${totalCards} lượt)`;
        desc = ` Mục tiêu hôm nay: ${coach.clearedCountToday}/1 Ngày đã xử gọn.`;
      }

      if (extraActionBtn) {
        primaryBtn = extraActionBtn;
      } else if (nextUrgentDay) {
        primaryBtn = `<button type="button" class="btn btn-indigo reflex-big-btn" onclick="startRoadmapQuickDayDue('${_esc(nextUrgentDay.dayKey)}')">${ICONS.bolt(15)} Xử tiếp "${_esc(nextUrgentDay.dayKey)}" (${nextUrgentDay.due} câu ~${nextUrgentDay.estQuickMin}p)</button>`;
      } else {
        primaryBtn = `<button type="button" class="btn btn-indigo reflex-big-btn" onclick="backToRoadmapDashboard()">${ICONS.check(15)} Quay lại Bảng Ngày</button>`;
      }
    } else if (step === 'A') {
      title = `Hoàn thành Bước A · Nghe phản xạ (${totalCards}/${totalCards})`;
      desc = 'Bạn đã bật nghĩa nhanh toàn bộ câu trong phiên. Chuyển ngay sang Bước B để tự bật tiếng Anh trước áp lực 3 giây.';
      primaryBtn = `<button type="button" class="btn btn-indigo reflex-big-btn" onclick="setRoadmapSessionStep('B')">Tiếp tục Bước B: Nói phản xạ ${ICONS.arrowRight(15)}</button>`;
    } else if (step === 'B') {
      title = `Hoàn thành Bước B · Nói phản xạ (${totalCards}/${totalCards})`;
      desc = 'Tiếp tục sang Bước C để thay biến số linh kiện/thông số vào khung câu cho phản xạ linh hoạt.';
      primaryBtn = `<button type="button" class="btn btn-indigo reflex-big-btn" onclick="setRoadmapSessionStep('C')">Tiếp tục Bước C: Thay biến số ${ICONS.arrowRight(15)}</button>`;
    } else {
      title = `🎉 Đã hoàn thành trọn 3 bước "${dayTitle}"! (Hôm nay: ${coach.clearedCountToday}/1 Ngày)`;
      desc = `Bạn đã đi trọn 3 bước Nghe (A) -> Nói (B) -> Thay biến số (C) cho ${totalCards} câu.`;
      primaryBtn = nextUrgentDay
        ? `<button type="button" class="btn btn-indigo reflex-big-btn" onclick="startRoadmapQuickDayDue('${_esc(nextUrgentDay.dayKey)}')">${ICONS.bolt(15)} Xử tiếp "${_esc(nextUrgentDay.dayKey)}" (${nextUrgentDay.due} câu)</button>`
        : `<button type="button" class="btn btn-indigo reflex-big-btn" onclick="backToRoadmapDashboard()">${ICONS.check(15)} Quay lại Danh sách Ngày</button>`;
    }
    return `
      <div class="srs-fc-card rm-complete-box">
        <div class="rm-complete-icon">${ICONS.check(26)}</div>
        <h3 class="rm-complete-title">${_esc(title)}</h3>
        <p class="rm-complete-desc">${_esc(desc)}</p>
        <div class="rm-complete-actions">
          ${primaryBtn}
          <button type="button" class="btn" onclick="restartRoadmapStep('${step}')">${ICONS.refresh(14)} Luyện lại ${step === 'Q' ? 'vòng Ôn nhanh' : `Bước ${step}`}</button>
          ${(step === 'C' || step === 'Q') && weakCnt > 0 ? `<button type="button" class="btn" onclick="startWeakCardsReview()">${ICONS.repeat(14)} Ôn kỹ lại ${weakCnt} câu còn ngập ngừng</button>` : ''}
          <button type="button" class="btn" onclick="backToRoadmapDashboard()">${ICONS.arrowLeft(14)} Về Bảng Ngày</button>
        </div>
      </div>`;
  }

  function _renderSessionViewHtml() {
    const rm = state.enRoadmap;
    const deck = _getRoadmapSessionDeck();
    const scopeTag = rm.sessionScope === 'day'
      ? (rm.sessionScopeMode === 'day_due' ? 'Chỉ câu đến hạn' : (rm.sessionScopeMode === 'day_new' ? 'Câu mới chưa học' : 'Trọn bộ Ngày'))
      : 'Gộp nhiều Ngày';
    const dayTitle = rm.sessionScope === 'due' ? (rm.sessionDayKey || 'Ôn bài cũ đến hạn') : (rm.sessionDayKey || 'Lộ trình Ngày');
    if (!deck.length) {
      return `
        <div class="rm-empty-box">
          <div class="rm-empty-title">Không có câu nào trong phiên học "${_esc(dayTitle)}"</div>
          <button type="button" class="btn btn-indigo" onclick="backToRoadmapDashboard()">${ICONS.arrowLeft(14)} Quay lại Danh sách Ngày</button>
        </div>`;
    }

    const idx = Math.min(rm.cardIdx || 0, deck.length - 1);
    rm.cardIdx = idx;
    const card = deck[idx];
    const step = ['Q', 'A', 'B', 'C'].includes(rm.sessionStep) ? rm.sessionStep : 'A';
    const pct = Math.round(((idx + 1) * 100) / deck.length);
    const info = global.ttsService ? global.ttsService.getVoiceInfo() : { shortCode: 'en-IN', name: 'en-IN', isIndian: true };
    const rate = global.ttsService ? global.ttsService.getRate() : 1.0;

    const topBarHtml = `
      <div class="rm-session-top">
        <div class="rm-session-left">
          <button type="button" class="btn btn-sm" onclick="backToRoadmapDashboard()">${ICONS.arrowLeft(14)} Bảng Ngày</button>
          <span class="rm-session-ctx">
            <b>${_esc(dayTitle)}</b>
            <span class="rm-scope-pill">${_esc(scopeTag)}</span>
            <span class="rm-ctx-sep">·</span>
            <span class="mono">Thẻ ${String(idx + 1).padStart(2, '0')} / ${String(deck.length).padStart(2, '0')}</span>
          </span>
        </div>
        <div class="rm-session-right">
          <span class="tts-voice-badge ${info.isIndian ? 'is-indian' : ''}" data-tts-voice-badge title="${_esc(info.name)}">${_esc(info.shortCode)}</span>
          <div class="tts-rate-group" role="group" aria-label="Tốc độ đọc TTS">
            ${[0.95, 1.0, 1.15].map((r) => `
              <button type="button" class="tts-rate-btn ${Math.abs(rate - r) < 0.01 ? 'active' : ''}" onclick="setReflexTtsRate(${r})">${r.toFixed(r === 1 ? 1 : 2)}x</button>
            `).join('')}
          </div>
          <div class="rm-card-nav-btns">
            <button type="button" class="btn btn-sm" onclick="moveRoadmapCard(-1)" title="Thẻ trước (←)">${ICONS.arrowLeft(13)}</button>
            <button type="button" class="btn btn-sm" onclick="moveRoadmapCard(1)" title="Thẻ sau (→)">${ICONS.arrowRight(13)}</button>
          </div>
        </div>
      </div>
      <div class="rm-session-progress"><i style="width:${pct}%"></i></div>`;

    const stepTabsHtml = `
      <div class="rm-step-tabs has-4-tabs" role="tablist" aria-label="Chế độ ôn nhanh &amp; 3 bước phản xạ">
        <button type="button" class="rm-step-tab is-quick-tab ${step === 'Q' ? 'active' : ''}" onclick="setRoadmapSessionStep('Q')">
          ${ICONS.bolt(14)}<span>⚡ Ôn nhanh 1 vòng (~2p)</span>
        </button>
        <button type="button" class="rm-step-tab ${step === 'A' ? 'active' : ''}" onclick="setRoadmapSessionStep('A')">
          ${ICONS.headphones(14)}<span>A. Nghe (2s)</span>
        </button>
        <button type="button" class="rm-step-tab ${step === 'B' ? 'active' : ''}" onclick="setRoadmapSessionStep('B')">
          ${ICONS.mic(14)}<span>B. Nói (3s)</span>
        </button>
        <button type="button" class="rm-step-tab ${step === 'C' ? 'active' : ''}" onclick="setRoadmapSessionStep('C')">
          ${ICONS.repeat(14)}<span>C. Thay biến số</span>
        </button>
      </div>`;

    let cardBody = '';
    if (rm.stepDone) {
      cardBody = _renderStepCompletionHtml(step, dayTitle, deck.length);
    } else if (step === 'Q') {
      cardBody = _renderStepQHtml(card);
    } else if (step === 'A') {
      cardBody = _renderStepAHtml(card);
    } else if (step === 'B') {
      cardBody = _renderStepBHtml(card);
    } else {
      cardBody = _renderStepCHtml(card);
    }

    return `<div class="rm-session-wrap">${topBarHtml}${stepTabsHtml}${cardBody}</div>`;
  }

  // -------------------------------------------------------------------------
  // Sub-Views: Day Dashboard & Day Sentence List
  // -------------------------------------------------------------------------
  function _renderDayListHtml() {
    const dayKey = state.enRoadmap.listDayKey || '';
    const days = getRoadmapDaysSummary();
    const dayObj = days.find((d) => d.dayKey === dayKey);
    if (!dayObj) {
      state.enRoadmap.view = 'dashboard';
      return _renderDashboardHtml();
    }
    return `
      <div class="rm-daylist-wrap">
        <div class="rm-daylist-head">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm" onclick="backToRoadmapDashboard()">${ICONS.arrowLeft(14)} Danh sách Ngày</button>
            <h2 class="rm-daylist-title">${_esc(dayObj.dayKey)}</h2>
            <span class="badge mono">${dayObj.total} câu</span>
            <span class="badge">Đã học ${dayObj.studied}/${dayObj.total}</span>
            <span class="badge">Thuộc chắc ${dayObj.mastered}/${dayObj.total}</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${dayObj.due > 0 ? `<button type="button" class="btn rm-btn-urgent" onclick="startRoadmapQuickDayDue('${_esc(dayObj.dayKey)}')">${ICONS.bolt(14)} Ôn nhanh ${dayObj.due} câu đến hạn (~${dayObj.estQuickMin}p)</button>` : ''}
            <button type="button" class="btn ${dayObj.due > 0 ? '' : 'btn-indigo'}" onclick="startRoadmapQuickDayAll('${_esc(dayObj.dayKey)}')">${ICONS.bolt(14)} Ôn nhanh cả Ngày (~2p)</button>
            <button type="button" class="btn ${dayObj.fresh > 0 && dayObj.due === 0 ? 'btn-indigo' : ''}" onclick="startRoadmapDaySession('${_esc(dayObj.dayKey)}', 'A', 0, '${dayObj.fresh > 0 && dayObj.studied > 0 ? 'day_new' : 'day_all'}')">${ICONS.play(14)} ${dayObj.fresh > 0 && dayObj.studied > 0 ? `Học tiếp ${dayObj.fresh} câu mới (A-B-C)` : 'Luyện đủ 3 bước A-B-C'}</button>
          </div>
        </div>
        <div class="rm-card-list">
          ${dayObj.cards.map((c, idx) => {
            const mastered = typeof isRoadmapCardMastered === 'function' ? isRoadmapCardMastered(c) : false;
            const studied = typeof isRoadmapCardStudied === 'function' ? isRoadmapCardStudied(c) : false;
            const dueNow = typeof isRoadmapCardDue === 'function' ? isRoadmapCardDue(c) : false;
            const ivlDays = Math.max(1, Math.round(Number(c.interval_days || 1)));
            const stLabel = mastered
              ? (dueNow ? `Thuộc (${ivlDays}d · Đến hạn)` : `Thuộc chắc (${ivlDays}d)`)
              : (dueNow ? 'Cần ôn ngay' : (studied ? `Chờ ôn (${ivlDays}d)` : 'Mới'));
            const stCls = mastered ? 'is-mastered' : (dueNow ? 'is-due' : (studied ? 'is-learning' : 'is-new'));
            const showSubTag = c.tag && c.tag !== dayObj.dayKey;
            const stepsDone = Array.isArray(c.stepsDone) ? c.stepsDone : [];
            return `
              <div class="rm-card-row">
                <div class="rm-row-idx">
                  <span class="rm-row-num">${String(idx + 1).padStart(2, '0')}</span>
                  <span class="rm-row-id">${_esc(c.id)}</span>
                </div>
                <div class="rm-row-main">
                  <div class="rm-row-en">${_esc(c.chunkEn)}</div>
                  <div class="rm-row-vi">${_esc(c.situationVi)}</div>
                  <div class="rm-row-meta">
                    <span class="rm-st-pill ${stCls}">${stLabel}</span>
                    ${stepsDone.map((stCode) => `<span class="rm-row-step-tag">Bước ${stCode}</span>`).join('')}
                    ${c.cardType === 'slot_swap' ? `<span class="rm-type-pill">Slot Swap (${c.slots.length})</span>` : ''}
                    ${showSubTag ? `<span class="rm-type-pill">${_esc(c.tag)}</span>` : ''}
                  </div>
                </div>
                <div class="rm-row-actions">
                  <button type="button" class="btn btn-sm rm-icon-btn" title="Nghe phát âm" data-speak="${_esc(_resolveSpeakableText(c))}">${ICONS.volume(14)}</button>
                  <button type="button" class="btn btn-sm rm-icon-btn" title="Sửa câu" onclick="openEnVocabEditorModal('${_esc(c.id)}')">${ICONS.edit(14)}</button>
                  <button type="button" class="btn btn-sm btn-danger rm-icon-btn" title="Xóa câu" onclick="deleteRoadmapSingleCard('${_esc(c.id)}')">${ICONS.trash(14)}</button>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>`;
  }

  function _renderDashboardHtml() {
    const st = state.englishStreak || { current_streak: 0, daily_goal: 15, today_done: 0 };
    const coach = getRoadmapCoachStatus();
    const days = coach.days;
    const totalCards = days.reduce((acc, d) => acc + d.total, 0);
    const totalMastered = days.reduce((acc, d) => acc + d.mastered, 0);
    const totalStudied = days.reduce((acc, d) => acc + d.studied, 0);
    const dueDays = coach.dueDays;
    const dueCount = coach.totalDueCards;
    const reminderPrefs = _loadStrictCoachPrefs();
    const reminderBtnLabel = reminderPrefs.reminderEnabled
      ? `Nhắc ${reminderPrefs.reminderTime || '20:30'}`
      : 'Nhắc tối: Tắt';

    const topBar = `
      <div class="rm-goal-hero ${coach.dayGoalReached ? 'is-goal-ok' : ''}">
        <div class="rm-goal-hero-left">
          <div class="rm-goal-badge ${coach.dayGoalReached ? 'ok' : 'pending'}">
            ${coach.dayGoalReached ? ICONS.check(15) : ICONS.target(15)}
            <span>Mục tiêu hôm nay: <b>${coach.clearedCountToday} / ${coach.dailyDayGoal} Ngày</b></span>
          </div>
          <div class="rm-goal-sub">
            ${coach.dayGoalReached
              ? `Đã hoàn thành (${coach.clearedDaysToday.map((d) => d.dayKey).join(', ')}) · Chuỗi <b>${Number(st.current_streak || 0)} ngày</b> · Đã học <b>${totalStudied}/${totalCards}</b> câu (Thuộc <b>${totalMastered}</b>)`
              : `Ôn gọn <b>ít nhất 1 Ngày (~2 phút)</b> mỗi tối để duy trì phản xạ · Chuỗi <b>${Number(st.current_streak || 0)} ngày</b> · Đã học <b>${totalStudied}/${totalCards}</b> câu (Thuộc <b>${totalMastered}</b>)`}
          </div>
        </div>
        <div class="rm-goal-hero-acts">
          <button type="button" class="btn rm-coach-cfg-btn" onclick="openStrictCoachModal(false)" title="Cài đặt giờ nhắc học buổi tối">
            ${ICONS.bell(14)}<span>${_esc(reminderBtnLabel)}</span>
          </button>
          <button type="button" class="btn btn-indigo rm-import-btn" onclick="openRoadmapImportModal()">
            ${ICONS.plus(15)}<span>Nạp Ngày mới (JSON)</span>
          </button>
        </div>
      </div>`;

    const dueStrip = dueDays.length > 0 ? `
      <div class="rm-due-board">
        <div class="rm-due-board-head">
          <div class="rm-due-left">
            <span class="rm-due-ico is-urgent">${ICONS.alert(16)}</span>
            <div>
              <div class="rm-due-title">BÀI CẦN ÔN THEO RIÊNG TỪNG NGÀY (${dueDays.length} Ngày · ${dueCount} câu)</div>
              <div class="rm-due-sub">Bấm Ngày nào là chỉ ôn gọn đúng Ngày đó (~2 phút/Ngày) — ưu tiên cứu Ngày trễ lâu nhất trước!</div>
            </div>
          </div>
          <button type="button" class="btn btn-sm" onclick="startRoadmapDueSession('Q')" title="Gộp toàn bộ ${dueCount} câu của ${dueDays.length} Ngày vào chung 1 phiên">
            Ôn gộp cả ${dueCount} câu
          </button>
        </div>
        <div class="rm-due-day-pills">
          ${dueDays.map((d) => {
            const isCrit = d.maxOverdueDays >= 3;
            const overdueTxt = d.maxOverdueDays > 0 ? `Trễ ${d.maxOverdueDays} ngày` : 'Đến hạn hôm nay';
            return `
              <div class="rm-due-day-item ${isCrit ? 'is-critical' : 'is-overdue'}">
                <div class="rm-due-day-info">
                  <div class="rm-due-day-name">
                    <span class="rm-due-dot"></span>
                    <b>${_esc(d.dayKey)}</b>
                    <span class="rm-overdue-tag ${isCrit ? 'crit' : ''}">${_esc(overdueTxt)}</span>
                  </div>
                  <div class="rm-due-day-meta">${d.due} câu cần ôn · Chỉ mất ~${d.estQuickMin} phút</div>
                </div>
                <button type="button" class="btn btn-sm rm-btn-urgent" onclick="startRoadmapQuickDayDue('${_esc(d.dayKey)}')">
                  ${ICONS.bolt(13)}<span>Xử gọn Ngày này</span>
                </button>
              </div>`;
          }).join('')}
        </div>
      </div>` : `
      <div class="rm-due-strip is-all-clear">
        <div class="rm-due-left">
          <span class="rm-due-ico">${ICONS.check(16)}</span>
          <div>
            <div class="rm-due-title">Sạch nợ bài cũ! Không có Ngày nào quá hạn hôm nay</div>
            <div class="rm-due-sub">Bạn có thể mở học Ngày mới hoặc bấm "Ôn nhanh riêng Ngày này" ở bất kỳ thẻ Ngày nào bên dưới.</div>
          </div>
        </div>
      </div>`;

    const renderStepChip = (dayKey, stepCode, shortLabel, doneCnt, totalCnt) => {
      const allDone = totalCnt > 0 && doneCnt >= totalCnt;
      const partial = !allDone && doneCnt > 0;
      const cls = allDone ? 'is-done' : (partial ? 'is-partial' : '');
      const stateTxt = allDone ? ICONS.check(11) : (partial ? `<span class="rm-step-frac">${doneCnt}/${totalCnt}</span>` : '');
      return `<button type="button" class="rm-step-chip ${cls}" onclick="startRoadmapDaySession('${_esc(dayKey)}', '${stepCode}', 0, 'day_all')" title="Luyện bước ${stepCode} cho riêng ${ _esc(dayKey) } (${doneCnt}/${totalCnt} câu)"><b>${stepCode}</b><span>${shortLabel}</span>${stateTxt}</button>`;
    };

    const gridHtml = days.length ? `
      <div class="rm-day-grid">
        ${days.map((d) => {
          const breakdown = [];
          if (d.mastered > 0) breakdown.push(`<span class="rm-bd-pill is-mastered">Thuộc ${d.mastered}</span>`);
          if (d.waiting > 0) breakdown.push(`<span class="rm-bd-pill is-waiting">Chờ ôn ${d.waiting}</span>`);
          if (d.due > 0) breakdown.push(`<span class="rm-bd-pill is-due">Cần ôn ${d.due}</span>`);
          if (d.fresh > 0) breakdown.push(`<span class="rm-bd-pill is-fresh">Mới ${d.fresh}</span>`);

          let actionBtnsHtml = '';
          if (d.due > 0 && d.fresh > 0) {
            actionBtnsHtml = `
              <div class="rm-day-dual-btns">
                <button type="button" class="btn rm-btn-urgent rm-day-start-btn" onclick="startRoadmapQuickDayDue('${_esc(d.dayKey)}')">
                  ${ICONS.bolt(14)}<span>Ôn ${d.due} câu đến hạn (~${d.estQuickMin}p)</span>
                </button>
                <button type="button" class="btn btn-indigo rm-day-sec-btn" onclick="startRoadmapNewCardsDay('${_esc(d.dayKey)}')">
                  ${ICONS.play(13)}<span>Học tiếp ${d.fresh} câu mới</span>
                </button>
              </div>`;
          } else if (d.due > 0) {
            actionBtnsHtml = `
              <div class="rm-day-dual-btns">
                <button type="button" class="btn rm-btn-urgent rm-day-start-btn" onclick="startRoadmapQuickDayDue('${_esc(d.dayKey)}')">
                  ${ICONS.bolt(14)}<span>Xử gọn ${d.due} câu đến hạn (~${d.estQuickMin}p)</span>
                </button>
                <button type="button" class="btn rm-day-sec-btn" onclick="startRoadmapDaySession('${_esc(d.dayKey)}', 'A', 0, 'day_all')">
                  ${ICONS.headphones(13)}<span>Ôn kỹ 3 bước A-B-C</span>
                </button>
              </div>`;
          } else if (d.fresh > 0) {
            actionBtnsHtml = `
              <div class="rm-day-dual-btns">
                <button type="button" class="btn btn-indigo rm-day-start-btn" onclick="startRoadmapNewCardsDay('${_esc(d.dayKey)}')">
                  ${ICONS.play(14)}<span>${d.studied > 0 ? `Học tiếp ${d.fresh} câu mới` : `Học Ngày mới (${d.total} câu)`}</span>
                </button>
                <button type="button" class="btn rm-day-sec-btn" onclick="startRoadmapQuickDayAll('${_esc(d.dayKey)}')">
                  ${ICONS.bolt(13)}<span>Ôn nhanh cả Ngày (~2p)</span>
                </button>
              </div>`;
          } else {
            actionBtnsHtml = `
              <div class="rm-day-dual-btns">
                <button type="button" class="btn btn-indigo rm-day-start-btn" onclick="startRoadmapQuickDayAll('${_esc(d.dayKey)}')">
                  ${ICONS.bolt(14)}<span>Ôn nhanh riêng Ngày này (~2p)</span>
                </button>
                <button type="button" class="btn rm-day-sec-btn" onclick="startRoadmapDaySession('${_esc(d.dayKey)}', 'A', 0, 'day_all')">
                  ${ICONS.headphones(13)}<span>Luyện kỹ A-B-C</span>
                </button>
              </div>`;
          }

          return `
          <article class="rm-day-card decay-${d.decayLevel} ${d.completed ? 'is-completed' : (d.studied > 0 ? 'is-started' : '')}">
            <div class="rm-day-head">
              <h3 class="rm-day-title">${_esc(d.dayKey)}</h3>
              <span class="rm-day-count ${d.clearedToday || d.completed ? 'done' : ''}">
                ${d.clearedToday || d.completed ? ICONS.check(12) : ''} ${d.total} câu
              </span>
            </div>
            <div class="rm-decay-strip is-${d.decayLevel}">
              <span class="rm-decay-lbl">${_esc(d.decayLabel)}</span>
              ${d.studied > 0 ? `<span class="rm-decay-pct mono">${d.retentionPct}% nhớ</span>` : ''}
            </div>
            <div class="rm-day-prog-wrap">
              <div class="rm-day-prog-meta">
                <span>Đã học <b>${d.studied}</b> / ${d.total}</span>
                <span>Thuộc <b>${d.mastered}</b> / ${d.total}</span>
              </div>
              <div class="rm-day-prog-bar" aria-label="Đã học ${d.studied}/${d.total}, thuộc chắc ${d.mastered}/${d.total}">
                <span class="rm-prog-mastered" style="width:${d.masteredPct}%"></span>
                <span class="rm-prog-learning" style="width:${d.learningPct}%"></span>
              </div>
              <div class="rm-day-breakdown">${breakdown.join('')}</div>
            </div>
            <div class="rm-day-steps">
              ${renderStepChip(d.dayKey, 'A', 'Nghe', d.stepCounts.A, d.total)}
              ${renderStepChip(d.dayKey, 'B', 'Nói', d.stepCounts.B, d.total)}
              ${renderStepChip(d.dayKey, 'C', 'Biến số', d.stepCounts.C, d.total)}
            </div>
            ${actionBtnsHtml}
            <div class="rm-day-sub-actions">
              <button type="button" class="btn btn-sm rm-day-list-btn" onclick="openRoadmapDayList('${_esc(d.dayKey)}')">
                ${ICONS.list(14)}<span>Xem danh sách câu</span>
              </button>
              <button type="button" class="btn btn-sm rm-day-del-btn" title="Xóa cả ngày ${ _esc(d.dayKey) }" onclick="confirmDeleteRoadmapDay('${_esc(d.dayKey)}')">
                ${ICONS.trash(14)}
              </button>
            </div>
          </article>`;
        }).join('')}
      </div>` : `
      <div class="rm-empty-box">
        <div class="rm-empty-title">Chưa có bài học nào trong Lộ trình theo Ngày</div>
        <p style="font-size:13px;color:var(--muted);margin:6px 0 14px;">Bấm <b>Nạp Ngày mới (JSON)</b> để dán dữ liệu ngày học hoặc nạp sẵn bộ mẫu Tuần 1 - Ngày 1 (10 câu).</p>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="btn btn-indigo" onclick="openRoadmapImportModal()">${ICONS.plus(14)} Nạp Ngày mới (JSON)</button>
          <button type="button" class="btn" onclick="importLmwWeek1Day1Pack({ switchToReflex: false })">${ICONS.upload(14)} Nạp mẫu Tuần 1 - Ngày 1</button>
        </div>
      </div>`;

    return `<div class="rm-dashboard-wrap">${topBar}${dueStrip}${gridHtml}</div>`;
  }

  function renderEnRoadmapView(container) {
    const host = container || document.getElementById('en-quiz-container');
    if (!host) return;
    const view = state.enRoadmap?.view || 'dashboard';
    if (view === 'session') host.innerHTML = _renderSessionViewHtml();
    else if (view === 'day_list') host.innerHTML = _renderDayListHtml();
    else host.innerHTML = _renderDashboardHtml();
  }

  // -------------------------------------------------------------------------
  // Modal: + Nạp Ngày mới (JSON)
  // -------------------------------------------------------------------------
  const ROADMAP_JSON_TEMPLATE = [
    {
      id: 'w1_d2_01',
      tag: 'Tuần 1 - Ngày 2',
      card_type: 'chunk',
      situation_vi: 'Mô tả quy trình kiểm tra nguội trước khi cấp nguồn biến tần',
      chunk_en: 'Before powering up the VFD, I always run a cold check on the rectifier and IGBT bridge.',
      visual_cue: 'Hình dung tay cầm đồng hồ ở thang diode đo 6 chân công suất trước khi đóng CB',
      phonetic_alert: 'rectifier /ˈrek.tɪ.faɪ.ər/ (nhấn âm 1)',
      keywords: ['powering up', 'cold check', 'rectifier', 'IGBT bridge'],
      slot_swaps: [],
    },
    {
      id: 'w1_d2_slot_01',
      tag: 'Tuần 1 - Ngày 2',
      card_type: 'slot_swap',
      situation_vi: 'Luyện thay biến số: Lỗi [A] thường do [B] gây ra',
      chunk_en: 'The [A] fault is usually caused by [B].',
      visual_cue: 'Nhìn mã lỗi trên màn hình biến tần và chỉ thẳng vào linh kiện hỏng',
      phonetic_alert: 'usually /ˈjuː.ʒu.ə.li/, caused by /kɔːzd baɪ/',
      keywords: ['fault', 'usually caused by'],
      slot_swaps: [
        { A: 'overcurrent', B: 'a shorted IGBT' },
        { A: 'undervoltage', B: 'an open pre-charge resistor' },
      ],
    },
  ];

  function openRoadmapImportModal() {
    const modal = document.getElementById('en-roadmap-import-modal');
    if (!modal) return;
    const dayInp = document.getElementById('rm-imp-day-name');
    const ta = document.getElementById('rm-imp-json');
    if (dayInp && !dayInp.value.trim()) {
      const days = getRoadmapDaysSummary();
      dayInp.value = `Tuần 1 - Ngày ${days.length + 1}`;
    }
    if (ta) ta.value = '';
    onRoadmapImportInput();
    modal.classList.remove('hidden');
    setTimeout(() => ta?.focus(), 40);
  }

  function closeRoadmapImportModal() {
    document.getElementById('en-roadmap-import-modal')?.classList.add('hidden');
  }

  async function copyRoadmapJsonTemplate() {
    const txt = JSON.stringify(ROADMAP_JSON_TEMPLATE, null, 2);
    try {
      await navigator.clipboard.writeText(txt);
      if (typeof showToast === 'function') showToast('Đã copy mẫu JSON chuẩn vào Clipboard', 'success');
    } catch (_) {
      const ta = document.getElementById('rm-imp-json');
      if (ta) {
        ta.value = txt;
        onRoadmapImportInput();
      }
      if (typeof showToast === 'function') showToast('Đã điền mẫu JSON chuẩn vào ô nhập', 'info');
    }
  }

  function _parseRoadmapImportCandidate() {
    const raw = (document.getElementById('rm-imp-json')?.value || '').trim();
    const defaultDay = (document.getElementById('rm-imp-day-name')?.value || '').trim();
    if (!raw) return { empty: true, cards: [], errors: [], duplicates: 0, dayGroups: [] };
    let parsed;
    try {
      parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) parsed = [parsed];
    } catch (e) {
      return { empty: false, syntaxError: e.message || 'JSON không hợp lệ', cards: [], duplicates: 0, dayGroups: [] };
    }
    const existingIds = new Set(_getAllCards().map((c) => String(c.id || '').trim()).filter(Boolean));
    const valid = [];
    let duplicates = 0;
    const groups = new Set();
    parsed.forEach((rawItem) => {
      if (!rawItem || typeof rawItem !== 'object') return;
      const item = { ...rawItem };
      if (!String(item.tag || '').trim() && defaultDay) item.tag = defaultDay;
      if (!String(item.lesson_day || '').trim() && defaultDay) item.lesson_day = defaultDay;
      const chunk = String(item.chunk_en || item.term || item.term_or_chunk || '').trim();
      const sit = String(item.situation_vi || item.meaning_vi || '').trim();
      if (!chunk || !sit) return;
      const cid = String(item.id || '').trim();
      if (cid && existingIds.has(cid)) duplicates += 1;
      const dk = typeof getRoadmapDayKey === 'function' ? getRoadmapDayKey({ ...item, is_roadmap: true }) : (defaultDay || 'Lộ trình mới');
      groups.add(dk);
      valid.push({ ...item, _previewDay: dk, _isDup: Boolean(cid && existingIds.has(cid)) });
    });
    return { empty: false, cards: valid, duplicates, dayGroups: Array.from(groups) };
  }

  function onRoadmapImportInput() {
    const statusEl = document.getElementById('rm-imp-status');
    const previewEl = document.getElementById('rm-imp-preview');
    const submitBtn = document.getElementById('rm-imp-submit-btn');
    if (!statusEl || !previewEl) return;

    const res = _parseRoadmapImportCandidate();
    if (res.empty) {
      statusEl.className = 'rm-imp-status';
      statusEl.textContent = 'Dán mảng JSON các câu học theo ngày (chunk / slot_swap) để kiểm tra tự động.';
      previewEl.innerHTML = '';
      if (submitBtn) submitBtn.disabled = true;
      return;
    }
    if (res.syntaxError) {
      statusEl.className = 'rm-imp-status is-err';
      statusEl.textContent = `Lỗi cú pháp JSON: ${res.syntaxError}`;
      previewEl.innerHTML = '';
      if (submitBtn) submitBtn.disabled = true;
      return;
    }
    if (!res.cards.length) {
      statusEl.className = 'rm-imp-status is-err';
      statusEl.textContent = 'Không tìm thấy câu hợp lệ (mỗi câu cần có chunk_en/term và situation_vi/meaning_vi).';
      previewEl.innerHTML = '';
      if (submitBtn) submitBtn.disabled = true;
      return;
    }

    const newCount = res.cards.length - res.duplicates;
    statusEl.className = 'rm-imp-status is-ok';
    statusEl.textContent = `Hợp lệ: ${res.cards.length} câu · Nhóm: ${res.dayGroups.join(', ')} (${res.duplicates} câu trùng ID sẽ tự bỏ qua)`;
    if (submitBtn) submitBtn.disabled = newCount <= 0;

    previewEl.innerHTML = res.cards.slice(0, 12).map((c, idx) => `
      <div class="rm-card-row">
        <div class="rm-row-idx">
          <span class="rm-row-num">${String(idx + 1).padStart(2, '0')}</span>
          <span class="rm-row-id">${_esc(c.id || `NEW-${idx + 1}`)}</span>
        </div>
        <div class="rm-row-main">
          <div class="rm-row-en">${_esc(c.chunk_en || c.term || '')}</div>
          <div class="rm-row-vi">${_esc(c.situation_vi || c.meaning_vi || '')}</div>
        </div>
        <div class="rm-row-actions">
          <span class="rm-st-pill ${c._isDup ? 'is-learning' : 'is-mastered'}">${c._isDup ? 'Trùng ID' : _esc(c._previewDay)}</span>
        </div>
      </div>`).join('');
  }

  async function submitRoadmapImportJson() {
    const res = _parseRoadmapImportCandidate();
    if (res.syntaxError || !res.cards.length) {
      if (typeof showToast === 'function') showToast('Dữ liệu JSON chưa hợp lệ để nạp', 'error');
      return;
    }
    const defaultDay = (document.getElementById('rm-imp-day-name')?.value || '').trim();
    const toSend = res.cards.filter((c) => !c._isDup).map(({ _previewDay, _isDup, ...clean }) => clean);
    if (!toSend.length) {
      if (typeof showToast === 'function') showToast('Toàn bộ câu trong JSON đã tồn tại (trùng ID)', 'info');
      return;
    }
    try {
      const resp = await fetch('/api/english/bulk-ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cards: toSend,
          drills: [],
          default_day: defaultDay,
          force_roadmap: true,
        }),
      });
      if (!resp.ok) throw new Error('Không thể lưu dữ liệu Ngày mới');
      const data = await resp.json();
      if (typeof _applyEnglishCardsResponse === 'function') _applyEnglishCardsResponse(data);
      closeRoadmapImportModal();
      state.enRoadmap.view = 'dashboard';
      _rerenderRoadmap();
      const targetDay = res.dayGroups[0] || defaultDay || 'Ngày mới';
      if (typeof showToast === 'function') {
        showToast(`Đã nạp ${data.inserted_cards || toSend.length} câu vào "${targetDay}"!`, 'success');
      }
    } catch (err) {
      if (typeof showToast === 'function') showToast(err.message, 'error');
    }
  }

  // Backward-compatible LMW importer helper (used only when empty state or called directly)
  async function importLmwWeek1Day1Pack(opts = {}) {
    const modeToStep = { audio_reflex: 'A', combat_reflex: 'B', slot_swap: 'C', quick: 'Q' };
    const targetStep = modeToStep[String(opts.mode || '').toLowerCase()] || 'A';
    const existingIds = new Set(_getAllCards().map((c) => String(c.id || '').trim()));
    const toInsert = LMW_WEEK1_DAY1_CARDS.filter((c) => !existingIds.has(c.id));
    if (!toInsert.length) {
      if (opts.switchToReflex) {
        startRoadmapDaySession('Tuần 1 - Ngày 1', targetStep, 0);
      } else if (typeof showToast === 'function') {
        showToast('Gói Tuần 1 - Ngày 1 (10 câu) đã có sẵn.', 'info');
      }
      return { inserted_cards: 0, skipped_cards: LMW_WEEK1_DAY1_CARDS.length };
    }
    try {
      const res = await fetch('/api/english/bulk-ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cards: toInsert, drills: [], default_day: 'Tuần 1 - Ngày 1', force_roadmap: true }),
      });
      if (!res.ok) throw new Error('Không thể nạp gói Tuần 1 - Ngày 1');
      const data = await res.json();
      if (typeof _applyEnglishCardsResponse === 'function') _applyEnglishCardsResponse(data);
      _rerenderRoadmap();
      if (opts.switchToReflex) startRoadmapDaySession('Tuần 1 - Ngày 1', targetStep, 0);
      if (typeof showToast === 'function') showToast(`Đã nạp ${data.inserted_cards || toInsert.length} câu Tuần 1 - Ngày 1`, 'success');
      return data;
    } catch (err) {
      if (typeof showToast === 'function') showToast(err.message, 'error');
      return null;
    }
  }

  async function importCustomReflexJsonCards(rawText) {
    const txt = String(rawText || '').trim();
    if (!txt) {
      if (typeof showToast === 'function') showToast('Vui lòng dán mảng JSON thẻ trước khi nạp', 'info');
      return null;
    }
    let parsed;
    try {
      parsed = JSON.parse(txt);
    } catch (err) {
      if (typeof showToast === 'function') showToast(`JSON sai cú pháp: ${err.message}`, 'error');
      return null;
    }
    const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.cards) ? parsed.cards : []);
    if (!arr.length) {
      if (typeof showToast === 'function') showToast('JSON phải là mảng các câu học (ví dụ: [{...}])', 'error');
      return null;
    }
    const existingIds = new Set(_getAllCards().map((c) => String(c.id || '').trim()));
    const toSend = arr.filter((c) => c && typeof c === 'object' && (!c.id || !existingIds.has(String(c.id).trim())));
    if (!toSend.length) {
      if (typeof showToast === 'function') showToast('Toàn bộ thẻ trong JSON đã tồn tại (trùng ID)', 'info');
      return null;
    }
    try {
      const res = await fetch('/api/english/bulk-ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cards: toSend, drills: [], force_roadmap: true }),
      });
      if (!res.ok) throw new Error('Không thể nạp mảng JSON vào Kho SRS');
      const data = await res.json();
      if (typeof _applyEnglishCardsResponse === 'function') _applyEnglishCardsResponse(data);
      const ta = document.getElementById('ing-custom-reflex-json');
      if (ta) ta.value = '';
      if (typeof renderEnVocabBankView === 'function') renderEnVocabBankView();
      _rerenderRoadmap();
      if (typeof showToast === 'function') showToast(`Đã nạp ${data.inserted_cards || toSend.length} câu vào Lộ trình SRS!`, 'success');
      return data;
    } catch (err) {
      if (typeof showToast === 'function') showToast(err.message, 'error');
      return null;
    }
  }

  // -------------------------------------------------------------------------
  // Desktop Keyboard Shortcuts (Space, R, 1/2/3, Left/Right)
  // -------------------------------------------------------------------------
  function _hasOpenModalOverlay() {
    return Array.from(document.querySelectorAll('.overlay')).some((el) => !el.classList.contains('hidden'));
  }

  document.addEventListener('keydown', (e) => {
    if (typeof state === 'undefined') return;
    if (state.activeWorkspace !== 'english' || state.activeTab !== 'en-quiz') return;
    if (state.enRoadmap?.view !== 'session' || state.enRoadmap?.stepDone) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (_hasOpenModalOverlay()) return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || e.target?.isContentEditable) return;

    const deck = _getRoadmapSessionDeck();
    if (!deck.length) return;
    const card = deck[Math.min(state.enRoadmap.cardIdx || 0, deck.length - 1)];
    const step = state.enRoadmap.sessionStep || 'A';

    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      if (step === 'Q') {
        if (!reflexState.qFlipped) flipModeQCard();
        else replayModeQAudio();
      } else if (step === 'A') {
        if (!reflexState.aStarted) startModeAAudioSession();
        else if (reflexState.aPhase !== 'flipped') flipModeACard();
        else replayModeACard();
      } else if (step === 'B') {
        if (!reflexState.bFlipped) flipModeBWithoutRecording();
        else playModeBSampleAudio();
      } else if (step === 'C') {
        if (reflexState.cRunning) togglePauseSlotSwapRun();
        else startSlotSwapAutoRun(false);
      }
      return;
    }

    if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      if (step === 'Q') {
        if (!reflexState.qFlipped) previewModeQAudio();
        else replayModeQAudio();
      } else if (step === 'A') replayModeACard();
      else if (step === 'B') playModeBSampleAudio();
      else if (step === 'C') speakCurrentSlotSwapSentence();
      return;
    }

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      moveRoadmapCard(-1);
      return;
    }

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      moveRoadmapCard(1);
      return;
    }

    if (['1', '2', '3'].includes(e.key) && card) {
      const canGrade = (step === 'Q' && reflexState.qFlipped)
        || (step === 'A' && reflexState.aPhase === 'flipped')
        || (step === 'B' && reflexState.bFlipped)
        || step === 'C';
      if (canGrade) {
        e.preventDefault();
        gradeRoadmapMemory(card.id, Number(e.key));
      }
    }
  });

  // -------------------------------------------------------------------------
  // GENTLE EVENING REMINDER (20:30 DEFAULT · ISOLATED INSIDE ENG + SMALL DOT)
  // -------------------------------------------------------------------------
  const EVENING_COACH_STORAGE_KEY = 'mrl-eng-evening-reminder-v2';
  let _eveningCoachIntervalId = null;

  function _defaultStrictCoachPrefs() {
    return {
      date: _localTodayKey(),
      reminderEnabled: true,
      reminderTime: '20:30',
      firedTodayTime: '',
      soundEnabled: true,
    };
  }

  function _loadStrictCoachPrefs() {
    const today = _localTodayKey();
    const base = _defaultStrictCoachPrefs();
    try {
      const raw = localStorage.getItem(EVENING_COACH_STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw) || {};
      const sameDay = parsed.date === today;
      const rawTime = String(parsed.reminderTime || '').trim();
      return {
        date: today,
        reminderEnabled: parsed.reminderEnabled !== false,
        reminderTime: /^\d{2}:\d{2}$/.test(rawTime) ? rawTime : base.reminderTime,
        firedTodayTime: sameDay ? String(parsed.firedTodayTime || '') : '',
        soundEnabled: parsed.soundEnabled !== false,
      };
    } catch (_) {
      return base;
    }
  }

  function _saveStrictCoachPrefs(prefs) {
    try {
      localStorage.setItem(EVENING_COACH_STORAGE_KEY, JSON.stringify({ ...prefs, date: _localTodayKey() }));
    } catch (_) {}
  }

  function _playStrictCoachChime() {
    const prefs = _loadStrictCoachPrefs();
    if (!prefs.soundEnabled) return;
    try {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const playTone = (freq, startSec, durSec) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + startSec);
        gain.gain.setValueAtTime(0.001, ctx.currentTime + startSec);
        gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + startSec + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startSec + durSec);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + startSec);
        osc.stop(ctx.currentTime + startSec + durSec + 0.02);
      };
      playTone(587.33, 0, 0.14);
      playTone(783.99, 0.16, 0.22);
      setTimeout(() => { try { ctx.close(); } catch (_) {} }, 600);
    } catch (_) {}
  }

  function _fireDesktopStrictNotification(coach, timeLabel) {
    try {
      if (typeof global.Notification === 'undefined' || global.Notification.permission !== 'granted') return;
      const top = coach.topTargetDay;
      if (!top) return;
      const body = top.due > 0
        ? `Tới giờ hẹn ${timeLabel} · "${top.dayKey}" có ${top.due} câu cần ôn (~${top.estQuickMin} phút).`
        : `Tới giờ hẹn ${timeLabel} · Dành ~2 phút học "${top.dayKey}" cho hôm nay nhé.`;
      const notif = new global.Notification('NC38 · Đến giờ ôn Tiếng Anh buổi tối', {
        body,
        icon: '/static/icons/icon-nc-192.png',
        tag: 'nc38-eng-evening-reminder',
        renotify: false,
      });
      notif.onclick = () => {
        try { global.focus(); } catch (_) {}
        notif.close();
        if (typeof enterWorkspace === 'function') enterWorkspace('english', 'en-quiz');
      };
    } catch (_) {}
  }

  function _showEveningReminderToast(coach, timeLabel) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const old = document.getElementById('eng-evening-toast');
    if (old) old.remove();

    const top = coach.topTargetDay;
    const subTxt = top
      ? (top.due > 0 ? `${top.dayKey} (${top.due} câu ~${top.estQuickMin}p)` : `${top.dayKey} (${top.fresh} câu mới)`)
      : 'Mục tiêu 1 Ngày (~2 phút)';

    const t = document.createElement('div');
    t.id = 'eng-evening-toast';
    t.className = 'toast eng-evening-toast';
    t.setAttribute('data-no-i18n', '1');
    t.innerHTML = `
      <div class="eng-ev-toast-body">
        <div class="eng-ev-toast-title">⏰ ${_esc(timeLabel)} · Nhắc ôn Tiếng Anh tối</div>
        <div class="eng-ev-toast-sub">${_esc(subTxt)}</div>
      </div>
      <div class="eng-ev-toast-acts">
        <button type="button" class="btn btn-sm btn-indigo" data-ev-open="1">Vào ENG</button>
        <button type="button" class="toast-x" data-ev-close="1" aria-label="Đóng">×</button>
      </div>`;

    const dismiss = () => {
      t.style.opacity = '0';
      setTimeout(() => t.remove(), 220);
    };
    t.querySelector('[data-ev-close]')?.addEventListener('click', dismiss);
    t.querySelector('[data-ev-open]')?.addEventListener('click', () => {
      dismiss();
      if (typeof enterWorkspace === 'function') enterWorkspace('english', 'en-quiz');
    });

    container.appendChild(t);
    setTimeout(() => {
      if (t.isConnected) dismiss();
    }, 15000);
  }

  async function requestStrictNotificationPermission() {
    try {
      if (typeof global.Notification === 'undefined') {
        if (typeof showToast === 'function') showToast('Trình duyệt này không hỗ trợ Web Notification', 'info');
        return;
      }
      const perm = await global.Notification.requestPermission();
      if (perm === 'granted') {
        if (typeof showToast === 'function') showToast('Đã bật Thông báo Windows cho lịch nhắc buổi tối!', 'success');
      } else if (typeof showToast === 'function') {
        showToast('Quyền thông báo đang bị chặn trong cài đặt trình duyệt', 'error');
      }
      if (isStrictCoachModalOpen()) _renderStrictCoachModalBody();
    } catch (_) {}
  }

  function isStrictCoachModalOpen() {
    const el = document.getElementById('eng-strict-coach-modal');
    return Boolean(el && !el.classList.contains('hidden'));
  }

  function _isActivelyStudyingRoadmapSession() {
    return Boolean(
      typeof state !== 'undefined'
      && state.activeWorkspace === 'english'
      && state.activeTab === 'en-quiz'
      && state.enRoadmap?.view === 'session'
      && !state.enRoadmap?.stepDone
    );
  }

  function _syncWsEnglishTabDebtBadge(coach) {
    const showDot = Boolean(coach.strictAlertActive);
    const debtCnt = coach.dueDays.length;
    const wsBtn = document.getElementById('ws-pill-english');
    if (wsBtn) {
      const isEn = typeof state !== 'undefined' && state.appLang === 'en';
      if (showDot) {
        const tip = isEn
          ? (debtCnt > 0 ? `English: ${debtCnt} day(s) waiting for review` : 'English: Today\'s study pending')
          : (debtCnt > 0 ? `Tiếng Anh: Có ${debtCnt} Ngày chờ ôn tập` : 'Tiếng Anh: Chưa hoàn thành 1 Ngày hôm nay');
        wsBtn.innerHTML = `ENG<span class="ws-debt-dot" aria-hidden="true"></span>`;
        wsBtn.title = tip;
      } else {
        wsBtn.textContent = 'ENG';
        wsBtn.removeAttribute('title');
      }
    }
    const mobBtn = document.querySelector('.mob-nav-btn[data-mob-tab="english"]');
    if (mobBtn) {
      const mobIco = mobBtn.querySelector('.mob-nav-ico') || mobBtn;
      mobBtn.querySelectorAll(':scope > .mob-eng-debt-dot').forEach((d) => d.remove());
      let badge = mobIco.querySelector('.mob-eng-debt-dot');
      if (showDot) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'mob-eng-debt-dot';
          badge.setAttribute('aria-hidden', 'true');
          mobIco.appendChild(badge);
        }
        badge.textContent = '';
      } else if (badge) {
        badge.remove();
      }
    }
  }

  function refreshStrictCoachUi() {
    const coach = getRoadmapCoachStatus();
    _syncWsEnglishTabDebtBadge(coach);
    if (typeof renderStreakBadges === 'function') renderStreakBadges();
    if (document.title !== 'NC38') {
      document.title = 'NC38';
    }
    if (isStrictCoachModalOpen()) {
      _renderStrictCoachModalBody();
    }
  }

  function onGlobalStreakBadgeClick(event) {
    if (event) event.stopPropagation();
    if (typeof state !== 'undefined' && state.activeWorkspace === 'english') {
      openStrictCoachModal(false);
      return;
    }
    if (typeof enterWorkspace === 'function') enterWorkspace('english', 'en-quiz');
  }

  function openStrictCoachModal() {
    const modal = document.getElementById('eng-strict-coach-modal');
    if (!modal) return;
    const closeX = document.getElementById('eng-coach-close-x');
    if (closeX) closeX.classList.remove('hidden');
    _renderStrictCoachModalBody();
    modal.classList.remove('hidden');
  }

  function closeStrictCoachModal() {
    document.getElementById('eng-strict-coach-modal')?.classList.add('hidden');
    return true;
  }

  function onStrictCoachBackdropClick(event) {
    if (event && event.target && event.target.id === 'eng-strict-coach-modal') {
      closeStrictCoachModal();
    }
  }

  function snoozeStrictCoach() {
    closeStrictCoachModal();
  }

  function updateStrictCoachSetting(field, value) {
    const prefs = _loadStrictCoachPrefs();
    if (field === 'reminderEnabled') {
      prefs.reminderEnabled = Boolean(value);
    } else if (field === 'reminderTime' || field === 'scheduleTime') {
      const nextTime = String(value || '').trim();
      if (/^\d{2}:\d{2}$/.test(nextTime)) {
        if (nextTime !== prefs.reminderTime) prefs.firedTodayTime = '';
        prefs.reminderTime = nextTime;
      }
    } else if (field === 'soundEnabled') {
      prefs.soundEnabled = Boolean(value);
    }
    _saveStrictCoachPrefs(prefs);
    if (isStrictCoachModalOpen()) _renderStrictCoachModalBody();
    if (typeof state !== 'undefined' && state.activeWorkspace === 'english' && state.activeTab === 'en-quiz' && state.enRoadmap?.view !== 'session') {
      _rerenderRoadmap();
    }
  }

  function notifyStrictCoachAfterRepairAction() {
    // Đã tắt hoàn toàn để không làm phiền trong giờ sửa chữa kỹ thuật
  }

  function _renderStrictCoachModalBody() {
    const host = document.getElementById('eng-strict-coach-body');
    if (!host) return;
    const coach = getRoadmapCoachStatus();
    const prefs = _loadStrictCoachPrefs();
    const top = coach.topTargetDay;
    const notifPerm = typeof global.Notification !== 'undefined' ? global.Notification.permission : 'unsupported';

    const quickStartBtn = (coach.strictAlertActive && top)
      ? `<button type="button" class="btn btn-indigo" onclick="closeStrictCoachModal(); ${top.due > 0 ? `startRoadmapQuickDayDue('${_esc(top.dayKey)}')` : `startRoadmapNewCardsDay('${_esc(top.dayKey)}')`}">
           ${ICONS.bolt(14)}<span>Ôn "${_esc(top.dayKey)}" ngay (~${top.estQuickMin}p)</span>
         </button>`
      : '';

    host.innerHTML = `
      <div class="eng-coach-settings">
        <div class="eng-coach-set-row">
          <label class="eng-coach-chk eng-coach-main-toggle">
            <input type="checkbox" ${prefs.reminderEnabled ? 'checked' : ''} onchange="updateStrictCoachSetting('reminderEnabled', this.checked)" />
            <span>Bật nhắc học buổi tối mỗi ngày</span>
          </label>
          <input
            type="time"
            class="inp mono eng-time-inp"
            value="${_esc(prefs.reminderTime || '20:30')}"
            ${prefs.reminderEnabled ? '' : 'disabled'}
            onchange="updateStrictCoachSetting('reminderTime', this.value)"
          />
        </div>
        <div class="eng-coach-hint">
          Chỉ nhắc nhẹ 1 lần vào khung giờ trên nếu hôm nay chưa hoàn thành 1 Ngày, và không bao giờ bung popup chặn màn hình khi bạn đang làm ở MRL / PLC / NET.
        </div>
        <div class="eng-coach-set-toggles">
          <label class="eng-coach-chk">
            <input type="checkbox" ${prefs.soundEnabled ? 'checked' : ''} onchange="updateStrictCoachSetting('soundEnabled', this.checked)" />
            <span>Âm báo nhẹ khi tới giờ</span>
          </label>
          ${notifPerm === 'granted'
            ? `<span class="eng-notif-ok">✓ Đã bật Thông báo Windows</span>`
            : (notifPerm !== 'unsupported' ? `<button type="button" class="btn btn-sm" onclick="requestStrictNotificationPermission()">🔔 Bật Thông báo Windows</button>` : '')}
        </div>
      </div>
      <div class="eng-coach-foot">
        ${quickStartBtn}
        <button type="button" class="btn" onclick="closeStrictCoachModal()">Đóng</button>
      </div>`;
  }

  function _eveningCoachTick() {
    if (typeof state === 'undefined' || !Array.isArray(state.englishCards)) return;
    const coach = getRoadmapCoachStatus();
    _syncWsEnglishTabDebtBadge(coach);

    if (!coach.strictAlertActive) return;

    const prefs = _loadStrictCoachPrefs();
    if (!prefs.reminderEnabled || !prefs.reminderTime) return;

    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    if (hhmm !== prefs.reminderTime || prefs.firedTodayTime === hhmm) return;

    prefs.firedTodayTime = hhmm;
    _saveStrictCoachPrefs(prefs);

    if (_isActivelyStudyingRoadmapSession()) return;

    _playStrictCoachChime();
    _fireDesktopStrictNotification(coach, hhmm);
    _showEveningReminderToast(coach, hhmm);
  }

  function armStrictCoachEngine() {
    setTimeout(() => {
      refreshStrictCoachUi();
      _eveningCoachTick();
    }, 1200);
    if (!_eveningCoachIntervalId) {
      _eveningCoachIntervalId = setInterval(_eveningCoachTick, 15000);
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', armStrictCoachEngine);
    } else {
      armStrictCoachEngine();
    }
  }

  // Expose public API on window
  global.LMW_WEEK1_DAY1_CARDS = LMW_WEEK1_DAY1_CARDS;
  global.audioRecorderService = audioRecorderService;
  global.normalizeEnglishCard = normalizeEnglishCard;
  global.getRoadmapCards = getRoadmapCards;
  global.getRoadmapDaysSummary = getRoadmapDaysSummary;
  global.getRoadmapCoachStatus = getRoadmapCoachStatus;
  global.markRoadmapDayClearedToday = markRoadmapDayClearedToday;
  global.renderEnRoadmapView = renderEnRoadmapView;
  global.cleanupReflexSession = cleanupReflexSession;
  global.backToRoadmapDashboard = backToRoadmapDashboard;
  global.openRoadmapDayList = openRoadmapDayList;
  global.startRoadmapDaySession = startRoadmapDaySession;
  global.startRoadmapQuickDayDue = startRoadmapQuickDayDue;
  global.startRoadmapQuickDayAll = startRoadmapQuickDayAll;
  global.startRoadmapNewCardsDay = startRoadmapNewCardsDay;
  global.startRoadmapDueSession = startRoadmapDueSession;
  global.previewModeQAudio = previewModeQAudio;
  global.flipModeQCard = flipModeQCard;
  global.replayModeQAudio = replayModeQAudio;
  global.refreshStrictCoachUi = refreshStrictCoachUi;
  global.onGlobalStreakBadgeClick = onGlobalStreakBadgeClick;
  global.openStrictCoachModal = openStrictCoachModal;
  global.closeStrictCoachModal = closeStrictCoachModal;
  global.isStrictCoachModalOpen = isStrictCoachModalOpen;
  global.onStrictCoachBackdropClick = onStrictCoachBackdropClick;
  global.snoozeStrictCoach = snoozeStrictCoach;
  global.updateStrictCoachSetting = updateStrictCoachSetting;
  global.requestStrictNotificationPermission = requestStrictNotificationPermission;
  global.notifyStrictCoachAfterRepairAction = notifyStrictCoachAfterRepairAction;
  global.setRoadmapSessionStep = setRoadmapSessionStep;
  global.restartRoadmapStep = restartRoadmapStep;
  global.startWeakCardsReview = startWeakCardsReview;
  global.moveRoadmapCard = moveRoadmapCard;
  global.setReflexTtsRate = setReflexTtsRate;
  global.deleteRoadmapSingleCard = deleteRoadmapSingleCard;
  global.confirmDeleteRoadmapDay = confirmDeleteRoadmapDay;
  global.gradeRoadmapMemory = gradeRoadmapMemory;
  global.startModeAAudioSession = startModeAAudioSession;
  global.replayModeACard = replayModeACard;
  global.flipModeACard = flipModeACard;
  global.unlockModeASoftLock = unlockModeASoftLock;
  global.toggleModeBRecording = toggleModeBRecording;
  global.flipModeBWithoutRecording = flipModeBWithoutRecording;
  global.togglePlayModeBSelfAudio = togglePlayModeBSelfAudio;
  global.playModeBSampleAudio = playModeBSampleAudio;
  global.setModeBManualTranscript = setModeBManualTranscript;
  global.runModeBAiCoach = runModeBAiCoach;
  global.selectSlotSwapPair = selectSlotSwapPair;
  global.setSlotSwapInterval = setSlotSwapInterval;
  global.speakCurrentSlotSwapSentence = speakCurrentSlotSwapSentence;
  global.startSlotSwapAutoRun = startSlotSwapAutoRun;
  global.togglePauseSlotSwapRun = togglePauseSlotSwapRun;
  global.toggleSlotSwapRecording = toggleSlotSwapRecording;
  global.togglePlaySlotSwapAudio = togglePlaySlotSwapAudio;
  global._finishSlotSwapRun = _finishSlotSwapRun;
  global.openRoadmapImportModal = openRoadmapImportModal;
  global.closeRoadmapImportModal = closeRoadmapImportModal;
  global.copyRoadmapJsonTemplate = copyRoadmapJsonTemplate;
  global.onRoadmapImportInput = onRoadmapImportInput;
  global.submitRoadmapImportJson = submitRoadmapImportJson;
  global.importLmwWeek1Day1Pack = importLmwWeek1Day1Pack;
  global.importCustomReflexJsonCards = importCustomReflexJsonCards;
})(typeof window !== 'undefined' ? window : globalThis);
