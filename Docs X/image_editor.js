(() => {
  let currentDataUrl = null;
  let sourceImg = null;
  let history = [];
  let historyIndex = -1;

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
    img.style.filter = buildCombinedFilter();
    img.style.transform = `rotate(${state.rotation}deg) scale(${state.flipX}, ${state.flipY})`;
    img.style.transition = 'transform 120ms ease';
  }

  function applyImageFilter(filterStyle) {
    state.filterPreset = filterStyle || 'none';
    if (state.filterPreset === 'none') {
      state.brightness = 100;
      state.contrast = 100;
      state.saturate = 100;
      state.hue = 0;
    }
    syncUIValues();
    applyPreviewTransforms();
    pushHistory();
  }

  function handleImageUpload(e) {
    const file = e?.target?.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (event) {
      currentDataUrl = event.target.result;
      const container = document.getElementById('imageCanvasContainer');
      if (container) {
        container.innerHTML = `<img id="uploadedImagePreview" src="${currentDataUrl}" alt="Uploaded preview" style="max-width:100%;max-height:100%;object-fit:contain;">`;
      }
      const tools = document.getElementById('imageTools');
      if (tools) tools.style.display = 'flex';

      const img = new Image();
      img.onload = () => {
        sourceImg = img;
        state.rotation = 0;
        state.flipX = 1;
        state.flipY = 1;
        history = [];
        historyIndex = -1;
        pushHistory();
        applyPreviewTransforms();
        setStatus(`Loaded image: ${file.name}`);
      };
      img.src = currentDataUrl;
    };
    reader.readAsDataURL(file);
  }

  async function exportImagePNG() {
    if (!sourceImg) {
      setStatus('Upload an image before exporting.');
      return;
    }

    const canvas = document.createElement('canvas');
    const swapped = state.rotation % 180 !== 0;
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

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'docsx-image-export.png';
    a.click();
    setStatus('Exported image PNG with filters and overlays.');
  }

  function initImageEditorUI() {
    const container = document.getElementById('imageEditorView');
    if (!container) return;

    container.innerHTML = `
      <div style="background:#ffffff;padding:16px;border-radius:10px;border:1px solid #e2e8f0;display:flex;flex-direction:column;gap:12px;align-items:stretch;flex:1;color:#0f172a;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input type="file" id="imageUploadInput" accept="image/*" style="display:none;" onchange="handleImageUpload(event)">
            <button type="button" onclick="document.getElementById('imageUploadInput').click()" style="background:#2563eb;color:#ffffff;padding:10px 18px;font-size:14px;border:none;border-radius:8px;cursor:pointer;font-weight:600;">📁 Upload Image</button>
            <button type="button" id="imgRotate90Btn" style="background:#f8fafc;color:#0f172a;padding:9px 11px;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer;">↻ 90°</button>
            <button type="button" id="imgFlipBtn" style="background:#f8fafc;color:#0f172a;padding:9px 11px;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer;">↔ Flip</button>
            <button type="button" id="imgUndoBtn" style="background:#f8fafc;color:#0f172a;padding:9px 11px;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer;">↶ Undo</button>
            <button type="button" id="imgRedoBtn" style="background:#f8fafc;color:#0f172a;padding:9px 11px;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer;">↷ Redo</button>
          </div>
          <button type="button" id="imgExportPngBtn" style="background:#0f172a;color:#ffffff;padding:10px 16px;font-size:13px;border:none;border-radius:8px;cursor:pointer;font-weight:600;">⬇ Export PNG</button>
        </div>

        <div id="imageCanvasContainer" style="width:100%;height:340px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative;">
          <p style="color:#64748b;margin:0;">No image uploaded yet</p>
        </div>

        <div id="imageTools" style="display:none;flex-wrap:wrap;gap:8px;align-items:center;">
          <button type="button" onclick="applyImageFilter('none')" style="padding:7px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;cursor:pointer;">Normal</button>
          <button type="button" onclick="applyImageFilter('grayscale(100%)')" style="padding:7px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;cursor:pointer;">Grayscale</button>
          <button type="button" onclick="applyImageFilter('sepia(100%)')" style="padding:7px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;cursor:pointer;">Sepia</button>
          <button type="button" onclick="applyImageFilter('invert(100%)')" style="padding:7px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;cursor:pointer;">Invert</button>
          <button type="button" onclick="applyImageFilter('sepia(55%) contrast(92%) saturate(80%)')" style="padding:7px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;cursor:pointer;">Vintage</button>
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
    `;

    document.getElementById('imgRotate90Btn')?.addEventListener('click', () => {
      state.rotation = (state.rotation + 90) % 360;
      applyPreviewTransforms();
      pushHistory();
    });

    document.getElementById('imgFlipBtn')?.addEventListener('click', () => {
      state.flipX = state.flipX === 1 ? -1 : 1;
      applyPreviewTransforms();
      pushHistory();
    });

    document.getElementById('imgUndoBtn')?.addEventListener('click', () => {
      if (historyIndex > 0) {
        historyIndex -= 1;
        Object.assign(state, history[historyIndex]);
        syncUIValues();
        applyPreviewTransforms();
      }
    });

    document.getElementById('imgRedoBtn')?.addEventListener('click', () => {
      if (historyIndex < history.length - 1) {
        historyIndex += 1;
        Object.assign(state, history[historyIndex]);
        syncUIValues();
        applyPreviewTransforms();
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
})();
