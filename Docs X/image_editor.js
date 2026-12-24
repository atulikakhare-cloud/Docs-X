(() => {
  let currentDataUrl = null;
  let currentName = 'docsx-image';
  let activeRecordId = null;
  let sourceImg = null;
  let history = [];
  let historyIndex = -1;
  let isDirty = false;

  const state = {
    filterPreset: 'none',
    brightness: 100,
    contrast: 100,
    saturate: 100,
    hue: 0,
    rotation: 0,
    flipX: 1,
    flipY: 1
  };

  function setStatus(msg) {
    if (window.DocsXMediaStudio?.setStudioStatus) {
      window.DocsXMediaStudio.setStudioStatus(msg);
    }
  }

  function snapshotState() {
    return {
      filterPreset: state.filterPreset,
      brightness: state.brightness,
      contrast: state.contrast,
      saturate: state.saturate,
      hue: state.hue,
      rotation: state.rotation,
      flipX: state.flipX,
      flipY: state.flipY
    };
  }

  function pushHistory() {
    const snap = snapshotState();
    history = history.slice(0, historyIndex + 1);
    history.push(snap);
    historyIndex = history.length - 1;
  }

  function buildCombinedFilter() {
    const parts = [];
    if (state.filterPreset && state.filterPreset !== 'none') {
      parts.push(state.filterPreset);
    }
    parts.push(
      `brightness(${state.brightness}%)`,
      `contrast(${state.contrast}%)`,
      `saturate(${state.saturate}%)`,
      `hue-rotate(${state.hue}deg)`
    );
    return parts.join(' ');
  }

  function syncUIValues() {
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = String(val);
    };

    setVal('imgBrightRange', state.brightness);
    setVal('imgContrastRange', state.contrast);
    setVal('imgSatRange', state.saturate);
    setVal('imgHueRange', state.hue);

    setText('imgBrightVal', `${state.brightness}%`);
    setText('imgContrastVal', `${state.contrast}%`);
    setText('imgSatVal', `${state.saturate}%`);
    setText('imgHueVal', `${state.hue}°`);
  }

  function applyPreviewTransforms() {
    const img = document.getElementById('uploadedImagePreview');
    if (!img) return;
    const swapped = Math.abs(state.rotation % 180) === 90;
    const fitScale = swapped ? 0.72 : 1;
    img.style.filter = buildCombinedFilter();
    img.style.transform = `scale(${fitScale}) rotate(${state.rotation}deg) scale(${state.flipX}, ${state.flipY})`;
    img.style.transition = 'transform 120ms ease';
  }

  function applyImageFilter(filterStyle) {
    state.filterPreset = filterStyle || 'none';
    syncUIValues();
    applyPreviewTransforms();
    pushHistory();
    isDirty = Boolean(sourceImg);
  }

  function resetImageAdjustments() {
    state.filterPreset = 'none';
    state.brightness = 100;
    state.contrast = 100;
    state.saturate = 100;
    state.hue = 0;
    state.rotation = 0;
    state.flipX = 1;
    state.flipY = 1;
    syncUIValues();
    applyPreviewTransforms();
    pushHistory();
    isDirty = Boolean(sourceImg);
  }

  function clearEditor() {
    currentDataUrl = null;
    currentName = 'docsx-image';
    activeRecordId = null;
    sourceImg = null;
    history = [];
    historyIndex = -1;
    isDirty = false;
    state.filterPreset = 'none';
    state.brightness = 100;
    state.contrast = 100;
    state.saturate = 100;
    state.hue = 0;
    state.rotation = 0;
    state.flipX = 1;
    state.flipY = 1;
    syncUIValues();

    const container = document.getElementById('imageCanvasContainer');
    if (container) {
      container.innerHTML = `<p style="color:#64748b;margin:0;">No image uploaded yet — click Upload Image</p>`;
    }
    const tools = document.getElementById('imageTools');
    if (tools) tools.style.display = 'none';
  }

  function loadImageFromDataUrl(dataUrl, label = 'Uploaded image', opts = {}) {
    currentDataUrl = dataUrl;
    currentName = label;
    activeRecordId = opts.id || null;

    const container = document.getElementById('imageCanvasContainer');
    if (container) {
      container.innerHTML = `<img id="uploadedImagePreview" src="${currentDataUrl}" alt="Uploaded preview" style="max-width:100%;max-height:100%;object-fit:contain;display:block;">`;
    }
    const tools = document.getElementById('imageTools');
    if (tools) tools.style.display = 'flex';

    const img = new Image();
    img.onload = () => {
      sourceImg = img;
      const saved = opts.state || {};
      state.filterPreset = saved.filterPreset ?? 'none';
      state.brightness = saved.brightness ?? 100;
      state.contrast = saved.contrast ?? 100;
      state.saturate = saved.saturate ?? 100;
      state.hue = saved.hue ?? 0;
      state.rotation = saved.rotation ?? 0;
      state.flipX = saved.flipX ?? 1;
      state.flipY = saved.flipY ?? 1;

      history = [];
      historyIndex = -1;
      syncUIValues();
      pushHistory();
      applyPreviewTransforms();
      isDirty = Boolean(opts.markDirty ?? true);
      setStatus(`Loaded image: ${label}`);
    };
    img.onerror = () => {
      setStatus(`Could not decode image: ${label}`);
    };
    img.src = currentDataUrl;
  }

  function handleImageUpload(e) {
    const file = e?.target?.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      loadImageFromDataUrl(event.target.result, file.name, { id: null, markDirty: true });
      if (e?.target) e.target.value = '';
    };
    reader.readAsDataURL(file);
  }

  async function renderExportDataUrl() {
    if (!sourceImg) return null;

    const canvas = document.createElement('canvas');
    const swapped = Math.abs(state.rotation % 180) === 90;
    canvas.width = swapped ? sourceImg.height : sourceImg.width;
    canvas.height = swapped ? sourceImg.width : sourceImg.height;
    const ctx = canvas.getContext('2d');

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((state.rotation * Math.PI) / 180);
    ctx.scale(state.flipX, state.flipY);
    ctx.filter = buildCombinedFilter();
    ctx.drawImage(sourceImg, -sourceImg.width / 2, -sourceImg.height / 2);
    ctx.restore();

    const overlays = (window.DocsXMediaStudio?.getState()?.overlays || []).filter((o) => o.target === 'image');
    for (const ov of overlays) {
      const px = (ov.x / 100) * canvas.width;
      const py = (ov.y / 100) * canvas.height;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate((ov.rotation * Math.PI) / 180);
      ctx.scale(ov.scale, ov.scale);

      if (ov.kind === 'emoji') {
        ctx.font = `${Math.round(canvas.height * 0.1)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ov.value, 0, 0);
      } else if (ov.kind === 'svg') {
        await new Promise((resolve) => {
          const ovImg = new Image();
          ovImg.onload = () => {
            const size = canvas.height * 0.16;
            ctx.drawImage(ovImg, -size / 2, -size / 2, size, size);
            resolve();
          };
          ovImg.onerror = resolve;
          ovImg.src = ov.value;
        });
      }
      ctx.restore();
    }

    return canvas.toDataURL('image/png');
  }

  async function saveImageToVault(status = 'draft') {
    if (!currentDataUrl && !sourceImg) {
      setStatus('Upload an image first.');
      return null;
    }

    const exportedUrl = status === 'completed' ? await renderExportDataUrl() : currentDataUrl;
    const vault = window.DocsXMediaVault;
    if (!vault?.saveRecord) {
      setStatus('Media vault not loaded yet.');
      return null;
    }

    const saved = await vault.saveRecord({
      id: activeRecordId,
      kind: 'image',
      status,
      name: currentName,
      dataUrl: exportedUrl || currentDataUrl,
      state: snapshotState()
    });

    activeRecordId = saved.id;
    isDirty = false;
    setStatus(status === 'completed' ? `Saved to Completed: ${currentName}` : `Saved as Draft: ${currentName}`);
    return saved;
  }

  async function exportImagePNG() {
    if (!sourceImg) {
      setStatus('Upload an image before exporting.');
      alert('Please upload an image first.');
      return;
    }

    try {
      const url = await renderExportDataUrl();
      if (!url) {
        setStatus('Could not render image export.');
        return;
      }

      const a = document.createElement('a');
      a.href = url;
      a.download = `${(currentName || 'docsx-image').replace(/\.[^.]+$/, '')}-export.png`;
      a.click();

      await saveImageToVault('completed');
      setStatus('Exported image PNG and saved to Completed.');
    } catch (err) {
      console.error('Image export failed:', err);
      setStatus('Image export failed.');
      alert('Could not export image PNG.');
    }
  }

  async function guardLeave(onConfirmLeave) {
    if (!isDirty || !sourceImg) {
      onConfirmLeave?.();
      return true;
    }

    const vault = window.DocsXMediaVault;
    if (!vault?.promptSaveOrDiscard) {
      onConfirmLeave?.();
      return true;
    }

    const choice = await vault.promptSaveOrDiscard('image');
    if (choice === 'cancel') return false;
    if (choice === 'draft') {
      await saveImageToVault('draft');
    } else if (choice === 'delete') {
      if (activeRecordId && vault.deleteRecord) {
        await vault.deleteRecord(activeRecordId);
      }
      clearEditor();
    }
    onConfirmLeave?.();
    return true;
  }

  function openSavedLibrary() {
    const vault = window.DocsXMediaVault;
    if (!vault?.openVaultDrawer) {
      setStatus('Drafts & Completed vault is not loaded yet.');
      return;
    }
    vault.openVaultDrawer({
      kind: 'image',
      onResume: (rec) => {
        if (rec?.dataUrl) {
          loadImageFromDataUrl(rec.dataUrl, rec.name || 'Saved image', {
            id: rec.id,
            state: rec.state || {},
            markDirty: false
          });
        }
      }
    });
  }

  function initImageEditorUI() {
    const container = document.getElementById('imageEditorView');
    if (!container) return;

    container.innerHTML = `
      <div style="background:#ffffff;padding:14px;border-radius:10px;border:1px solid #e2e8f0;display:flex;gap:12px;flex:1;min-width:0;min-height:0;color:#0f172a;">
        <aside id="imgLeftRail" style="width:148px;min-width:148px;max-height:520px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:6px;border-right:1px solid #e2e8f0;">
          <button type="button" id="imgLibraryBtn" style="background:#0f172a;color:#ffffff;padding:9px 10px;border:none;border-radius:8px;cursor:pointer;font-size:12px;font-weight:600;text-align:left;">📚 Drafts &amp; Done</button>
          <button type="button" id="imgSaveDraftBtn" style="background:#eff6ff;color:#1d4ed8;padding:9px 10px;border:1px solid #bfdbfe;border-radius:8px;cursor:pointer;font-size:12px;font-weight:600;text-align:left;">💾 Save Draft</button>
          <button type="button" id="imgRotate90Btn" style="background:#f8fafc;color:#0f172a;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer;font-size:12px;text-align:left;">↻ Rotate 90°</button>
          <button type="button" id="imgFlipBtn" style="background:#f8fafc;color:#0f172a;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer;font-size:12px;text-align:left;">↔ Flip X</button>
          <button type="button" id="imgResetBtn" style="background:#f8fafc;color:#0f172a;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer;font-size:12px;text-align:left;">↺ Reset</button>
          <button type="button" id="imgUndoBtn" style="background:#f8fafc;color:#0f172a;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer;font-size:12px;text-align:left;">↶ Undo</button>
          <button type="button" id="imgRedoBtn" style="background:#f8fafc;color:#0f172a;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer;font-size:12px;text-align:left;">↷ Redo</button>
        </aside>

        <div style="display:flex;flex-direction:column;gap:12px;flex:1;min-width:0;">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <input type="file" id="imageUploadInput" accept="image/*" style="display:none;">
              <button type="button" id="imgUploadBtn" style="background:#2563eb;color:#ffffff;padding:10px 18px;font-size:14px;border:none;border-radius:8px;cursor:pointer;font-weight:600;">📁 Upload Image</button>
            </div>
            <button type="button" id="imgExportPngBtn" style="background:#0f172a;color:#ffffff;padding:10px 16px;font-size:13px;border:none;border-radius:8px;cursor:pointer;font-weight:600;">⬇ Export PNG</button>
          </div>

          <div id="imageCanvasContainer" style="width:100%;height:340px;min-height:240px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative;">
            <p style="color:#64748b;margin:0;">No image uploaded yet — click Upload Image</p>
          </div>

          <div id="imageTools" style="display:none;flex-wrap:wrap;gap:8px;align-items:center;">
            <button type="button" data-filter="none" style="padding:7px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;cursor:pointer;">Normal</button>
            <button type="button" data-filter="grayscale(100%)" style="padding:7px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;cursor:pointer;">Grayscale</button>
            <button type="button" data-filter="sepia(100%)" style="padding:7px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;cursor:pointer;">Sepia</button>
            <button type="button" data-filter="invert(100%)" style="padding:7px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;cursor:pointer;">Invert</button>
            <button type="button" data-filter="sepia(55%) contrast(92%) saturate(80%)" style="padding:7px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;cursor:pointer;">Vintage</button>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;font-size:12px;">
            <label style="display:flex;flex-direction:column;gap:4px;">
              <span>Brightness: <strong id="imgBrightVal">100%</strong></span>
              <input type="range" id="imgBrightRange" min="40" max="160" value="100">
            </label>
            <label style="display:flex;flex-direction:column;gap:4px;">
              <span>Contrast: <strong id="imgContrastVal">100%</strong></span>
              <input type="range" id="imgContrastRange" min="40" max="160" value="100">
            </label>
            <label style="display:flex;flex-direction:column;gap:4px;">
              <span>Saturation: <strong id="imgSatVal">100%</strong></span>
              <input type="range" id="imgSatRange" min="0" max="200" value="100">
            </label>
            <label style="display:flex;flex-direction:column;gap:4px;">
              <span>Hue: <strong id="imgHueVal">0°</strong></span>
              <input type="range" id="imgHueRange" min="0" max="360" value="0">
            </label>
          </div>
        </div>
      </div>
    `;

    const fileInput = document.getElementById('imageUploadInput');
    document.getElementById('imgUploadBtn')?.addEventListener('click', () => fileInput?.click());
    fileInput?.addEventListener('change', handleImageUpload);

    document.getElementById('imgLibraryBtn')?.addEventListener('click', openSavedLibrary);
    document.getElementById('imgSaveDraftBtn')?.addEventListener('click', () => saveImageToVault('draft'));

    container.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => applyImageFilter(btn.dataset.filter || 'none'));
    });

    document.getElementById('imgRotate90Btn')?.addEventListener('click', () => {
      state.rotation = (state.rotation + 90) % 360;
      applyPreviewTransforms();
      pushHistory();
      isDirty = Boolean(sourceImg);
    });

    document.getElementById('imgFlipBtn')?.addEventListener('click', () => {
      state.flipX = state.flipX === 1 ? -1 : 1;
      applyPreviewTransforms();
      pushHistory();
      isDirty = Boolean(sourceImg);
    });

    document.getElementById('imgResetBtn')?.addEventListener('click', resetImageAdjustments);

    document.getElementById('imgUndoBtn')?.addEventListener('click', () => {
      if (historyIndex > 0) {
        historyIndex -= 1;
        Object.assign(state, history[historyIndex]);
        syncUIValues();
        applyPreviewTransforms();
        isDirty = true;
      }
    });

    document.getElementById('imgRedoBtn')?.addEventListener('click', () => {
      if (historyIndex < history.length - 1) {
        historyIndex += 1;
        Object.assign(state, history[historyIndex]);
        syncUIValues();
        applyPreviewTransforms();
        isDirty = true;
      }
    });

    const sliderDefs = [
      ['imgBrightRange', 'brightness', 'imgBrightVal', '%'],
      ['imgContrastRange', 'contrast', 'imgContrastVal', '%'],
      ['imgSatRange', 'saturate', 'imgSatVal', '%'],
      ['imgHueRange', 'hue', 'imgHueVal', '°']
    ];

    sliderDefs.forEach(([id, key, labelId, suffix]) => {
      const input = document.getElementById(id);
      input?.addEventListener('input', () => {
        state[key] = Number(input.value);
        const lbl = document.getElementById(labelId);
        if (lbl) lbl.textContent = `${state[key]}${suffix}`;
        applyPreviewTransforms();
        isDirty = Boolean(sourceImg);
      });
      input?.addEventListener('change', () => pushHistory());
    });

    document.getElementById('imgExportPngBtn')?.addEventListener('click', exportImagePNG);

    window.addEventListener('docsx:tool-selected', (e) => {
      if (e.detail?.tab !== 'image') return;
      if (e.detail.tool === 'filters') {
        const next = state.filterPreset === 'none' ? 'sepia(100%)' : 'none';
        applyImageFilter(next);
      } else if (e.detail.tool === 'export') {
        exportImagePNG();
      }
    });
  }

  window.initImageEditorUI = initImageEditorUI;
  window.handleImageUpload = handleImageUpload;
  window.applyImageFilter = applyImageFilter;
  window.DocsXImageEditor = {
    guardLeave,
    saveDraft: () => saveImageToVault('draft'),
    exportPNG: exportImagePNG,
    loadRecord: (rec) => {
      if (!rec?.dataUrl) return;
      loadImageFromDataUrl(rec.dataUrl, rec.name || 'Saved image', {
        id: rec.id,
        state: rec.state || {},
        markDirty: false
      });
    },
    isDirty: () => isDirty
  };
})();
