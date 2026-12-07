// ---------------------------------------------------------------------------
// Đính kèm hình ảnh & dán Clipboard (Ctrl + V)
// ---------------------------------------------------------------------------
function renderAttachmentSection(parentType, parentId, attachments, showDropzone = true) {
  if (!showDropzone && (!attachments || !attachments.length)) return '';
  const gallery = attachments.length
    ? `<div class="gallery">${attachments.map((a) => {
        const resolved = typeof resolveAssetUrl === 'function' ? resolveAssetUrl(a.file_path) : a.file_path;
        return `
        <div class="shot">
          <img src="${escapeHtml(resolved)}" alt="" onclick="openLightbox('${escapeHtml(resolved)}', '${escapeHtml(a.caption || parentId)}')" />
          <div class="shot-cap"><span title="${escapeHtml(a.caption || '')}">${escapeHtml(a.caption || 'ẢNH')}</span>
            <button type="button" onclick="deleteAttachment(${a.attachment_id})">Xóa</button></div>
        </div>`;
      }).join('')}</div>`
    : '';

  const dropzoneHtml = showDropzone ? `
      <div id="paste-dropzone" class="attach-bar" tabindex="0"
        ondragover="event.preventDefault(); this.classList.add('paste-zone-active')"
        ondragleave="this.classList.remove('paste-zone-active')"
        ondrop="handleDropUpload(event, '${parentType}', '${escapeHtml(parentId)}')">
        <input id="paste-caption-input" class="inp" type="text" placeholder="Ghi chú ảnh (VD: Xung kích Gate +15V / -8V)..." />
        <span class="attach-hint">Nhấn <kbd>Ctrl</kbd> + <kbd>V</kbd> để dán trực tiếp từ Clipboard hoặc kéo thả ảnh Oscilloscope / PCBA vào đây</span>
        <label class="btn btn-sm">Chọn ảnh<input type="file" accept="image/*" style="display:none" onchange="handleFileInputUpload(event, '${parentType}', '${escapeHtml(parentId)}')" /></label>
        <label class="btn btn-sm btn-camera-capture">📷 Chụp ảnh Bo mạch / Máy đo<input type="file" accept="image/*" capture="environment" style="display:none" onchange="handleFileInputUpload(event, '${parentType}', '${escapeHtml(parentId)}')" /></label>
      </div>` : '';

  return `
    <div class="sec">
      <div class="sec-head">
        <span class="sec-title">HÌNH ẢNH DẠNG SÓNG &amp; BO MẠCH (${attachments.length})</span>
      </div>
      ${dropzoneHtml}
      ${gallery}
    </div>`;
}

async function uploadImageBlob(blob, parentType, parentId, filename = 'clipboard.png') {
  const ci = document.getElementById('paste-caption-input');
  const caption = ci && ci.value.trim() ? ci.value.trim() : 'Ảnh dạng sóng / PCBA';
  const fd = new FormData();
  fd.append('file', blob, filename);
  fd.append('parent_type', parentType);
  fd.append('parent_id', parentId);
  fd.append('caption', caption);
  try {
    showToast('Đang tải ảnh lên...');
    const res = await fetch('/api/attachments/upload', { method: 'POST', body: fd });
    if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.detail || 'Upload ảnh thất bại'); }
    if (ci) ci.value = '';
    showToast('Đã đính kèm ảnh', 'success');
    await fetchBootstrap(true);
  } catch (err) { showToast(err.message, 'error'); }
}
function handleFileInputUpload(event, parentType, parentId) {
  const f = event.target.files?.[0];
  if (!f) return;
  uploadImageBlob(f, parentType, parentId, f.name);
  event.target.value = '';
}
function handleDropUpload(event, parentType, parentId) {
  event.preventDefault();
  event.currentTarget.classList.remove('paste-zone-active');
  const f = event.dataTransfer?.files?.[0];
  if (f && f.type.startsWith('image/')) uploadImageBlob(f, parentType, parentId, f.name);
  else showToast('Chỉ hỗ trợ file hình ảnh', 'error');
}
document.addEventListener('paste', (event) => {
  if (event.target?.closest?.('.rich-canvas-box, #scratchpad-canvas, #pane2-scratchpad-canvas')) return;
  if (!document.getElementById('repair-modal').classList.contains('hidden')) return;
  if (!document.getElementById('knowledge-modal').classList.contains('hidden')) return;
  if (!document.getElementById('plc-modal').classList.contains('hidden')) return;
  if (!document.getElementById('network-modal').classList.contains('hidden')) return;
  const items = event.clipboardData?.items;
  if (!items) return;
  let img = null;
  for (const it of items) { if (it.type && it.type.startsWith('image/')) { img = it.getAsFile(); break; } }
  if (!img) return;
  if (state.splitMode && state.activePane === 'secondary' && state.pane2.group === 'scratchpad') {
    event.preventDefault();
    insertPastedImageIntoPane2Scratchpad(img);
    return;
  }
  if (state.activeWorkspace && state.activeTab === 'scratchpad') {
    event.preventDefault();
    insertPastedImageIntoScratchpad(img);
    return;
  }
  if (state.activeTab === 'repairs' && state.selectedRepairId) {
    event.preventDefault();
    uploadImageBlob(img, 'repair', state.selectedRepairId, `clipboard_${Date.now()}.png`);
  } else if (state.activeTab === 'knowledge' && state.selectedKnowledgeId) {
    event.preventDefault();
    uploadImageBlob(img, 'knowledge', state.selectedKnowledgeId, `clipboard_${Date.now()}.png`);
  } else if (state.activeTab === 'plc' && state.selectedPlcId) {
    event.preventDefault();
    uploadImageBlob(img, 'plc', state.selectedPlcId, `clipboard_${Date.now()}.png`);
  } else if (state.activeTab === 'network' && state.selectedNetworkId) {
    event.preventDefault();
    uploadImageBlob(img, 'network', state.selectedNetworkId, `clipboard_${Date.now()}.png`);
  }
});
async function deleteAttachment(id) {
  if (!await uiConfirm('Xóa hình ảnh đính kèm này?')) return;
  try {
    const res = await fetch(`/api/attachments/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Không thể xóa ảnh');
    showToast('Đã xóa ảnh đính kèm', 'success');
    await fetchBootstrap(true);
  } catch (err) { showToast(err.message, 'error'); }
}
function openLightbox(src, caption) {
  const resolved = typeof resolveAssetUrl === 'function' ? resolveAssetUrl(src) : src;
  document.getElementById('lightbox-img').src = resolved || '';
  document.getElementById('lightbox-caption').textContent = caption || '';
  document.getElementById('lightbox-modal').classList.remove('hidden');
}
function closeLightbox() {
  document.getElementById('lightbox-modal').classList.add('hidden');
  document.getElementById('lightbox-img').src = '';
}

// ---------------------------------------------------------------------------
// Rich Free-Drag Image Canvas & Dynamic Custom Sections + Vở Nháp (03 Nháp)
// ---------------------------------------------------------------------------
const SECTION_STYLE_OPTIONS = [
  { value: 'info', label: 'Khung thông tin' },
  { value: 'warn', label: 'Khung nổi bật (Vàng)' },
  { value: 'code', label: 'Code / Khung Hex (Copy)' },
  { value: 'pitfall', label: 'Lưu ý / Bẫy lỗi (Cam)' },
  { value: 'qa', label: 'Hỏi đáp Why? (Xanh)' },
];

const DEFAULT_PLC_SECTIONS_NEW = [
  { title: 'BẢN CHẤT & NGUYÊN LÝ HOẠT ĐỘNG', style: 'warn', content: '', images: [] },
  { title: 'CODE MẪU (SCL / LOGIC LAD)', style: 'code', content: '', images: [] },
  { title: 'LỖI CẤU HÌNH HAY QUÊN / BẪY THƯỜNG GẶP', style: 'pitfall', content: '', images: [] },
  { title: 'CÂU HỎI PHẢN BIỆN (WHY?) & TRẢ LỜI', style: 'qa', content: '', images: [] },
];

const DEFAULT_NET_SECTIONS_NEW = [
  { title: 'SƠ ĐỒ ĐẤU NỐI VẬT LÝ (CHÂN A+/B-, CAN_H/L, DB9, 120Ω)', style: 'warn', content: '', images: [] },
  { title: 'THÔNG SỐ TRUYỀN THÔNG & PARAMETER THIẾT BỊ', style: 'info', content: '', images: [] },
  { title: 'SCRIPT TEST NHANH (PYTHON / PLC CONFIG)', style: 'code', content: '', images: [] },
  { title: 'KINH NGHIỆM BẮT LỖI MẤT KẾT NỐI · NHIỄU · TIMEOUT', style: 'pitfall', content: '', images: [] },
];

let _pendingCanvasImageCb = null;
document.getElementById('canvas-image-file-input')?.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file || !_pendingCanvasImageCb) return;
  const cb = _pendingCanvasImageCb;
  _pendingCanvasImageCb = null;
  await cb(file);
});

function pickCanvasImageFile(cb) {
  _pendingCanvasImageCb = cb;
  document.getElementById('canvas-image-file-input')?.click();
}

async function uploadCanvasImageBlob(file, nameHint = 'canvas_paste.png') {
  const fd = new FormData();
  fd.append('file', file, file.name || nameHint);
  const res = await fetch('/api/canvas-images/upload', { method: 'POST', body: fd });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(e.detail || 'Tải ảnh lên thất bại');
  }
  return res.json();
}

function syncCanvasMinHeight(boxEl, images, baseMinH) {
  if (!boxEl) return;
  let maxB = baseMinH;
  (images || []).forEach((im) => {
    const b = (Number(im.y) || 0) + (Number(im.height) || 180) + 34;
    if (b > maxB) maxB = b;
  });
  boxEl.style.minHeight = `${Math.ceil(maxB)}px`;
  const ta = boxEl.querySelector('textarea');
  if (ta) {
    const textMin = Math.max(maxB, ta.scrollHeight || baseMinH);
    ta.style.minHeight = `${Math.ceil(textMin)}px`;
  }
}

function renderFloatingCanvasLayer(boxEl, layerEl, images, baseMinH, onChanged) {
  if (!boxEl || !layerEl) return;
  syncCanvasMinHeight(boxEl, images, baseMinH);
  layerEl.innerHTML = '';

  images.forEach((img, idx) => {
    const item = document.createElement('div');
    const ix = Math.max(4, Math.round(img.x || 24));
    item.className = 'floating-img-item';
    item.style.left = `${ix}px`;
    item.style.top = `${Math.round(img.y || 24)}px`;
    item.style.width = `${Math.round(img.width || 300)}px`;
    item.style.maxWidth = `calc(100% - ${ix + 8}px)`;
    item.style.height = `${Math.round(img.height || 195)}px`;

    item.innerHTML = `
      <div class="fimg-bar" title="Nhấn giữ để kéo ảnh tới bất kỳ đâu">
        <span class="fimg-pos">⠿ ${Math.round(img.x || 0)},${Math.round(img.y || 0)}</span>
        <span class="fimg-bar-btns">
          <button type="button" title="Phóng to xem chi tiết">⛶</button>
          <button type="button" class="del" title="Xóa ảnh">×</button>
        </span>
      </div>
      <div class="fimg-body"><img src="${escapeHtml(typeof resolveAssetUrl === 'function' ? resolveAssetUrl(img.url) : img.url)}" draggable="false" alt="" /></div>
      <div class="fimg-resize" title="Kéo để chỉnh to/nhỏ"></div>`;

    const [zoomBtn, delBtn] = item.querySelectorAll('.fimg-bar-btns button');
    zoomBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      openLightbox(img.url, img.caption || `Ảnh ${idx + 1}`);
    });
    delBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      images.splice(idx, 1);
      renderFloatingCanvasLayer(boxEl, layerEl, images, baseMinH, onChanged);
      if (onChanged) onChanged();
    });

    const bodyEl = item.querySelector('.fimg-body');
    const barEl = item.querySelector('.fimg-bar');
    const posSpan = item.querySelector('.fimg-pos');

    bodyEl.addEventListener('dblclick', (ev) => {
      ev.stopPropagation();
      openLightbox(img.url, img.caption || `Ảnh ${idx + 1}`);
    });

    const startMove = (ev) => {
      if (ev.button !== 0 || ev.target.closest('button')) return;
      ev.preventDefault();
      ev.stopPropagation();
      item.classList.add('dragging');
      const startX = ev.clientX;
      const startY = ev.clientY;
      const origX = Number(img.x) || 0;
      const origY = Number(img.y) || 0;
      const boxW = boxEl.clientWidth || 700;

      const onMove = (mv) => {
        const dx = mv.clientX - startX;
        const dy = mv.clientY - startY;
        const nx = Math.max(4, Math.min(origX + dx, Math.max(40, boxW - (Number(img.width) || 120) - 6)));
        const ny = Math.max(4, origY + dy);
        img.x = Math.round(nx);
        img.y = Math.round(ny);
        item.style.left = `${img.x}px`;
        item.style.top = `${img.y}px`;
        item.style.maxWidth = `calc(100% - ${img.x + 8}px)`;
        posSpan.textContent = `⠿ ${img.x},${img.y}`;
        syncCanvasMinHeight(boxEl, images, baseMinH);
      };
      const onUp = () => {
        item.classList.remove('dragging');
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        if (onChanged) onChanged();
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    };
    barEl.addEventListener('mousedown', startMove);
    bodyEl.addEventListener('mousedown', startMove);

    const resizeHandle = item.querySelector('.fimg-resize');
    resizeHandle.addEventListener('mousedown', (ev) => {
      if (ev.button !== 0) return;
      ev.preventDefault();
      ev.stopPropagation();
      item.classList.add('dragging');
      const startX = ev.clientX;
      const startY = ev.clientY;
      const origW = Number(img.width) || 300;
      const origH = Number(img.height) || 195;
      const boxW = boxEl.clientWidth || 700;
      const maxW = Math.max(120, boxW - (Number(img.x) || 0) - 6);

      const onMove = (mv) => {
        const nw = Math.max(80, Math.min(origW + (mv.clientX - startX), maxW));
        const nh = Math.max(55, origH + (mv.clientY - startY));
        img.width = Math.round(nw);
        img.height = Math.round(nh);
        item.style.width = `${img.width}px`;
        item.style.height = `${img.height}px`;
        syncCanvasMinHeight(boxEl, images, baseMinH);
      };
      const onUp = () => {
        item.classList.remove('dragging');
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        if (onChanged) onChanged();
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });

    layerEl.appendChild(item);
  });
}

async function addCanvasImageFile(boxEl, layerEl, images, file, baseMinH, onChanged) {
  try {
    const res = await uploadCanvasImageBlob(file);
    const boxW = boxEl?.clientWidth || 680;
    const count = images.length;
    const w = Math.min(340, Math.max(180, boxW - 40));
    const h = 210;
    const x = Math.min(Math.max(16, (boxW - w - 24) - (count % 2) * 30), Math.max(16, 260 + (count % 3) * 32));
    const y = 16 + (count % 4) * 36;
    images.push({ id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, url: res.url, x: Math.max(12, x), y, width: w, height: h, caption: file.name || '' });
    renderFloatingCanvasLayer(boxEl, layerEl, images, baseMinH, onChanged);
    showToast('Đã dán ảnh — nhấn giữ kéo di chuyển tự do', 'success');
    if (onChanged) onChanged();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function addCustomSectionRow(containerId, secData = null) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const s = secData || { title: '', style: 'info', content: '', images: [] };
  const card = document.createElement('div');
  card.className = 'custom-sec-card';
  card.dataset.style = s.style || 'info';
  card._canvasImages = Array.isArray(s.images) ? s.images.map((im) => ({ ...im })) : [];

  const styleOpts = SECTION_STYLE_OPTIONS.map((o) =>
    `<option value="${o.value}" ${(s.style || 'info') === o.value ? 'selected' : ''}>${escapeHtml(o.label)}</option>`
  ).join('');

  card.innerHTML = `
    <div class="custom-sec-head">
      <input type="text" class="inp sec-title-inp" placeholder="Tự đặt tên mục (VD: Mã định danh khung truyền COB-ID)..." value="${escapeHtml(s.title || '')}" />
      <select class="sel sec-style-sel">${styleOpts}</select>
      <div class="sec-ops">
        <button type="button" class="btn btn-sm sec-img-btn" title="Chèn ảnh từ máy (hoặc nhấn Ctrl+V thẳng vào ô dưới)">+ Ảnh</button>
        <button type="button" class="btn btn-sm sec-up-btn" title="Đưa mục lên trên">↑</button>
        <button type="button" class="btn btn-sm sec-dn-btn" title="Đưa mục xuống dưới">↓</button>
        <button type="button" class="btn btn-sm btn-danger sec-del-btn">Xóa mục</button>
      </div>
    </div>
    <div class="rich-canvas-box">
      <textarea class="sec-content-inp" spellcheck="false" rows="4" placeholder="Nhập nội dung chi tiết hoặc bấm Ctrl+V để dán ảnh chụp màn hình và kéo đặt bất kỳ đâu...">${escapeHtml(s.content || '')}</textarea>
      <div class="canvas-images-layer"></div>
    </div>`;

  const boxEl = card.querySelector('.rich-canvas-box');
  const layerEl = card.querySelector('.canvas-images-layer');
  const styleSel = card.querySelector('.sec-style-sel');
  styleSel.addEventListener('change', () => { card.dataset.style = styleSel.value; });

  card.querySelector('.sec-up-btn').addEventListener('click', () => {
    const prev = card.previousElementSibling;
    if (prev) container.insertBefore(card, prev);
  });
  card.querySelector('.sec-dn-btn').addEventListener('click', () => {
    const next = card.nextElementSibling;
    if (next) container.insertBefore(next, card);
  });
  card.querySelector('.sec-del-btn').addEventListener('click', () => card.remove());
  card.querySelector('.sec-img-btn').addEventListener('click', () => {
    pickCanvasImageFile((file) => addCanvasImageFile(boxEl, layerEl, card._canvasImages, file, 150, null));
  });

  boxEl.addEventListener('paste', (ev) => {
    const items = ev.clipboardData?.items;
    if (!items) return;
    let imgFile = null;
    for (const it of items) { if (it.type && it.type.startsWith('image/')) { imgFile = it.getAsFile(); break; } }
    if (!imgFile) return;
    ev.preventDefault();
    ev.stopPropagation();
    addCanvasImageFile(boxEl, layerEl, card._canvasImages, imgFile, 150, null);
  });

  container.appendChild(card);
  renderFloatingCanvasLayer(boxEl, layerEl, card._canvasImages, 150, null);
}

function addPlcSectionRow(secData = null) { addCustomSectionRow('plc-form-sections-container', secData); }
function addNetworkSectionRow(secData = null) { addCustomSectionRow('net-form-sections-container', secData); }
function addKnowledgeSectionRow(secData = null) { addCustomSectionRow('knw-form-sections-container', secData); }

function collectCustomSections(containerId) {
  return Array.from(document.querySelectorAll(`#${containerId} .custom-sec-card`)).map((card, idx) => ({
    id: `sec-${idx + 1}`,
    title: card.querySelector('.sec-title-inp').value.trim(),
    style: card.querySelector('.sec-style-sel').value,
    content: card.querySelector('.sec-content-inp').value.trimEnd(),
    images: (card._canvasImages || []).map((im) => ({
      id: im.id || '', url: im.url, x: Number(im.x) || 0, y: Number(im.y) || 0,
      width: Number(im.width) || 280, height: Number(im.height) || 180, caption: im.caption || '',
    })),
  })).filter((s) => s.title || s.content.trim() || s.images.length);
}

let _inlineSecSaveTimer = null;

function _cloneSectionsList(list) {
  return (list || []).map((s, idx) => {
    const obj = {
      id: s.id || `sec-${idx + 1}`,
      title: s.title || '',
      style: s.style || 'info',
      content: s.content || '',
      images: Array.isArray(s.images) ? s.images.map((im) => ({ ...im })) : [],
    };
    if (s.title_en) obj.title_en = String(s.title_en);
    if (s.content_en) obj.content_en = String(s.content_en);
    return obj;
  });
}

function _getEditableSectionsForRecord(kind, rec) {
  if (!rec) return [];
  if (Array.isArray(rec.custom_sections_json) && rec.custom_sections_json.length) {
    return _cloneSectionsList(rec.custom_sections_json);
  }
  if (kind === 'plc') {
    const out = [];
    if (rec.core_summary) out.push({ id: 'sec-1', title: 'BẢN CHẤT & NGUYÊN LÝ HOẠT ĐỘNG', style: 'warn', content: rec.core_summary, images: [] });
    if (rec.code_snippet) out.push({ id: 'sec-2', title: 'CODE MẪU (SCL / LOGIC LAD)', style: 'code', content: rec.code_snippet, images: [] });
    if (rec.common_pitfalls) out.push({ id: 'sec-3', title: 'LỖI CẤU HÌNH HAY QUÊN / BẪY THƯỜNG GẶP', style: 'pitfall', content: rec.common_pitfalls, images: [] });
    if (rec.interview_qa) out.push({ id: 'sec-4', title: 'CÂU HỎI PHẢN BIỆN (WHY?) & TRẢ LỜI', style: 'qa', content: rec.interview_qa, images: [] });
    return out;
  }
  if (kind === 'network') {
    const out = [];
    if (rec.physical_wiring) out.push({ id: 'sec-1', title: 'ĐẤU NỐI VẬT LÝ · CHÂN CÁP · ĐIỆN TRỞ 120Ω', style: 'warn', content: rec.physical_wiring, images: [] });
    if (rec.comm_settings) out.push({ id: 'sec-2', title: 'THÔNG SỐ TRUYỀN THÔNG & PARAMETER BIẾN TẦN', style: 'info', content: rec.comm_settings, images: [] });
    if (rec.test_script_code) out.push({ id: 'sec-3', title: 'SCRIPT TEST NHANH (PYTHON / PLC CONFIG)', style: 'code', content: rec.test_script_code, images: [] });
    if (rec.troubleshooting_tips) out.push({ id: 'sec-4', title: 'KINH NGHIỆM BẮT LỖI TRUYỀN THÔNG (MẤT KẾT NỐI · NHIỄU · TIMEOUT)', style: 'pitfall', content: rec.troubleshooting_tips, images: [] });
    return out;
  }
  return [];
}

function _replaceRecordInState(kind, saved) {
  if (!saved || !saved.id) return;
  const map = { plc: 'plcNotes', network: 'networkNotes', knowledge: 'knowledgeItems' };
  const arrName = map[kind];
  if (!arrName) return;
  const idx = state[arrName].findIndex((x) => x.id === saved.id);
  if (idx >= 0) state[arrName][idx] = saved;
  syncPrimaryEditorTab();
}

function _rerenderInlineHost(kind, id, pane, skipSamePane = false) {
  const paneIdMap = { plc: 'plc-detail', network: 'network-detail', knowledge: 'knowledge-detail' };
  const detailEl = paneIdMap[kind] ? document.getElementById(paneIdMap[kind]) : null;
  const savedScroll = detailEl ? detailEl.scrollTop : 0;

  if (!(skipSamePane && pane === 'primary')) {
    if (kind === 'plc' && state.selectedPlcId === id) {
      const filtered = getFilteredPlcNotes();
      const idx = Math.max(0, filtered.findIndex((p) => p.id === id));
      if (filtered[idx]) renderPlcDetail(filtered[idx], idx, filtered.length);
    } else if (kind === 'network' && state.selectedNetworkId === id) {
      const filtered = getFilteredNetworkNotes();
      const idx = Math.max(0, filtered.findIndex((n) => n.id === id));
      if (filtered[idx]) renderNetworkDetail(filtered[idx], idx, filtered.length);
    } else if (kind === 'knowledge' && state.selectedKnowledgeId === id) {
      const filtered = getFilteredKnowledgeItems();
      const idx = Math.max(0, filtered.findIndex((k) => k.id === id));
      if (filtered[idx]) renderKnowledgeDetail(filtered[idx], idx, filtered.length);
    }
    if (detailEl) detailEl.scrollTop = savedScroll;
  }
  if (!(skipSamePane && pane === 'secondary')) {
    if (state.splitMode && state.pane2?.group === kind && state.pane2?.id === id) {
      const p2El = document.getElementById('pane2-content');
      const p2Scroll = p2El ? p2El.scrollTop : 0;
      renderPane2();
      if (p2El) p2El.scrollTop = p2Scroll;
    }
  }
}

function _buildMergedInlineSections(ed) {
  const rec = _findRecordByKindId(ed.kind, ed.id);
  const currentList = _getEditableSectionsForRecord(ed.kind, rec);
  const out = _cloneSectionsList(currentList);
  const cleanDraft = {
    id: ed.draft.id || `sec-${ed.idx + 1}`,
    title: (ed.draft.title || '').trim(),
    style: ed.draft.style || 'info',
    content: (ed.draft.content || '').trimEnd(),
    images: Array.isArray(ed.draft.images) ? ed.draft.images.map((im) => ({
      id: im.id || '', url: im.url, x: Number(im.x) || 0, y: Number(im.y) || 0,
      width: Number(im.width) || 280, height: Number(im.height) || 180, caption: im.caption || '',
    })) : [],
  };
  const titleEn = String(ed.draft.title_en || '').trim();
  const contentEn = String(ed.draft.content_en || '').trimEnd();
  if (titleEn) cleanDraft.title_en = titleEn;
  if (contentEn) cleanDraft.content_en = contentEn;
  if (ed.idx >= out.length) out.push(cleanDraft);
  else out[ed.idx] = cleanDraft;
  return out;
}

async function _patchSectionsApi(kind, id, sectionsList) {
  const res = await fetch(`/api/sections/${encodeURIComponent(kind)}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ custom_sections_json: sectionsList }),
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(e.detail || 'Lưu mục nội dung thất bại');
  }
  const saved = await res.json();
  _replaceRecordInState(kind, saved);
  return saved;
}

async function saveInlineSectionNow(showNotify = false) {
  clearTimeout(_inlineSecSaveTimer);
  const ed = state.inlineSectionEdit;
  if (!ed || ed.saving) return;
  const isEnUi = state.appLang === 'en';
  const stEl = document.getElementById('inline-save-status');
  const box = document.getElementById('inline-sec-editor-box');
  if (box) {
    const tVal = box.querySelector('.sec-title-inp')?.value || '';
    const sVal = box.querySelector('.sec-style-sel')?.value || 'info';
    const cVal = box.querySelector('.sec-content-inp')?.value || '';
    ed.draft.style = sVal;
    if (ed.editLang === 'en') {
      ed.draft.title_en = tVal;
      ed.draft.content_en = cVal;
      if (ed.isNew && !String(ed.draft.title || '').trim()) ed.draft.title = tVal;
      if (ed.isNew && !String(ed.draft.content || '').trim()) ed.draft.content = cVal;
    } else {
      ed.draft.title = tVal;
      ed.draft.content = cVal;
    }
  }
  const merged = _buildMergedInlineSections(ed);
  const hasAnyText = Boolean(
    String(ed.draft.title || '').trim()
    || String(ed.draft.content || '').trim()
    || String(ed.draft.title_en || '').trim()
    || String(ed.draft.content_en || '').trim()
    || (ed.draft.images || []).length
  );
  if (ed.isNew && !hasAnyText) {
    ed.dirty = false;
    if (stEl) { stEl.textContent = isEnUi ? 'TYPE TO SAVE' : 'NHẬP NỘI DUNG ĐỂ LƯU'; stEl.style.color = 'var(--text-3)'; }
    return;
  }
  ed.saving = true;
  if (stEl) { stEl.textContent = isEnUi ? '⏳ Saving...' : '⏳ Đang lưu...'; stEl.style.color = 'var(--amber)'; }
  try {
    const saved = await _patchSectionsApi(ed.kind, ed.id, merged);
    ed.dirty = false;
    ed.mutated = true;
    ed.isNew = false;
    const savedCount = (saved.custom_sections_json || []).length;
    if (ed.idx >= savedCount && savedCount > 0) ed.idx = savedCount - 1;
    if (stEl) { stEl.textContent = isEnUi ? '✓ Saved' : '✓ Đã lưu'; stEl.style.color = 'var(--green)'; }
    _rerenderInlineHost(ed.kind, ed.id, ed.pane, true);
    if (showNotify) showToast(isEnUi ? 'Section saved' : 'Đã lưu mục nội dung', 'success');
  } catch (err) {
    if (stEl) { stEl.textContent = isEnUi ? 'Save error' : 'Lỗi lưu'; stEl.style.color = 'var(--red)'; }
    if (showNotify) showToast(err.message, 'error');
  } finally {
    ed.saving = false;
  }
}

async function _flushInlineSectionOnLeave(rerender = false) {
  clearTimeout(_inlineSecSaveTimer);
  const ed = state.inlineSectionEdit;
  if (!ed) return;
  const box = document.getElementById('inline-sec-editor-box');
  if (box) {
    const tVal = box.querySelector('.sec-title-inp')?.value || '';
    const sVal = box.querySelector('.sec-style-sel')?.value || 'info';
    const cVal = box.querySelector('.sec-content-inp')?.value || '';
    const curTitle = ed.editLang === 'en' ? (ed.draft.title_en || '') : (ed.draft.title || '');
    const curContent = ed.editLang === 'en' ? (ed.draft.content_en || '') : (ed.draft.content || '');
    if (tVal !== curTitle || sVal !== ed.draft.style || cVal !== curContent) {
      ed.draft.style = sVal;
      if (ed.editLang === 'en') {
        ed.draft.title_en = tVal;
        ed.draft.content_en = cVal;
        if (ed.isNew && !String(ed.draft.title || '').trim()) ed.draft.title = tVal;
        if (ed.isNew && !String(ed.draft.content || '').trim()) ed.draft.content = cVal;
      } else {
        ed.draft.title = tVal;
        ed.draft.content = cVal;
      }
      ed.dirty = true;
    }
  }
  const hasPayload = Boolean(
    String(ed.draft.title || '').trim()
    || String(ed.draft.content || '').trim()
    || String(ed.draft.title_en || '').trim()
    || String(ed.draft.content_en || '').trim()
    || (ed.draft.images || []).length
  );
  const merged = (ed.dirty && !(ed.isNew && !hasPayload)) ? _buildMergedInlineSections(ed) : null;
  if (merged) {
    const rec = _findRecordByKindId(ed.kind, ed.id);
    if (rec) _replaceRecordInState(ed.kind, { ...rec, custom_sections_json: merged });
  }
  const { kind, id, pane } = ed;
  state.inlineSectionEdit = null;
  if (rerender) _rerenderInlineHost(kind, id, pane, false);
  if (merged) {
    try {
      await _patchSectionsApi(kind, id, merged);
    } catch (err) {
      console.error(err);
    }
  }
}

function canTriggerInlineEdit(event) {
  if (!event) return true;
  if (event.target && event.target.closest(
    'button, a, input, textarea, select, .itag, .en-term-hl, .study-word, .vocab-hl, [data-copy], .code-copy-btn, .sec-inline-edit-btn, .sec-bilingual-btn, .detail-floating-img, .bilingual-sec-wrap, .rep-inline-editor, #inline-sec-editor-box, .uni-inline-editor, .uni-inline-bar'
  )) {
    return false;
  }
  const codeAncestor = event.target?.closest?.('code');
  if (codeAncestor && (codeAncestor.dataset.copy !== undefined || codeAncestor.querySelector('button, .copy-btn'))) {
    return false;
  }
  const sel = typeof window.getSelection === 'function' ? window.getSelection() : null;
  if (sel && sel.toString().trim().length > 0) return false;
  return true;
}

function onCustomSectionClickEdit(event, kind, id, idx, pane = 'primary', focusTarget = 'content') {
  if (!canTriggerInlineEdit(event)) return;
  openInlineSectionEditor(kind, id, idx, pane, focusTarget, event);
}

let _inlineSecOutsideBound = false;
function _ensureInlineSectionOutsideClickBinding() {
  if (_inlineSecOutsideBound) return;
  _inlineSecOutsideBound = true;
  document.addEventListener('mousedown', (ev) => {
    const ed = state.inlineSectionEdit;
    if (!ed || ed.saving) return;
    const t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest('#inline-sec-editor-box, .overlay:not(.hidden), #ctx-menu, #en-selection-popover, #toast-container')) return;
    if (t.id === 'canvas-image-file-input') return;
    if (t.closest('[data-inline-sec-trigger="1"], [data-uni-edit="1"], [data-cc-field], .rep-editable')) return;
    finishInlineSectionEdit(true);
  });
}

async function openInlineSectionEditor(kind, id, idx, pane = 'primary', focusTarget = 'content', triggerEv = null) {
  if (typeof flushUniFieldEdit === 'function' && state.uniInlineEdit) {
    await flushUniFieldEdit();
  }
  if (state.inlineSectionEdit) {
    const cur = state.inlineSectionEdit;
    if (cur.kind === kind && cur.id === id && cur.idx === idx && cur.pane === pane) return;
    await _flushInlineSectionOnLeave(false);
  }
  const rec = _findRecordByKindId(kind, id);
  if (!rec) return;
  const secs = _getEditableSectionsForRecord(kind, rec);
  if (idx < 0 || idx >= secs.length) return;
  _ensureInlineSectionOutsideClickBinding();

  const draftCopy = _cloneSectionsList([secs[idx]])[0];
  const isEnUi = state.appLang === 'en';
  if (isEnUi) {
    const paneSel = pane === 'secondary' ? '#pane2-content' : `#${kind}-detail`;
    const secEl = triggerEv?.currentTarget?.closest?.('.sec')
      || document.querySelector(`${paneSel} .sec[data-sec-idx="${idx}"]`);
    if (!draftCopy.title_en && secEl) {
      const domT = secEl.querySelector('.sec-title-row > span:first-child, .code-head > span:first-child')?.textContent?.trim() || '';
      if (domT) draftCopy.title_en = domT;
    }
    if (!draftCopy.content_en && secEl) {
      const cNode = secEl.querySelector('.detail-canvas-text, .code-pre');
      if (cNode && !cNode.querySelector('.inline-empty-prompt, .none')) {
        const domC = (cNode.innerText || cNode.textContent || '').trimEnd();
        if (domC) draftCopy.content_en = domC;
      }
    }
  }

  state.inlineSectionEdit = {
    kind,
    id,
    pane,
    idx,
    origSections: _cloneSectionsList(secs),
    draft: draftCopy,
    editLang: isEnUi ? 'en' : 'vi',
    isNew: false,
    dirty: false,
    mutated: false,
    saving: false,
    focusTarget: focusTarget || 'content',
  };
  _rerenderInlineHost(kind, id, pane, false);
}

async function addInlineNewSection(kind, id, pane = 'primary') {
  if (typeof flushUniFieldEdit === 'function' && state.uniInlineEdit) {
    await flushUniFieldEdit();
  }
  if (state.inlineSectionEdit) {
    await _flushInlineSectionOnLeave(false);
  }
  const rec = _findRecordByKindId(kind, id);
  if (!rec) return;
  const secs = _getEditableSectionsForRecord(kind, rec);
  _ensureInlineSectionOutsideClickBinding();
  const isEnUi = state.appLang === 'en';
  const newDraft = { id: `sec-${secs.length + 1}`, title: '', style: 'info', content: '', title_en: '', content_en: '', images: [] };
  state.inlineSectionEdit = {
    kind,
    id,
    pane,
    idx: secs.length,
    origSections: _cloneSectionsList(secs),
    draft: newDraft,
    editLang: isEnUi ? 'en' : 'vi',
    isNew: true,
    dirty: false,
    mutated: false,
    saving: false,
    focusTarget: 'title',
  };
  _rerenderInlineHost(kind, id, pane, false);
}

function toggleInlineSectionEditLang() {
  const ed = state.inlineSectionEdit;
  if (!ed) return;
  const box = document.getElementById('inline-sec-editor-box');
  if (box) {
    const tVal = box.querySelector('.sec-title-inp')?.value || '';
    const sVal = box.querySelector('.sec-style-sel')?.value || 'info';
    const cVal = box.querySelector('.sec-content-inp')?.value || '';
    ed.draft.style = sVal;
    if (ed.editLang === 'en') {
      ed.draft.title_en = tVal;
      ed.draft.content_en = cVal;
    } else {
      ed.draft.title = tVal;
      ed.draft.content = cVal;
    }
  }
  ed.editLang = ed.editLang === 'en' ? 'vi' : 'en';
  ed.focusTarget = 'content';
  _rerenderInlineHost(ed.kind, ed.id, ed.pane, false);
}

async function finishInlineSectionEdit(silent = false) {
  clearTimeout(_inlineSecSaveTimer);
  const ed = state.inlineSectionEdit;
  if (!ed) return;
  const box = document.getElementById('inline-sec-editor-box');
  if (box) {
    const tVal = box.querySelector('.sec-title-inp')?.value || '';
    const sVal = box.querySelector('.sec-style-sel')?.value || 'info';
    const cVal = box.querySelector('.sec-content-inp')?.value || '';
    ed.draft.style = sVal;
    if (ed.editLang === 'en') {
      ed.draft.title_en = tVal;
      ed.draft.content_en = cVal;
      if (ed.isNew && !String(ed.draft.title || '').trim()) ed.draft.title = tVal;
      if (ed.isNew && !String(ed.draft.content || '').trim()) ed.draft.content = cVal;
    } else {
      ed.draft.title = tVal;
      ed.draft.content = cVal;
    }
  }
  const hasAny = Boolean(
    String(ed.draft.title || '').trim()
    || String(ed.draft.content || '').trim()
    || String(ed.draft.title_en || '').trim()
    || String(ed.draft.content_en || '').trim()
    || (ed.draft.images || []).length
  );
  if (ed.dirty || hasAny) {
    await saveInlineSectionNow(false);
  }
  const { kind, id, pane } = ed;
  state.inlineSectionEdit = null;
  _rerenderInlineHost(kind, id, pane, false);
  if (!silent) showToast(state.appLang === 'en' ? 'Section saved' : 'Đã lưu & hoàn tất chỉnh sửa mục', 'success');
}

async function cancelInlineSectionEdit() {
  clearTimeout(_inlineSecSaveTimer);
  const ed = state.inlineSectionEdit;
  if (!ed) return;
  const { kind, id, pane, mutated, origSections } = ed;
  state.inlineSectionEdit = null;
  if (mutated) {
    try {
      await _patchSectionsApi(kind, id, origSections);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
  _rerenderInlineHost(kind, id, pane, false);
}

async function moveInlineSection(delta) {
  const ed = state.inlineSectionEdit;
  if (!ed) return;
  clearTimeout(_inlineSecSaveTimer);
  if (ed.dirty) await saveInlineSectionNow(false);
  const rec = _findRecordByKindId(ed.kind, ed.id);
  const secs = _getEditableSectionsForRecord(ed.kind, rec);
  const targetIdx = ed.idx + delta;
  if (ed.isNew || targetIdx < 0 || targetIdx >= secs.length) return;
  const tmp = secs[ed.idx];
  secs[ed.idx] = secs[targetIdx];
  secs[targetIdx] = tmp;
  try {
    await _patchSectionsApi(ed.kind, ed.id, secs);
    ed.idx = targetIdx;
    ed.origSections = _cloneSectionsList(secs);
    ed.draft = _cloneSectionsList([secs[targetIdx]])[0];
    ed.mutated = true;
    _rerenderInlineHost(ed.kind, ed.id, ed.pane, false);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteInlineSection() {
  const ed = state.inlineSectionEdit;
  if (!ed) return;
  clearTimeout(_inlineSecSaveTimer);
  const hasContent = Boolean((ed.draft.content || '').trim() || (ed.draft.images || []).length);
  if (hasContent && !await uiConfirm(`Xóa mục "${ed.draft.title || 'này'}"?`)) return;
  const { kind, id, pane, isNew, idx } = ed;
  if (isNew) {
    state.inlineSectionEdit = null;
    _rerenderInlineHost(kind, id, pane, false);
    return;
  }
  const rec = _findRecordByKindId(kind, id);
  const secs = _getEditableSectionsForRecord(kind, rec);
  secs.splice(idx, 1);
  try {
    await _patchSectionsApi(kind, id, secs);
    state.inlineSectionEdit = null;
    _rerenderInlineHost(kind, id, pane, false);
    showToast('Đã xóa mục khỏi bài', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function _hydrateInlineSectionEditor(rootEl) {
  if (!rootEl) return;
  const box = rootEl.querySelector('#inline-sec-editor-box');
  const ed = state.inlineSectionEdit;
  if (!box || !ed) return;

  const titleInp = box.querySelector('.sec-title-inp');
  const styleSel = box.querySelector('.sec-style-sel');
  const contentTa = box.querySelector('.sec-content-inp');
  const canvasBox = box.querySelector('.rich-canvas-box');
  const layerEl = box.querySelector('.canvas-images-layer');
  const imgBtn = box.querySelector('.sec-img-btn');
  const stEl = box.querySelector('#inline-save-status');

  const markDirty = () => {
    ed.draft.style = styleSel.value;
    if (ed.editLang === 'en') {
      ed.draft.title_en = titleInp.value;
      ed.draft.content_en = contentTa.value;
      if (ed.isNew && !String(ed.draft.title || '').trim()) ed.draft.title = titleInp.value;
      if (ed.isNew && !String(ed.draft.content || '').trim()) ed.draft.content = contentTa.value;
    } else {
      ed.draft.title = titleInp.value;
      ed.draft.content = contentTa.value;
    }
    ed.dirty = true;
    if (stEl) { stEl.textContent = state.appLang === 'en' ? 'TYPING...' : 'ĐANG GÕ...'; stEl.style.color = 'var(--amber)'; }
    clearTimeout(_inlineSecSaveTimer);
    _inlineSecSaveTimer = setTimeout(() => saveInlineSectionNow(false), 650);
  };

  const autoResizeSecTa = () => {
    if (!contentTa) return;
    contentTa.style.height = 'auto';
    contentTa.style.height = `${Math.max(120, contentTa.scrollHeight + 6)}px`;
  };
  autoResizeSecTa();
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(autoResizeSecTa);

  titleInp.addEventListener('input', markDirty);
  titleInp.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      cancelInlineSectionEdit();
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      finishInlineSectionEdit(true);
    } else if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      saveInlineSectionNow(true);
    }
  });
  styleSel.addEventListener('change', () => {
    box.dataset.style = styleSel.value;
    ed.draft.style = styleSel.value;
    ed.dirty = true;
    saveInlineSectionNow(false);
  });
  contentTa.addEventListener('input', () => {
    autoResizeSecTa();
    markDirty();
  });
  contentTa.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      cancelInlineSectionEdit();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      finishInlineSectionEdit(true);
    } else if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      saveInlineSectionNow(true);
    }
  });

  const onImagesChanged = () => {
    ed.dirty = true;
    saveInlineSectionNow(false);
  };

  imgBtn?.addEventListener('click', () => {
    pickCanvasImageFile((file) => addCanvasImageFile(canvasBox, layerEl, ed.draft.images, file, 165, onImagesChanged));
  });

  canvasBox.addEventListener('paste', (ev) => {
    const items = ev.clipboardData?.items;
    if (!items) return;
    let imgFile = null;
    for (const it of items) { if (it.type && it.type.startsWith('image/')) { imgFile = it.getAsFile(); break; } }
    if (!imgFile) return;
    ev.preventDefault();
    ev.stopPropagation();
    addCanvasImageFile(canvasBox, layerEl, ed.draft.images, imgFile, 165, onImagesChanged);
  });

  renderFloatingCanvasLayer(canvasBox, layerEl, ed.draft.images, 165, onImagesChanged);

  if (ed.focusTarget) {
    const targetEl = ed.focusTarget === 'title' ? titleInp : contentTa;
    ed.focusTarget = null;
    setTimeout(() => {
      targetEl.focus();
      if (targetEl === contentTa) {
        const len = contentTa.value.length;
        contentTa.setSelectionRange(len, len);
      }
    }, 10);
  }
}

function renderCustomSectionsHtml(sections = [], prefixKey = 'sec', highlightTags = [], inlineOpts = null) {
  const ed = state.inlineSectionEdit;
  const renderList = [...(sections || [])];
  const hasDraftNew = Boolean(inlineOpts && ed && ed.kind === inlineOpts.kind && ed.id === inlineOpts.id && ed.pane === inlineOpts.pane && ed.idx >= renderList.length);
  if (hasDraftNew) renderList.push(ed.draft);
  const isEnUi = typeof state !== 'undefined' && state.appLang === 'en';

  const fmt = (txt) => highlightTagsHtml(txt, highlightTags || [], []);

  const cardsHtml = renderList.map((s, idx) => {
    const isEditingHere = Boolean(inlineOpts && ed && ed.kind === inlineOpts.kind && ed.id === inlineOpts.id && ed.pane === inlineOpts.pane && ed.idx === idx);
    if (isEditingHere) {
      const styleOpts = SECTION_STYLE_OPTIONS.map((o) =>
        `<option value="${o.value}" ${(ed.draft.style || 'info') === o.value ? 'selected' : ''}>${escapeHtml(o.label)}</option>`
      ).join('');
      const editIsEn = ed.editLang === 'en';
      const titleVal = editIsEn ? (ed.draft.title_en ?? ed.draft.title ?? '') : (ed.draft.title ?? '');
      const contentVal = editIsEn ? (ed.draft.content_en ?? ed.draft.content ?? '') : (ed.draft.content ?? '');
      const hasAnyTxt = Boolean(String(titleVal).trim() || String(contentVal).trim() || (ed.draft.images || []).length);
      const stText = ed.saving
        ? (isEnUi ? '⏳ Saving...' : '⏳ ĐANG LƯU...')
        : (ed.dirty
          ? (isEnUi ? 'UNSAVED' : 'CHƯA LƯU')
          : (ed.isNew && !hasAnyTxt ? (isEnUi ? 'TYPE TO SAVE' : 'NHẬP NỘI DUNG ĐỂ LƯU') : (isEnUi ? '✓ Saved' : '✓ Đã lưu')));
      const langPillLabel = isEnUi
        ? (editIsEn ? '🇬🇧 Editing EN · Switch to VI' : '🇻🇳 Editing VI · Switch to EN')
        : (editIsEn ? '🇬🇧 Đang sửa bản EN · Sửa bản gốc VI' : '🇻🇳 Đang sửa bản VI · Sửa bản EN');
      const langPillHtml = (isEnUi || ed.draft.title_en || ed.draft.content_en)
        ? `<button type="button" class="btn btn-sm inline-lang-btn ${editIsEn ? 'is-en' : 'is-vi'}" data-no-i18n="1" onclick="toggleInlineSectionEditLang()" title="${isEnUi ? (editIsEn ? 'Switch to edit Vietnamese original' : 'Switch to edit English version') : (editIsEn ? 'Chuyển sang sửa bản gốc Tiếng Việt' : 'Bấm để chuyển sang sửa bản Tiếng Anh')}">${langPillLabel}</button>`
        : '';
      return `
        <div class="sec inline-sec-editor" id="inline-sec-editor-box" data-no-i18n="1" data-sec-idx="${idx}" data-style="${escapeHtml(ed.draft.style || 'info')}">
          <div class="custom-sec-head">
            <input type="text" class="inp sec-title-inp" spellcheck="false" placeholder="${editIsEn ? 'Section title (EN)...' : 'Tên mục (VD: CÁC BƯỚC XỬ LÝ VẤN ĐỀ, CODE SCL...)'}" value="${escapeHtml(titleVal)}" />
            <select class="sel sec-style-sel">${styleOpts}</select>
            <div class="sec-ops">
              <button type="button" class="btn btn-sm sec-img-btn" title="Chèn ảnh từ máy hoặc nhấn Ctrl+V vào khung dưới">+ Ảnh</button>
              <button type="button" class="btn btn-sm" onclick="moveInlineSection(-1)" ${ed.isNew || idx === 0 ? 'disabled' : ''} title="Đưa mục lên trên">↑</button>
              <button type="button" class="btn btn-sm" onclick="moveInlineSection(1)" ${ed.isNew || idx >= renderList.length - 1 ? 'disabled' : ''} title="Đưa mục xuống dưới">↓</button>
              <button type="button" class="btn btn-sm btn-danger" onclick="deleteInlineSection()">Xóa mục</button>
            </div>
          </div>
          <div class="rich-canvas-box inline-canvas-box">
            <textarea id="inline-sec-textarea" class="sec-content-inp" spellcheck="false" rows="6" placeholder="${editIsEn ? 'Edit English content (Ctrl+Enter save, Esc cancel)...' : 'Gõ nội dung xử lý, bước làm hoặc bấm Ctrl+V dán ảnh chụp màn hình và kéo thả tự do...'}">${escapeHtml(contentVal)}</textarea>
            <div class="canvas-images-layer"></div>
          </div>
          <div class="inline-sec-foot">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              ${langPillHtml}
              <span class="mono" style="font-size:11.5px;color:var(--text-3);">${isEnUi ? 'Ctrl+Enter save · Esc cancel' : 'Ctrl+V dán ảnh · Ctrl+Enter lưu · Esc hủy'}</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span id="inline-save-status" class="inline-save-status">${stText}</span>
              <button type="button" class="btn btn-sm" onclick="cancelInlineSectionEdit()">${isEnUi ? '↩ Cancel (Esc)' : '↩ Hủy (Esc)'}</button>
              <button type="button" class="btn btn-sm btn-primary" onclick="finishInlineSectionEdit(true)">${isEnUi ? '✓ Save (Ctrl+Enter)' : '✓ Lưu (Ctrl+Enter)'}</button>
            </div>
          </div>
        </div>`;
    }

    const style = s.style || 'info';
    const hasCustomTitleEn = Boolean(isEnUi && String(s.title_en || '').trim());
    const hasCustomContentEn = Boolean(isEnUi && String(s.content_en || '').trim());
    const title = hasCustomTitleEn ? String(s.title_en).trim() : (s.title || `${isEnUi ? 'SECTION' : 'MỤC'} ${pad2(idx + 1)}`);
    const rawContent = hasCustomContentEn ? String(s.content_en) : String(s.content || '');
    const content = style === 'code' ? rawContent.replace(/^\n+|\n+$/g, '') : rawContent.trim();
    const imgs = s.images || [];
    const secKey = `${prefixKey}:${idx}`;
    sectionRawTextMap[secKey] = {
      secKey,
      title: s.title || title,
      content: String(s.content || rawContent).trim(),
      style,
      recordId: inlineOpts?.id || '',
      kind: inlineOpts?.kind || '',
    };
    const showBiCtl = !String(prefixKey || '').startsWith('fc-');
    const biOn = Boolean(showBiCtl && state.bilingualSections?.[secKey]?.open);
    const biBtnHtml = showBiCtl
      ? `<button type="button" class="btn btn-sm sec-bilingual-btn ${biOn ? 'split-on' : ''}" data-bi-key="${escapeHtml(secKey)}" data-no-i18n="1" onclick="event.stopPropagation(); toggleSectionBilingual('${escapeHtml(secKey)}')" title="${isEnUi ? 'Toggle Vietnamese ⇄ English bilingual panel' : 'Đối chiếu Song ngữ Việt ⇄ Anh cho khối này'}">${isEnUi ? '🇬🇧 Bilingual' : '🇬🇧 Song ngữ'}</button>`
      : '';
    const editSecBtnHtml = inlineOpts
      ? `<button type="button" class="btn btn-sm sec-inline-edit-btn" data-no-i18n="1" onclick="event.stopPropagation(); openInlineSectionEditor('${escapeHtml(inlineOpts.kind)}', '${escapeHtml(inlineOpts.id)}', ${idx}, '${escapeHtml(inlineOpts.pane)}', 'content', event)" title="${isEnUi ? 'Edit this block' : 'Chỉnh sửa khối nội dung này'}">${isEnUi ? '✎ Edit' : '✎ Sửa'}</button>`
      : '';
    const biPanelHtml = showBiCtl
      ? `<div id="bilingual-box-${escapeHtml(secKey)}" class="bilingual-sec-wrap ${biOn ? '' : 'hidden'}">${biOn && typeof renderCachedBilingualSectionHtml === 'function' ? renderCachedBilingualSectionHtml(secKey) : ''}</div>`
      : '';

    const minH = imgs.length ? Math.max(90, ...imgs.map((im) => (Number(im.y) || 0) + (Number(im.height) || 180) + 16)) : 0;
    const imgsHtml = imgs.map((im) => {
      const ix = Math.max(0, Math.round(im.x || 0));
      const resolvedUrl = typeof resolveAssetUrl === 'function' ? resolveAssetUrl(im.url) : im.url;
      return `<div class="detail-floating-img" style="left:${ix}px; top:${Math.round(im.y || 0)}px; width:${Math.round(im.width || 280)}px; max-width:calc(100% - ${ix + 8}px); height:${Math.round(im.height || 180)}px;" onclick="openLightbox('${escapeHtml(resolvedUrl)}', '${escapeHtml(title)}')"><img src="${escapeHtml(resolvedUrl)}" alt="${escapeHtml(title)}" /></div>`;
    }).join('');

    const titleTriggerCall = inlineOpts
      ? `onCustomSectionClickEdit(event, '${escapeHtml(inlineOpts.kind)}', '${escapeHtml(inlineOpts.id)}', ${idx}, '${escapeHtml(inlineOpts.pane)}', 'title')"`
      : '';
    const contentTriggerCall = inlineOpts
      ? `onCustomSectionClickEdit(event, '${escapeHtml(inlineOpts.kind)}', '${escapeHtml(inlineOpts.id)}', ${idx}, '${escapeHtml(inlineOpts.pane)}', 'content')"`
      : '';
    const customTitleAttr = hasCustomTitleEn ? 'data-has-custom-en="1" data-no-i18n="1"' : '';
    const customContentAttr = hasCustomContentEn ? 'data-has-custom-en="1" data-no-i18n="1"' : '';
    const titleAttrs = inlineOpts
      ? `class="uni-editable-title" data-inline-sec-trigger="1" ${customTitleAttr} onclick="${titleTriggerCall}"`
      : customTitleAttr;
    const headOpsHtml = (editSecBtnHtml || biBtnHtml)
      ? `<div class="sec-head-ops" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">${editSecBtnHtml}${biBtnHtml}</div>`
      : '';

    const emptyHtml = inlineOpts
      ? `<div class="inline-empty-prompt">${isEnUi ? '+ Empty section — click here to write or paste image (Ctrl+V)...' : '+ Mục này đang trống — chạm vào đây để viết hoặc dán ảnh (Ctrl+V) ngay...'}</div>`
      : `<span style="color:var(--text-3);">${isEnUi ? '— Empty —' : '— Trống —'}</span>`;

    const boxAttrs = inlineOpts
      ? `class="detail-canvas-box uni-editable-block" data-inline-sec-trigger="1" onclick="${contentTriggerCall}"`
      : `class="detail-canvas-box"`;

    const innerBox = `<div ${boxAttrs}${minH ? ` style="min-height:${Math.ceil(minH)}px;"` : ''}><div class="detail-canvas-text" ${customContentAttr}>${content ? fmt(content) : (imgs.length ? '' : emptyHtml)}</div>${imgsHtml}</div>${biPanelHtml}`;

    if (style === 'code') {
      const bufKey = `${prefixKey}:${idx}`;
      codeBufferMap[bufKey] = content;
      return `
        <div class="sec" data-sec-idx="${idx}">
          <div class="code-box">
            <div class="code-head">
              <span style="color:var(--amber);font-weight:700;" ${titleAttrs}>${escapeHtml(title)}</span>
              <div class="sec-head-ops" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm code-copy-btn" onclick="event.stopPropagation(); copyCodeBlock(this, '${escapeHtml(bufKey)}')">Copy</button>
                ${editSecBtnHtml}
                ${biBtnHtml}
              </div>
            </div>
            <div ${boxAttrs} ${minH ? `style="min-height:${Math.ceil(minH)}px;"` : ''}>
              ${content ? `<pre class="code-pre" ${customContentAttr}>${escapeHtml(content)}</pre>` : (imgs.length ? '' : `<div style="padding:12px 14px;">${emptyHtml}</div>`)}
              ${imgsHtml}
            </div>
            ${biPanelHtml}
          </div>
        </div>`;
    }
    if (style === 'warn') {
      return `<div class="sec" data-sec-idx="${idx}"><div class="warn"><div class="warn-title sec-title-row"><span ${titleAttrs}>${escapeHtml(title)}</span>${headOpsHtml}</div><div class="warn-body">${innerBox}</div></div></div>`;
    }
    if (style === 'pitfall') {
      return `<div class="sec" data-sec-idx="${idx}"><div class="pitfall-block"><div class="nb-title sec-title-row"><span ${titleAttrs}>${escapeHtml(title)}</span>${headOpsHtml}</div><div class="nb-body">${innerBox}</div></div></div>`;
    }
    if (style === 'qa') {
      return `<div class="sec" data-sec-idx="${idx}"><div class="qa-block"><div class="nb-title sec-title-row"><span ${titleAttrs}>${escapeHtml(title)}</span>${headOpsHtml}</div><div class="nb-body">${innerBox}</div></div></div>`;
    }
    return `<div class="sec" data-sec-idx="${idx}"><div class="note-block accent"><div class="nb-title sec-title-row"><span ${titleAttrs}>${escapeHtml(title)}</span>${headOpsHtml}</div><div class="nb-body">${innerBox}</div></div></div>`;
  }).join('');

  const addBarHtml = inlineOpts && !hasDraftNew
    ? `<div class="inline-add-sec-bar"><button type="button" class="btn btn-sm inline-add-sec-btn" data-no-i18n="1" onclick="addInlineNewSection('${escapeHtml(inlineOpts.kind)}', '${escapeHtml(inlineOpts.id)}', '${escapeHtml(inlineOpts.pane)}')">${isEnUi ? '+ Add new section here (text · paste image Ctrl+V)' : '+ Thêm mục mới ngay tại đây (viết chữ · dán ảnh Ctrl+V)'}</button></div>`
    : '';

  return cardsHtml + addBarHtml;
}

// ---- Vở Nháp Độc Lập (03 Nháp) ----
let _scratchpadTimer = null;
let _scratchpadBound = false;

function _ensureScratchpadBinding() {
  if (_scratchpadBound) return;
  _scratchpadBound = true;
  const ta = document.getElementById('scratchpad-textarea');
  const canvas = document.getElementById('scratchpad-canvas');
  if (!ta || !canvas) return;

  ta.addEventListener('input', () => {
    const ws = state.activeWorkspace || 'mrl';
    if (!state.scratchpads[ws]) state.scratchpads[ws] = { workspace: ws, content: '', images_json: [], font_mode: 'sans' };
    state.scratchpads[ws].content = ta.value;
    const st = document.getElementById('scratchpad-status');
    if (st) {
      st.textContent = state.appLang === 'en' ? 'TYPING...' : 'ĐANG GÕ...';
      st.style.color = 'var(--amber)';
    }
    clearTimeout(_scratchpadTimer);
    _scratchpadTimer = setTimeout(() => saveScratchpadNow(false), 450);
  });

  canvas.addEventListener('paste', (ev) => {
    const items = ev.clipboardData?.items;
    if (!items) return;
    let imgFile = null;
    for (const it of items) { if (it.type && it.type.startsWith('image/')) { imgFile = it.getAsFile(); break; } }
    if (!imgFile) return;
    ev.preventDefault();
    ev.stopPropagation();
    insertPastedImageIntoScratchpad(imgFile);
  });
}

function insertPastedImageIntoScratchpad(file) {
  const ws = state.activeWorkspace || 'mrl';
  if (!state.scratchpads[ws]) state.scratchpads[ws] = { workspace: ws, content: '', images_json: [], font_mode: 'sans' };
  const pad = state.scratchpads[ws];
  const canvas = document.getElementById('scratchpad-canvas');
  const layer = document.getElementById('scratchpad-images-layer');
  addCanvasImageFile(canvas, layer, pad.images_json, file, 600, () => saveScratchpadNow(false));
}

function renderScratchpadView() {
  _ensureScratchpadBinding();
  const ws = state.activeWorkspace || 'mrl';
  const titleMap = {
    mrl: 'VỞ NHÁP GHI CHÚ NHANH · PHÂN HỆ MRL',
    plc: 'VỞ NHÁP GHI CHÚ NHANH · LẬP TRÌNH PLC',
    network: 'VỞ NHÁP GHI CHÚ NHANH · MẠNG TRUYỀN THÔNG',
    english: 'VỞ NHÁP TIẾNG ANH · ĐỌC DỊCH MANUAL & TẠO QUIZ',
  };
  document.getElementById('scratchpad-title').textContent = titleMap[ws] || titleMap.mrl;
  document.getElementById('scratchpad-sample-manual-btn')?.classList.toggle('hidden', ws !== 'english');
  document.getElementById('scratchpad-to-quiz-btn')?.classList.toggle('hidden', ws !== 'english');

  if (!state.scratchpads[ws]) state.scratchpads[ws] = { workspace: ws, content: '', images_json: [], font_mode: 'sans' };
  const pad = state.scratchpads[ws];
  if (!Array.isArray(pad.images_json)) pad.images_json = [];

  const ta = document.getElementById('scratchpad-textarea');
  const canvas = document.getElementById('scratchpad-canvas');
  const layer = document.getElementById('scratchpad-images-layer');
  if (ta.value !== (pad.content || '')) ta.value = pad.content || '';
  const isMono = pad.font_mode === 'mono';
  ta.classList.toggle('mono-mode', isMono);
  document.getElementById('scratchpad-font-btn').textContent = `Font: ${isMono ? 'Kỹ thuật (Mono)' : 'Chữ thường'}`;

  renderFloatingCanvasLayer(canvas, layer, pad.images_json, Math.max(540, window.innerHeight - 130), () => saveScratchpadNow(false));
  if (typeof applyFullAppLocalization === 'function') applyFullAppLocalization();
}

async function saveScratchpadNow(showNotify = false) {
  clearTimeout(_scratchpadTimer);
  const ws = state.activeWorkspace || 'mrl';
  if (!state.scratchpads[ws]) state.scratchpads[ws] = { workspace: ws, content: '', images_json: [], font_mode: 'sans' };
  const pad = state.scratchpads[ws];
  const ta = document.getElementById('scratchpad-textarea');
  if (ta && state.activeTab === 'scratchpad') pad.content = ta.value;

  const stEl = document.getElementById('scratchpad-status');
  try {
    const res = await fetch(`/api/scratchpads/${encodeURIComponent(ws)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: pad.content || '',
        images_json: pad.images_json || [],
        font_mode: pad.font_mode || 'sans',
      }),
    });
    if (!res.ok) throw new Error(state.appLang === 'en' ? 'Scratchpad save failed' : 'Lưu nháp thất bại');
    const saved = await res.json();
    state.scratchpads[ws] = saved;
    if (stEl) {
      stEl.textContent = state.appLang === 'en' ? 'AUTO-SAVED' : 'ĐÃ LƯU TỰ ĐỘNG';
      stEl.style.color = 'var(--green)';
    }
    const badge = document.querySelector('#tab-btn-scratchpad .nav-count');
    if (badge) badge.textContent = (saved.content?.trim() || saved.images_json?.length) ? '●' : '';
    if (state.splitMode && state.pane2.group === 'scratchpad' && (state.pane2.ws || 'plc') === ws) {
      const p2ta = document.getElementById('pane2-scratchpad-textarea');
      if (p2ta && document.activeElement !== p2ta) renderPane2Scratchpad();
    }
    if (showNotify) showToast(state.appLang === 'en' ? 'Scratchpad saved' : 'Đã lưu trang nháp', 'success');
  } catch (err) {
    if (stEl) {
      stEl.textContent = state.appLang === 'en' ? 'SAVE FAILED' : 'LỖI LƯU NHÁP';
      stEl.style.color = 'var(--red)';
    }
    if (showNotify) showToast(err.message, 'error');
  }
}

function toggleScratchpadFont() {
  const ws = state.activeWorkspace || 'mrl';
  if (!state.scratchpads[ws]) state.scratchpads[ws] = { workspace: ws, content: '', images_json: [], font_mode: 'sans' };
  state.scratchpads[ws].font_mode = state.scratchpads[ws].font_mode === 'mono' ? 'sans' : 'mono';
  renderScratchpadView();
  saveScratchpadNow(false);
}

function triggerScratchpadImagePick() {
  pickCanvasImageFile((file) => insertPastedImageIntoScratchpad(file));
}

async function clearScratchpad() {
  if (!await uiConfirm('Xóa sạch toàn bộ chữ và ảnh trên trang nháp hiện tại?')) return;
  const ws = state.activeWorkspace || 'mrl';
  state.scratchpads[ws] = { workspace: ws, content: '', images_json: [], font_mode: state.scratchpads[ws]?.font_mode || 'sans' };
  document.getElementById('scratchpad-textarea').value = '';
  renderScratchpadView();
  await saveScratchpadNow(true);
}

// ===========================================================================
// Universal Click-to-Edit Engine (Knowledge & SOP · PLC/Net Titles · English)
// ===========================================================================
function _getUniRecord(kind, id) {
  if (kind === 'knowledge') return (state.knowledgeItems || []).find((x) => x.id === id) || null;
  if (kind === 'plc') return (state.plcNotes || []).find((x) => x.id === id) || null;
  if (kind === 'network') return (state.networkNotes || []).find((x) => x.id === id) || null;
  if (kind === 'english_card') return (state.englishCards || []).find((x) => String(x.id) === String(id)) || null;
  return null;
}

function _getUniDisplayText(kind, rec, field, useEn = (typeof state !== 'undefined' && state.appLang === 'en')) {
  if (!rec) return '';
  if (useEn && kind !== 'english_card') {
    const enOv = rec.en_overrides_json && typeof rec.en_overrides_json === 'object' ? rec.en_overrides_json : {};
    if (String(enOv[field] || '').trim()) {
      return { text: String(enOv[field]), hasCustomEn: true };
    }
  }
  return { text: String(rec[field] || ''), hasCustomEn: false };
}

function _uniRenderHostDisplay(kind, rec, field, hostEl) {
  if (!hostEl || !rec) return;
  const isEn = state.appLang === 'en';
  delete hostEl.dataset.viHtmlOrig;
  delete hostEl.dataset.viTextOrig;
  delete hostEl.dataset.hasCustomEn;
  delete hostEl.dataset.noI18n;
  hostEl.classList.remove('uni-inline-editing');
  hostEl.classList.add('uni-editable');

  const { text: rawDisp, hasCustomEn } = _getUniDisplayText(kind, rec, field, isEn);
  if (hasCustomEn) {
    hostEl.dataset.hasCustomEn = '1';
    hostEl.dataset.noI18n = '1';
  }

  if (kind === 'knowledge') {
    if (field === 'topic_model') {
      hostEl.textContent = rawDisp || rec.topic_model || '';
      return;
    }
    if (field === 'core_concept_workflow' && isSopCategory(rec.category)) {
      if (typeof renderKnowledgeSopListInnerHtml === 'function') {
        hostEl.innerHTML = renderKnowledgeSopListInnerHtml(rec, true);
        const sopCountEl = hostEl.closest('.sec')?.querySelector('.sop-count');
        if (sopCountEl && typeof parseSopSteps === 'function') {
          const steps = parseSopSteps(rawDisp || rec.core_concept_workflow);
          const done = steps.filter((_, i) => state.sopChecked[`${rec.id}:${i}`]).length;
          sopCountEl.textContent = `${done} / ${steps.length} ${isEn ? 'DONE' : 'HOÀN THÀNH'}`;
        }
        return;
      }
    }
    const val = String(rawDisp || '').trim();
    hostEl.innerHTML = val
      ? highlightTagsHtml(val, rec.component_tags || [])
      : `<span class="none">${isEn ? '— Empty (click to add) —' : '— Chưa có (chạm để nhập) —'}</span>`;
    return;
  }

  if (kind === 'plc') {
    hostEl.textContent = rawDisp || rec.title || '';
    return;
  }
  if (kind === 'network') {
    hostEl.textContent = rawDisp || rec.target_device || '';
    return;
  }
  if (kind === 'english_card') {
    const val = String(rec[field] || '').trim();
    if (field === 'term') {
      hostEl.textContent = val || rec.term_or_chunk || '';
      const speakBtn = hostEl.parentElement?.querySelector('[data-speak]');
      if (speakBtn) speakBtn.setAttribute('data-speak', hostEl.textContent);
    } else if (field === 'ipa') {
      hostEl.textContent = val || '/ipa/';
      hostEl.classList.toggle('uni-ph', !val);
    } else if (field === 'collocations') {
      hostEl.textContent = val || (isEn ? 'Add collocations...' : 'Thêm cụm từ đi kèm...');
      hostEl.classList.toggle('uni-ph', !val);
    } else if (field === 'example_en') {
      hostEl.textContent = val || (isEn ? '— No English example yet —' : '— Chưa có câu ví dụ Tiếng Anh —');
      hostEl.classList.toggle('uni-ph', !val);
      const exBtn = hostEl.closest('.note-block')?.querySelector('[data-speak]');
      if (exBtn) {
        if (val) exBtn.setAttribute('data-speak', val);
        exBtn.classList.toggle('hidden', !val);
      }
    } else if (field === 'example_vi') {
      hostEl.textContent = val || (isEn ? '— No Vietnamese translation yet —' : '— Chưa có bản dịch Tiếng Việt —');
      hostEl.classList.toggle('uni-ph', !val);
    } else if (field === 'meaning_vi') {
      hostEl.textContent = val;
    }
  }
}

function _uniSyncListAndChrome(kind, saved) {
  if (!saved) return;
  if (kind === 'knowledge') {
    const row = document.querySelector(`#knowledge-list .row[data-ctx-record-id="${CSS.escape(saved.id)}"]`);
    const tEl = row?.querySelector('.row-title');
    if (tEl) {
      delete tEl.dataset.viHtmlOrig;
      delete tEl.dataset.viTextOrig;
      tEl.textContent = String(saved.topic_model || '').replace(/\s*\n+\s*/g, ' — ');
      tEl.title = saved.topic_model || '';
    }
  } else if (kind === 'plc') {
    const row = document.querySelector(`#plc-list .row[data-ctx-record-id="${CSS.escape(saved.id)}"]`);
    const tEl = row?.querySelector('.row-title');
    if (tEl) {
      delete tEl.dataset.viHtmlOrig;
      delete tEl.dataset.viTextOrig;
      tEl.textContent = saved.title || '';
      tEl.title = saved.title || '';
    }
  } else if (kind === 'network') {
    const row = document.querySelector(`#network-list .row[data-ctx-record-id="${CSS.escape(saved.id)}"]`);
    const tEl = row?.querySelector('.row-title');
    if (tEl) {
      delete tEl.dataset.viHtmlOrig;
      delete tEl.dataset.viTextOrig;
      tEl.textContent = saved.target_device || '';
      tEl.title = saved.target_device || '';
    }
  } else if (kind === 'english_card') {
    const row = document.querySelector(`#en-bank-list .list-row[data-en-card-id="${CSS.escape(String(saved.id))}"]`);
    if (row) {
      const tEl = row.querySelector('.row-title');
      const sEl = row.querySelector('.row-sub');
      if (tEl) tEl.textContent = saved.term || saved.term_or_chunk || '';
      if (sEl) sEl.textContent = saved.meaning_vi || '';
    }
  }

  const mobIdEl = document.getElementById('mob-detail-id');
  if (mobIdEl && document.body.classList.contains('mobile-detail-open')) {
    const hint = String(saved.topic_model || saved.title || saved.target_device || saved.term || '').replace(/\s*\n+\s*/g, ' — ').trim();
    mobIdEl.textContent = hint ? `${saved.id} · ${hint}` : String(saved.id);
  }
  if (typeof syncPrimaryEditorTab === 'function') syncPrimaryEditorTab();
  if (state.splitMode && state.pane2?.group === kind && state.pane2?.id === saved.id) renderPane2();
}

function _renderUniInlineBarHtml(ed, isEnUi) {
  const editIsEn = ed.editLang === 'en';
  const showLangBtn = ed.kind !== 'english_card' && (isEnUi || Boolean(ed.origEn));
  const langLabel = isEnUi
    ? (editIsEn ? '🇬🇧 Editing EN · Switch to VI' : '🇻🇳 Editing VI · Switch to EN')
    : (editIsEn ? '🇬🇧 Đang sửa bản EN · Sửa bản gốc VI' : '🇻🇳 Đang sửa bản VI · Sửa bản EN');
  const langBtn = showLangBtn
    ? `<button type="button" class="btn btn-sm inline-lang-btn ${editIsEn ? 'is-en' : 'is-vi'}" data-no-i18n="1" onmousedown="event.preventDefault()" onclick="toggleUniEditLang(event)">${langLabel}</button>`
    : '';
  return `
    <div class="uni-inline-bar" data-no-i18n="1">
      <div class="uni-inline-bar-left">
        ${langBtn}
        <span class="uni-inline-st" data-uni-st="1">${isEnUi ? '✓ Ready' : '✓ Sẵn sàng'}</span>
      </div>
      <div class="uni-inline-bar-btns">
        <button type="button" class="btn btn-sm" onmousedown="event.preventDefault()" onclick="cancelUniFieldEdit()">${isEnUi ? 'Cancel (Esc)' : 'Hủy (Esc)'}</button>
        <button type="button" class="btn btn-sm btn-primary" onmousedown="event.preventDefault()" onclick="commitUniFieldEdit(true)">${isEnUi ? 'Save (Ctrl+Enter)' : 'Lưu (Ctrl+Enter)'}</button>
      </div>
    </div>`;
}

function toggleUniEditLang(event) {
  if (event) event.stopPropagation();
  const ed = state.uniInlineEdit;
  if (!ed || ed.saving || ed.cancelling) return;
  const inp = ed.hostEl?.querySelector('.uni-inline-inp, .uni-inline-ta');
  if (inp) {
    if (ed.editLang === 'en') ed.draftEn = inp.value;
    else ed.draftVi = inp.value;
  }
  ed.editLang = ed.editLang === 'en' ? 'vi' : 'en';
  const nextText = ed.editLang === 'en'
    ? (ed.draftEn !== undefined ? ed.draftEn : (ed.origEn || ed.prefillEn || ed.origVi || ''))
    : (ed.draftVi !== undefined ? ed.draftVi : (ed.origVi || ''));
  if (inp) {
    inp.value = nextText;
    if (inp.classList.contains('uni-inline-ta')) {
      inp.style.height = 'auto';
      inp.style.height = `${Math.max(64, inp.scrollHeight + 6)}px`;
    }
    inp.focus({ preventScroll: true });
  }
  const bar = ed.hostEl?.querySelector('.uni-inline-bar');
  if (bar) {
    bar.outerHTML = _renderUniInlineBarHtml(ed, state.appLang === 'en');
  }
}

async function startUniFieldEdit(kind, id, field, event, opts = {}) {
  if (!opts.skipGuard && !canTriggerInlineEdit(event)) return;
  const cur = state.uniInlineEdit;
  if (cur && cur.kind === kind && String(cur.id) === String(id) && cur.field === field) return;
  if (state.inlineSectionEdit) await _flushInlineSectionOnLeave(true);
  if (cur) await commitUniFieldEdit(false);

  const rec = _getUniRecord(kind, id);
  const hostEl = event?.currentTarget
    || document.querySelector(`[data-uni-kind="${CSS.escape(kind)}"][data-uni-id="${CSS.escape(String(id))}"][data-uni-field="${CSS.escape(field)}"]`);
  if (!rec || !hostEl) return;

  const pane = hostEl.closest('.detail-pane');
  const savedScroll = pane ? pane.scrollTop : 0;
  const isEn = state.appLang === 'en';
  const origVi = String(rec[field] || '');
  const enOvObj = (rec.en_overrides_json && typeof rec.en_overrides_json === 'object') ? rec.en_overrides_json : {};
  const origEn = String(enOvObj[field] || '');

  let domShown = '';
  if (isEn && kind !== 'english_card' && !hostEl.querySelector('.none, .inline-empty-prompt')) {
    domShown = String(hostEl.innerText || hostEl.textContent || '').trim();
  }
  const prefillEn = origEn || domShown || origVi;
  const editLang = (isEn && kind !== 'english_card') ? 'en' : 'vi';
  const initialValue = editLang === 'en' ? prefillEn : origVi;

  delete hostEl.dataset.viHtmlOrig;
  delete hostEl.dataset.viTextOrig;
  hostEl.classList.remove('uni-editable', 'uni-ph');
  hostEl.classList.add('uni-inline-editing');

  state.uniInlineEdit = {
    kind,
    id,
    field,
    editLang,
    origVi,
    origEn,
    prefillEn,
    origValue: initialValue,
    hostEl,
    pane,
    singleLine: Boolean(opts.singleLine),
    saving: false,
    cancelling: false,
    _handledKey: false,
  };
  const edObj = state.uniInlineEdit;
  const barHtml = _renderUniInlineBarHtml(edObj, isEn);

  if (opts.singleLine) {
    hostEl.innerHTML = `<div class="uni-inline-editor"><input type="text" class="inp uni-inline-inp" spellcheck="false" placeholder="${escapeHtml(opts.placeholder || (isEn ? 'Enter text...' : 'Nhập nội dung...'))}" />${barHtml}</div>`;
    const inp = hostEl.querySelector('.uni-inline-inp');
    inp.value = initialValue;
    inp.focus({ preventScroll: true });
    try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (_) {}
    inp.addEventListener('input', () => {
      const st = hostEl.querySelector('[data-uni-st]');
      if (st) { st.textContent = isEn ? 'Unsaved' : 'Chưa lưu'; st.style.color = 'var(--amber)'; }
    });
    inp.addEventListener('keydown', (e) => {
      const ed = state.uniInlineEdit;
      if (!ed || ed.hostEl !== hostEl) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        ed._handledKey = true;
        cancelUniFieldEdit();
        return;
      }
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        ed._handledKey = true;
        commitUniFieldEdit(true);
      }
    });
    inp.addEventListener('blur', () => {
      const ed = state.uniInlineEdit;
      if (!ed || ed.hostEl !== hostEl || ed.cancelling || ed.saving || ed._handledKey) return;
      commitUniFieldEdit(false);
    });
  } else {
    hostEl.innerHTML = `<div class="uni-inline-editor"><textarea class="inp uni-inline-ta" rows="2" spellcheck="false" placeholder="${escapeHtml(opts.placeholder || (isEn ? 'Enter content (Ctrl+Enter save, Esc cancel)...' : 'Nhập nội dung (Ctrl+Enter lưu, Esc hủy)...'))}"></textarea>${barHtml}</div>`;
    const ta = hostEl.querySelector('.uni-inline-ta');
    ta.value = initialValue;
    const resize = () => {
      ta.style.height = 'auto';
      ta.style.height = `${Math.max(64, ta.scrollHeight + 6)}px`;
    };
    resize();
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(resize);
    ta.focus({ preventScroll: true });
    try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (_) {}
    ta.addEventListener('input', () => {
      resize();
      const st = hostEl.querySelector('[data-uni-st]');
      if (st) { st.textContent = isEn ? 'Unsaved' : 'Chưa lưu'; st.style.color = 'var(--amber)'; }
    });
    ta.addEventListener('keydown', (e) => {
      const ed = state.uniInlineEdit;
      if (!ed || ed.hostEl !== hostEl) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        ed._handledKey = true;
        cancelUniFieldEdit();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'Enter' || e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        e.stopPropagation();
        ed._handledKey = true;
        commitUniFieldEdit(true);
      }
    });
    ta.addEventListener('blur', () => {
      const ed = state.uniInlineEdit;
      if (!ed || ed.hostEl !== hostEl || ed.cancelling || ed.saving || ed._handledKey) return;
      commitUniFieldEdit(false);
    });
  }

  if (pane) pane.scrollTop = savedScroll;
}

function cancelUniFieldEdit() {
  const ed = state.uniInlineEdit;
  if (!ed) return false;
  ed.cancelling = true;
  state.uniInlineEdit = null;
  const savedScroll = ed.pane ? ed.pane.scrollTop : 0;
  const rec = _getUniRecord(ed.kind, ed.id);
  if (rec) _uniRenderHostDisplay(ed.kind, rec, ed.field, ed.hostEl);
  if (ed.pane) ed.pane.scrollTop = savedScroll;
  if (state.appLang === 'en' && typeof applyFullAppLocalization === 'function') applyFullAppLocalization();
  return true;
}

function flushUniFieldEdit() {
  if (state.uniInlineEdit) return commitUniFieldEdit(false);
  return Promise.resolve();
}

async function commitUniFieldEdit(explicitSave = false) {
  const ed = state.uniInlineEdit;
  if (!ed || ed.saving || ed.cancelling) return;
  const inp = ed.hostEl?.querySelector('.uni-inline-inp, .uni-inline-ta');
  const nextVal = String(inp ? inp.value : '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  const curOrigForLang = ed.editLang === 'en' ? String(ed.origEn || '').trim() : String(ed.origVi || '').trim();
  const origShown = String(ed.origValue || '').trim();
  const savedScroll = ed.pane ? ed.pane.scrollTop : 0;
  const isEn = state.appLang === 'en';

  const requiredMap = {
    'knowledge:topic_model': isEn ? 'Topic cannot be empty' : 'Chủ đề không được để trống',
    'plc:title': isEn ? 'Title cannot be empty' : 'Tiêu đề bài PLC không được để trống',
    'network:target_device': isEn ? 'Target device cannot be empty' : 'Tên thiết bị đích không được để trống',
    'english_card:term': isEn ? 'Term cannot be empty' : 'Thuật ngữ không được để trống',
    'english_card:meaning_vi': isEn ? 'Meaning cannot be empty' : 'Nghĩa chuyên ngành không được để trống',
  };
  const reqKey = `${ed.kind}:${ed.field}`;
  if (requiredMap[reqKey] && !nextVal) {
    showToast(requiredMap[reqKey], 'error');
    state.uniInlineEdit = null;
    const rec = _getUniRecord(ed.kind, ed.id);
    if (rec) _uniRenderHostDisplay(ed.kind, rec, ed.field, ed.hostEl);
    if (ed.pane) ed.pane.scrollTop = savedScroll;
    if (isEn && typeof applyFullAppLocalization === 'function') applyFullAppLocalization();
    return;
  }

  state.uniInlineEdit = null;
  const rec = _getUniRecord(ed.kind, ed.id);
  if (!rec) return;

  const nothingChanged = ed.editLang === 'en'
    ? (nextVal === curOrigForLang || (!explicitSave && nextVal === origShown && !curOrigForLang))
    : (nextVal === curOrigForLang);

  if (nothingChanged) {
    _uniRenderHostDisplay(ed.kind, rec, ed.field, ed.hostEl);
    if (ed.pane) ed.pane.scrollTop = savedScroll;
    if (isEn && typeof applyFullAppLocalization === 'function') applyFullAppLocalization();
    return;
  }

  const prevVal = rec[ed.field];
  const prevEnOv = { ...(rec.en_overrides_json || {}) };
  if (ed.editLang === 'en' && ed.kind !== 'english_card') {
    rec.en_overrides_json = { ...(rec.en_overrides_json || {}) };
    if (nextVal) rec.en_overrides_json[ed.field] = nextVal;
    else delete rec.en_overrides_json[ed.field];
  } else {
    rec[ed.field] = nextVal;
  }
  _uniRenderHostDisplay(ed.kind, rec, ed.field, ed.hostEl);
  if (ed.pane) ed.pane.scrollTop = savedScroll;

  try {
    let url = '';
    let method = 'PATCH';
    let payload = {};
    if (ed.kind === 'knowledge') {
      url = `/api/knowledge-items/${encodeURIComponent(rec.id)}/inline`;
      payload = ed.editLang === 'en'
        ? { en_overrides_json: { [ed.field]: nextVal }, lang: 'en' }
        : { [ed.field]: nextVal, lang: 'vi' };
    } else if (ed.kind === 'plc') {
      url = `/api/plc-notes/${encodeURIComponent(rec.id)}/inline`;
      payload = ed.editLang === 'en'
        ? { en_overrides_json: { [ed.field]: nextVal }, lang: 'en' }
        : { [ed.field]: nextVal, lang: 'vi' };
    } else if (ed.kind === 'network') {
      url = `/api/network-notes/${encodeURIComponent(rec.id)}/inline`;
      payload = ed.editLang === 'en'
        ? { en_overrides_json: { [ed.field]: nextVal }, lang: 'en' }
        : { [ed.field]: nextVal, lang: 'vi' };
    } else if (ed.kind === 'english_card') {
      url = `/api/english/cards/${encodeURIComponent(rec.id)}`;
      method = 'PUT';
      payload = {
        term: rec.term || rec.term_or_chunk || '',
        ipa: rec.ipa || '',
        word_class: rec.word_class || 'Noun',
        category: rec.category || 'PLC & Tự động hóa',
        meaning_vi: rec.meaning_vi || '',
        collocations: rec.collocations || '',
        example_en: rec.example_en || '',
        example_vi: rec.example_vi || '',
        linked_record_id: rec.linked_record_id || '',
        srs_stage: rec.srs_stage || 'new',
        tag: rec.tag ?? '',
        card_type: rec.card_type ?? 'chunk',
        situation_vi: rec.situation_vi ?? '',
        chunk_en: rec.chunk_en ?? '',
        visual_cue: rec.visual_cue ?? '',
        phonetic_alert: rec.phonetic_alert ?? '',
        keywords: Array.isArray(rec.keywords) ? rec.keywords : [],
        slots: Array.isArray(rec.slots) ? rec.slots : [],
      };
    }

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const e = await res.json().catch(() => ({}));
      throw new Error(e.detail || (isEn ? 'Failed to save changes' : 'Lưu thay đổi thất bại'));
    }
    const data = await res.json();
    let saved = data;
    if (ed.kind === 'english_card') {
      if (typeof _applyEnglishCardsResponse === 'function') _applyEnglishCardsResponse(data);
      saved = data.card || data.item || _getUniRecord('english_card', ed.id) || rec;
    } else {
      _replaceRecordInState(ed.kind, data);
      if (ed.kind === 'knowledge') {
        const tagsBar = ed.hostEl.closest('.detail-inner')?.querySelector('.d-head .tags');
        if (tagsBar && typeof renderTagPills === 'function') {
          tagsBar.innerHTML = renderTagPills(data.component_tags, []) || '<span class="mono" style="font-size:12px;color:var(--text-3);">CHƯA GẮN MÃ</span>';
        }
      }
    }
    _uniRenderHostDisplay(ed.kind, saved, ed.field, ed.hostEl);
    _uniSyncListAndChrome(ed.kind, saved);
    if (ed.pane) ed.pane.scrollTop = savedScroll;
    if (isEn && typeof applyFullAppLocalization === 'function') applyFullAppLocalization();
    showToast(isEn ? '✓ Saved' : '✓ Đã lưu', 'success');
  } catch (err) {
    rec[ed.field] = prevVal;
    rec.en_overrides_json = prevEnOv;
    _uniRenderHostDisplay(ed.kind, rec, ed.field, ed.hostEl);
    if (ed.pane) ed.pane.scrollTop = savedScroll;
    if (isEn && typeof applyFullAppLocalization === 'function') applyFullAppLocalization();
    showToast(err.message, 'error');
  }
}

