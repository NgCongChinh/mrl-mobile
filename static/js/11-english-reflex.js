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

  function getRoadmapDaysSummary() {
    const map = new Map();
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
      const due = sortedCards.filter((c) => (typeof isRoadmapCardDue === 'function' ? isRoadmapCardDue(c) : false)).length;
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
      return {
        dayKey,
        cards: sortedCards,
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

  function _getRoadmapSessionDeck() {
    const rm = state.enRoadmap || {};
    const allRm = getRoadmapCards().map(normalizeEnglishCard);
    if (rm.sessionScope === 'due') {
      const idSet = new Set(rm.dueCardIds || []);
      let deck = allRm.filter((c) => idSet.has(c.id));
      if (!deck.length) {
        deck = allRm.filter((c) => (typeof isRoadmapCardDue === 'function' ? isRoadmapCardDue(c) : false));
      }
      return deck;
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
  };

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
    _clearModeATimer();
    _clearModeBTimer();
    _clearModeCTimer();
    _stopSpeechRecognition();
    if (global.ttsService) global.ttsService.stop();
    audioRecorderService.abort();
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

  function startRoadmapDaySession(dayKey, step = 'A', startIdx = 0) {
    cleanupReflexSession();
    state.enRoadmap.view = 'session';
    state.enRoadmap.sessionScope = 'day';
    state.enRoadmap.sessionDayKey = dayKey;
    state.enRoadmap.sessionStep = ['A', 'B', 'C'].includes(step) ? step : 'A';
    state.enRoadmap.cardIdx = Math.max(0, Number(startIdx) || 0);
    state.enRoadmap.stepDone = false;
    state.enRoadmap.weakCardIds = [];
    reflexState.cSlotIdx = 0;
    reflexState.cElapsedMs = 0;
    const deck = _getRoadmapSessionDeck();
    if (state.enRoadmap.sessionStep === 'A' && deck[state.enRoadmap.cardIdx]) {
      const card = deck[state.enRoadmap.cardIdx];
      reflexState.aStarted = true;
      _prepareModeAState(card, 'speaking');
      _rerenderRoadmap();
      _triggerModeASpeech(card);
    } else {
      _rerenderRoadmap();
    }
    if (typeof saveWorkspaceMemory === 'function') saveWorkspaceMemory('english');
  }

  function startRoadmapDueSession() {
    const dueCards = getRoadmapCards()
      .map(normalizeEnglishCard)
      .filter((c) => (typeof isRoadmapCardDue === 'function' ? isRoadmapCardDue(c) : false));
    if (!dueCards.length) {
      if (typeof showToast === 'function') showToast('Hôm nay bạn đã hoàn thành hết bài ôn cũ lộ trình.', 'info');
      return;
    }
    cleanupReflexSession();
    state.enRoadmap.view = 'session';
    state.enRoadmap.sessionScope = 'due';
    state.enRoadmap.sessionDayKey = 'Ôn bài cũ đến hạn';
    state.enRoadmap.dueCardIds = dueCards.map((c) => c.id);
    state.enRoadmap.sessionStep = 'A';
    state.enRoadmap.cardIdx = 0;
    state.enRoadmap.stepDone = false;
    state.enRoadmap.weakCardIds = [];
    reflexState.aStarted = true;
    _prepareModeAState(dueCards[0], 'speaking');
    _rerenderRoadmap();
    _triggerModeASpeech(dueCards[0]);
    if (typeof saveWorkspaceMemory === 'function') saveWorkspaceMemory('english');
  }

  function setRoadmapSessionStep(step) {
    if (!['A', 'B', 'C'].includes(step)) return;
    cleanupReflexSession();
    state.enRoadmap.sessionStep = step;
    state.enRoadmap.cardIdx = 0;
    state.enRoadmap.stepDone = false;
    reflexState.cSlotIdx = 0;
    reflexState.cElapsedMs = 0;
    const deck = _getRoadmapSessionDeck();
    if (step === 'A' && deck.length) {
      reflexState.aStarted = true;
      _prepareModeAState(deck[0], 'speaking');
      _rerenderRoadmap();
      _triggerModeASpeech(deck[0]);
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
    if (step === 'A' && nextCard) {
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
    if (!confirm(`Xóa câu "${cardId}" khỏi lộ trình?`)) return;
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
    if (!confirm(`Xóa toàn bộ ${target.total} câu của "${dayKey}"? Thao tác sẽ đồng bộ xóa cả trên Cloud Gist.`)) return;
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
  async function gradeRoadmapMemory(cardId, memoryChoice) {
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

    const sm2Grade = choice === 1 ? 1 : (choice === 2 ? 2 : 4);
    if (choice <= 2) {
      if (!Array.isArray(state.enRoadmap.weakCardIds)) state.enRoadmap.weakCardIds = [];
      if (!state.enRoadmap.weakCardIds.includes(cardId)) state.enRoadmap.weakCardIds.push(cardId);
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

    const modeMap = { A: 'audio_reflex', B: 'combat_reflex', C: 'slot_swap' };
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
    } else {
      state.enRoadmap.cardIdx = curIdx + 1;
      state.enRoadmap.stepDone = false;
      reflexState.cSlotIdx = 0;
      reflexState.cElapsedMs = 0;
      if (step === 'B') {
        const updatedDeck = _getRoadmapSessionDeck();
        if (updatedDeck[state.enRoadmap.cardIdx]) _prepareModeBState(updatedDeck[state.enRoadmap.cardIdx]);
      }
    }
    if (typeof saveWorkspaceMemory === 'function') saveWorkspaceMemory('english');
    _rerenderRoadmap();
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
    return `
      <div class="rm-grade-bar">
        <button type="button" class="rm-grade-btn g-forgot" onclick="gradeRoadmapMemory('${_esc(cardId)}', 1)">
          <span class="rm-grade-title">Quên <kbd>1</kbd></span>
          <small>Ôn lại sau 10 phút</small>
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
    let title = '';
    let desc = '';
    let primaryBtn = '';
    if (step === 'A') {
      title = `Hoàn thành Bước A · Nghe phản xạ (${totalCards}/${totalCards})`;
      desc = 'Bạn đã bật nghĩa nhanh toàn bộ câu trong ngày. Chuyển ngay sang Bước B để tự bật tiếng Anh trước áp lực 3 giây.';
      primaryBtn = `<button type="button" class="btn btn-indigo reflex-big-btn" onclick="setRoadmapSessionStep('B')">Tiếp tục Bước B: Nói phản xạ ${ICONS.arrowRight(15)}</button>`;
    } else if (step === 'B') {
      title = `Hoàn thành Bước B · Nói phản xạ (${totalCards}/${totalCards})`;
      desc = 'Tiếp tục sang Bước C để thay biến số linh kiện/thông số vào khung câu cho phản xạ linh hoạt.';
      primaryBtn = `<button type="button" class="btn btn-indigo reflex-big-btn" onclick="setRoadmapSessionStep('C')">Tiếp tục Bước C: Thay biến số ${ICONS.arrowRight(15)}</button>`;
    } else {
      title = `Hoàn thành ${dayTitle}`;
      desc = `Bạn đã đi trọn 3 bước Nghe (A) -> Nói (B) -> Thay biến số (C) cho ${totalCards} câu.`;
      primaryBtn = `<button type="button" class="btn btn-indigo reflex-big-btn" onclick="backToRoadmapDashboard()">${ICONS.check(15)} Quay lại Danh sách Ngày</button>`;
    }
    return `
      <div class="srs-fc-card rm-complete-box">
        <div class="rm-complete-icon">${ICONS.check(26)}</div>
        <h3 class="rm-complete-title">${_esc(title)}</h3>
        <p class="rm-complete-desc">${_esc(desc)}</p>
        <div class="rm-complete-actions">
          ${primaryBtn}
          <button type="button" class="btn" onclick="restartRoadmapStep('${step}')">${ICONS.refresh(14)} Luyện lại Bước ${step}</button>
          ${step === 'C' && weakCnt > 0 ? `<button type="button" class="btn" onclick="startWeakCardsReview()">${ICONS.repeat(14)} Ôn lại ${weakCnt} câu còn yếu</button>` : ''}
          ${step !== 'C' ? `<button type="button" class="btn" onclick="backToRoadmapDashboard()">${ICONS.arrowLeft(14)} Danh sách Ngày</button>` : ''}
        </div>
      </div>`;
  }

  function _renderSessionViewHtml() {
    const rm = state.enRoadmap;
    const deck = _getRoadmapSessionDeck();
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
    const step = ['A', 'B', 'C'].includes(rm.sessionStep) ? rm.sessionStep : 'A';
    const pct = Math.round(((idx + 1) * 100) / deck.length);
    const info = global.ttsService ? global.ttsService.getVoiceInfo() : { shortCode: 'en-IN', name: 'en-IN', isIndian: true };
    const rate = global.ttsService ? global.ttsService.getRate() : 1.0;

    const topBarHtml = `
      <div class="rm-session-top">
        <div class="rm-session-left">
          <button type="button" class="btn btn-sm" onclick="backToRoadmapDashboard()">${ICONS.arrowLeft(14)} Danh sách Ngày</button>
          <span class="rm-session-ctx">
            <b>${_esc(dayTitle)}</b>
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
      <div class="rm-step-tabs" role="tablist" aria-label="3 bước luyện phản xạ">
        <button type="button" class="rm-step-tab ${step === 'A' ? 'active' : ''}" onclick="setRoadmapSessionStep('A')">
          ${ICONS.headphones(14)}<span>A. Nghe phản xạ (2s)</span>
        </button>
        <button type="button" class="rm-step-tab ${step === 'B' ? 'active' : ''}" onclick="setRoadmapSessionStep('B')">
          ${ICONS.mic(14)}<span>B. Nói phản xạ (3s)</span>
        </button>
        <button type="button" class="rm-step-tab ${step === 'C' ? 'active' : ''}" onclick="setRoadmapSessionStep('C')">
          ${ICONS.repeat(14)}<span>C. Thay biến số (Slot Swap)</span>
        </button>
      </div>`;

    let cardBody = '';
    if (rm.stepDone) {
      cardBody = _renderStepCompletionHtml(step, dayTitle, deck.length);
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
            <button type="button" class="btn btn-indigo" onclick="startRoadmapDaySession('${_esc(dayObj.dayKey)}')">${ICONS.play(14)} ${dayObj.studied > 0 && !dayObj.completed ? 'Tiếp tục học' : 'Học Ngày này'}</button>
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
    const days = getRoadmapDaysSummary();
    const totalCards = days.reduce((acc, d) => acc + d.total, 0);
    const totalMastered = days.reduce((acc, d) => acc + d.mastered, 0);
    const totalStudied = days.reduce((acc, d) => acc + d.studied, 0);
    const dueCards = getRoadmapCards().filter((c) => (typeof isRoadmapCardDue === 'function' ? isRoadmapCardDue(c) : false));
    const dueCount = dueCards.length;

    const topBar = `
      <div class="rm-top-bar">
        <div class="rm-top-metrics">
          <div class="rm-streak-chip">
            ${ICONS.flame(15)}
            <span><b>${Number(st.current_streak || 0)}</b> ngày</span>
            <span class="rm-sep">·</span>
            <span>Hôm nay: <b>${Number(st.today_done || 0)}/${Number(st.daily_goal || 15)}</b></span>
          </div>
          <div class="rm-total-chip">
            Đã học <b>${totalStudied} / ${totalCards}</b> <span class="rm-sep">·</span> Thuộc chắc <b>${totalMastered}</b>
          </div>
        </div>
        <button type="button" class="btn btn-indigo rm-import-btn" onclick="openRoadmapImportModal()">
          ${ICONS.plus(15)}<span>Nạp Ngày mới (JSON)</span>
        </button>
      </div>`;

    const dueStrip = `
      <div class="rm-due-strip ${dueCount > 0 ? 'has-due' : ''}">
        <div class="rm-due-left">
          <span class="rm-due-ico">${ICONS.clock(16)}</span>
          <div>
            <div class="rm-due-title">Ôn bài cũ đến hạn (Lộ trình)</div>
            <div class="rm-due-sub">${dueCount > 0 ? `${dueCount} câu đến hạn hôm nay` : 'Hôm nay đã hoàn thành hết bài ôn cũ'}</div>
          </div>
        </div>
        <button type="button" class="btn ${dueCount > 0 ? 'btn-indigo' : ''}" ${dueCount > 0 ? '' : 'disabled'} onclick="startRoadmapDueSession()">
          ${ICONS.play(14)}<span>Ôn ngay</span>
        </button>
      </div>`;

    const renderStepChip = (dayKey, stepCode, shortLabel, doneCnt, totalCnt) => {
      const allDone = totalCnt > 0 && doneCnt >= totalCnt;
      const partial = !allDone && doneCnt > 0;
      const cls = allDone ? 'is-done' : (partial ? 'is-partial' : '');
      const stateTxt = allDone ? ICONS.check(11) : (partial ? `<span class="rm-step-frac">${doneCnt}/${totalCnt}</span>` : '');
      return `<button type="button" class="rm-step-chip ${cls}" onclick="startRoadmapDaySession('${_esc(dayKey)}', '${stepCode}')" title="Luyện bước ${stepCode} (${doneCnt}/${totalCnt} câu)"><b>${stepCode}</b><span>${shortLabel}</span>${stateTxt}</button>`;
    };

    const gridHtml = days.length ? `
      <div class="rm-day-grid">
        ${days.map((d) => {
          const ctaText = d.completed ? 'Ôn lại Ngày này' : (d.studied > 0 ? 'Tiếp tục học' : 'Học Ngày này');
          const breakdown = [];
          if (d.mastered > 0) breakdown.push(`<span class="rm-bd-pill is-mastered">Thuộc ${d.mastered}</span>`);
          if (d.waiting > 0) breakdown.push(`<span class="rm-bd-pill is-waiting">Chờ ôn ${d.waiting}</span>`);
          if (d.due > 0) breakdown.push(`<span class="rm-bd-pill is-due">Cần ôn ${d.due}</span>`);
          if (d.fresh > 0) breakdown.push(`<span class="rm-bd-pill is-fresh">Mới ${d.fresh}</span>`);
          return `
          <article class="rm-day-card ${d.completed ? 'is-completed' : (d.studied > 0 ? 'is-started' : '')}">
            <div class="rm-day-head">
              <h3 class="rm-day-title">${_esc(d.dayKey)}</h3>
              <span class="rm-day-count ${d.completed ? 'done' : ''}">
                ${d.completed ? ICONS.check(12) : ''} ${d.total} câu
              </span>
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
            <button type="button" class="btn btn-indigo rm-day-start-btn" onclick="startRoadmapDaySession('${_esc(d.dayKey)}')">
              ${ICONS.play(14)}<span>${ctaText}</span>
            </button>
            <div class="rm-day-sub-actions">
              <button type="button" class="btn btn-sm rm-day-list-btn" onclick="openRoadmapDayList('${_esc(d.dayKey)}')">
                ${ICONS.list(14)}<span>Xem danh sách</span>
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
    const existingIds = new Set(_getAllCards().map((c) => String(c.id || '').trim()));
    const toInsert = LMW_WEEK1_DAY1_CARDS.filter((c) => !existingIds.has(c.id));
    if (!toInsert.length) {
      if (typeof showToast === 'function') showToast('Gói Tuần 1 - Ngày 1 (10 câu) đã có sẵn.', 'info');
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
      if (opts.switchToReflex) startRoadmapDaySession('Tuần 1 - Ngày 1', 'A', 0);
      if (typeof showToast === 'function') showToast(`Đã nạp ${data.inserted_cards || toInsert.length} câu Tuần 1 - Ngày 1`, 'success');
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
      if (step === 'A') {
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
      if (step === 'A') replayModeACard();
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
      const canGrade = (step === 'A' && reflexState.aPhase === 'flipped')
        || (step === 'B' && reflexState.bFlipped)
        || step === 'C';
      if (canGrade) {
        e.preventDefault();
        gradeRoadmapMemory(card.id, Number(e.key));
      }
    }
  });

  // Expose public API on window
  global.LMW_WEEK1_DAY1_CARDS = LMW_WEEK1_DAY1_CARDS;
  global.audioRecorderService = audioRecorderService;
  global.normalizeEnglishCard = normalizeEnglishCard;
  global.getRoadmapCards = getRoadmapCards;
  global.getRoadmapDaysSummary = getRoadmapDaysSummary;
  global.renderEnRoadmapView = renderEnRoadmapView;
  global.cleanupReflexSession = cleanupReflexSession;
  global.backToRoadmapDashboard = backToRoadmapDashboard;
  global.openRoadmapDayList = openRoadmapDayList;
  global.startRoadmapDaySession = startRoadmapDaySession;
  global.startRoadmapDueSession = startRoadmapDueSession;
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
})(typeof window !== 'undefined' ? window : globalThis);
