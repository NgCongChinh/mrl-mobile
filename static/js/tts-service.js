/* ---------------------------------------------------------------------------
 * Shared TTS Service (window.ttsService)
 * - Ưu tiên giọng Ấn Độ en-IN (Google English India / Microsoft Neerja / Prabhat)
 *   -> fallback en-GB -> en-US -> en
 * - Xử lý bất đồng bộ sự kiện voiceschanged (Chrome / Android / iOS Safari)
 * - Hỗ trợ tốc độ đọc nhanh: 0.95x, 1.0x (mặc định), 1.15x
 * - Kích hoạt speechSynthesis.speak() đồng bộ ngay trong user gesture (autoplay-safe)
 * --------------------------------------------------------------------------- */
(function (global) {
  'use strict';

  const RATE_STORAGE_KEY = 'mrl-tts-rate';
  const PRESET_RATES = [0.95, 1.0, 1.15];

  let _cachedVoices = [];
  let _activeUtterance = null;
  let _speakSeq = 0;
  let _watchdogTimer = null;
  let _retryCount = 0;
  const _listeners = new Set();

  function _normalizeRate(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return 1.0;
    return Math.max(0.5, Math.min(1.6, Math.round(n * 100) / 100));
  }

  let _currentRate = (() => {
    try {
      const saved = global.localStorage?.getItem(RATE_STORAGE_KEY);
      if (saved !== null && saved !== '') return _normalizeRate(saved);
    } catch (_) {}
    return 1.0;
  })();

  function _hasSynthesis() {
    return typeof global !== 'undefined' && 'speechSynthesis' in global && typeof SpeechSynthesisUtterance !== 'undefined';
  }

  function _loadVoicesSync() {
    if (!_hasSynthesis()) return [];
    try {
      const list = global.speechSynthesis.getVoices() || [];
      if (list.length) _cachedVoices = list;
    } catch (_) {}
    return _cachedVoices;
  }

  function selectBestVoice(poolOverride) {
    const pool = (Array.isArray(poolOverride) && poolOverride.length) ? poolOverride : _loadVoicesSync();
    if (!pool.length) return null;

    const byLang = (re) => pool.filter((v) => re.test(String(v.lang || '').replace('_', '-')));

    // 1. Ưu tiên en-IN (Google English India / Microsoft Neerja / Prabhat -> bất kỳ en-IN)
    const inPool = pool.filter((v) => {
      const lang = String(v.lang || '').replace('_', '-');
      const name = String(v.name || '');
      return /^en-IN/i.test(lang) || (/^en/i.test(lang) && /india/i.test(name));
    });
    if (inPool.length) {
      return (
        inPool.find((v) => /google.*india/i.test(v.name || ''))
        || inPool.find((v) => /microsoft.*(neerja|prabhat)/i.test(v.name || ''))
        || inPool.find((v) => /(neerja|prabhat)/i.test(v.name || ''))
        || inPool[0]
      );
    }

    // 2. Fallback en-GB
    const gbPool = byLang(/^en-GB/i);
    if (gbPool.length) return gbPool[0];

    // 3. Fallback en-US
    const usPool = byLang(/^en-US/i);
    if (usPool.length) return usPool[0];

    // 4. Fallback any en-*
    const anyEn = byLang(/^en\b/i);
    if (anyEn.length) return anyEn[0];

    return null;
  }

  function getVoiceInfo() {
    const supported = _hasSynthesis();
    const voice = selectBestVoice();
    const rawLang = String(voice?.lang || '').replace('_', '-');
    let shortCode = 'en-IN';
    if (rawLang) {
      const m = rawLang.match(/^([a-z]{2}(?:-[A-Z]{2})?)/i);
      shortCode = m ? m[1] : rawLang;
      if (/^en-in$/i.test(shortCode)) shortCode = 'en-IN';
      else if (/^en-gb$/i.test(shortCode)) shortCode = 'en-GB';
      else if (/^en-us$/i.test(shortCode)) shortCode = 'en-US';
    }
    const isIndian = /^en-IN/i.test(shortCode) || /india/i.test(String(voice?.name || ''));
    return {
      supported,
      voice,
      lang: rawLang || 'en-IN',
      shortCode,
      name: voice ? `${voice.name} (${rawLang || shortCode})` : 'en-IN (mặc định hệ thống)',
      isIndian,
      voicesCount: _cachedVoices.length,
    };
  }

  function updateVoiceBadges() {
    if (typeof document === 'undefined') return;
    const info = getVoiceInfo();
    document.querySelectorAll('[data-tts-voice-badge]').forEach((el) => {
      el.textContent = info.supported ? `Voice: ${info.shortCode}` : 'Voice: N/A';
      el.title = info.supported ? `Giọng đọc hiện tại: ${info.name}` : 'Trình duyệt không hỗ trợ Web Speech TTS';
      el.classList.toggle('is-indian', info.isIndian);
    });
  }

  function _notifyVoiceListeners() {
    const info = getVoiceInfo();
    updateVoiceBadges();
    _listeners.forEach((fn) => {
      try { fn(info); } catch (_) {}
    });
  }

  function initVoices() {
    if (!_hasSynthesis()) return;
    _loadVoicesSync();
    try {
      global.speechSynthesis.addEventListener?.('voiceschanged', () => {
        _loadVoicesSync();
        _notifyVoiceListeners();
      });
    } catch (_) {}
    try {
      if (!global.speechSynthesis.onvoiceschanged) {
        global.speechSynthesis.onvoiceschanged = () => {
          _loadVoicesSync();
          _notifyVoiceListeners();
        };
      }
    } catch (_) {}

    // Chrome/Android đôi khi tải danh sách voice trễ vài trăm ms sau page load
    if (!_cachedVoices.length && _retryCount === 0) {
      [150, 500, 1200].forEach((ms, idx) => {
        setTimeout(() => {
          _retryCount = idx + 1;
          const prevLen = _cachedVoices.length;
          _loadVoicesSync();
          if (_cachedVoices.length !== prevLen || idx === 2) {
            _notifyVoiceListeners();
          }
        }, ms);
      });
    }
  }

  function sanitizeSpeechText(text) {
    return String(text || '')
      .replace(/\[([A-Za-z0-9_]+)\]/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stop() {
    _speakSeq += 1;
    if (_watchdogTimer) {
      clearTimeout(_watchdogTimer);
      _watchdogTimer = null;
    }
    _activeUtterance = null;
    if (!_hasSynthesis()) return;
    try {
      global.speechSynthesis.cancel();
    } catch (_) {}
  }

  function speak(text, opts = {}) {
    const clean = sanitizeSpeechText(text);
    if (!clean) {
      if (typeof opts.onEnd === 'function') setTimeout(() => opts.onEnd({ empty: true }), 0);
      return false;
    }
    if (!_hasSynthesis()) {
      if (typeof opts.onError === 'function') opts.onError(new Error('SpeechSynthesis unavailable'));
      if (typeof opts.onEnd === 'function') setTimeout(() => opts.onEnd({ unsupported: true }), 0);
      return false;
    }

    stop();
    const seq = _speakSeq;

    try {
      if (global.speechSynthesis.paused) {
        try { global.speechSynthesis.resume(); } catch (_) {}
      }
      const utter = new SpeechSynthesisUtterance(clean);
      _activeUtterance = utter;

      const voices = _loadVoicesSync();
      const best = selectBestVoice(voices);
      if (best) utter.voice = best;
      utter.lang = best?.lang || 'en-IN';
      const rate = opts.rate !== undefined ? _normalizeRate(opts.rate) : _currentRate;
      utter.rate = rate;
      utter.pitch = 1.0;

      let settled = false;
      const finish = (kind, ev) => {
        if (settled || seq !== _speakSeq) return;
        settled = true;
        if (_watchdogTimer) {
          clearTimeout(_watchdogTimer);
          _watchdogTimer = null;
        }
        _activeUtterance = null;
        if (kind === 'error' && typeof opts.onError === 'function') {
          try { opts.onError(ev); } catch (_) {}
        }
        if (typeof opts.onEnd === 'function') {
          try { opts.onEnd(ev || { seq }); } catch (_) {}
        }
      };

      utter.onstart = () => {
        if (seq !== _speakSeq) return;
        if (typeof opts.onStart === 'function') {
          try { opts.onStart({ seq, voiceInfo: getVoiceInfo() }); } catch (_) {}
        }
      };
      utter.onend = (ev) => finish('end', ev);
      utter.onerror = (ev) => finish('error', ev);

      // Watchdog bảo vệ cho các Android WebView hiếm khi rớt sự kiện onend
      const estMs = Math.max(2500, Math.min(18000, Math.round((clean.length / Math.max(0.5, rate)) * 120) + 1800));
      _watchdogTimer = setTimeout(() => {
        if (settled || seq !== _speakSeq) return;
        try {
          if (!global.speechSynthesis.speaking && !global.speechSynthesis.pending) {
            finish('end', { fallbackWatchdog: true });
          } else {
            // Still speaking: schedule one final check
            _watchdogTimer = setTimeout(() => finish('end', { fallbackWatchdog: true }), 4000);
          }
        } catch (_) {
          finish('end', { fallbackWatchdog: true });
        }
      }, estMs);

      global.speechSynthesis.speak(utter);
      return true;
    } catch (err) {
      if (typeof opts.onError === 'function') opts.onError(err);
      if (typeof opts.onEnd === 'function') setTimeout(() => opts.onEnd({ error: err }), 0);
      return false;
    }
  }

  function getRate() {
    return _currentRate;
  }

  function setRate(rate) {
    _currentRate = _normalizeRate(rate);
    try { global.localStorage?.setItem(RATE_STORAGE_KEY, String(_currentRate)); } catch (_) {}
    return _currentRate;
  }

  function onVoiceChange(fn) {
    if (typeof fn !== 'function') return () => {};
    _listeners.add(fn);
    return () => _listeners.delete(fn);
  }

  initVoices();

  global.ttsService = {
    PRESET_RATES,
    initVoices,
    selectBestVoice,
    getVoiceInfo,
    updateVoiceBadges,
    onVoiceChange,
    getRate,
    setRate,
    speak,
    stop,
  };
})(typeof window !== 'undefined' ? window : globalThis);
