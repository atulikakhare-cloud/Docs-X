(() => {
  const EXPORT_TIERS = {
    low: {
      label: 'Low (480p · 24 FPS · 2.5 Mbps)',
      width: 854,
      height: 480,
      fps: 24,
      videoBitsPerSecond: 2_500_000
    },
    medium: {
      label: 'Medium (1080p · 30 FPS · 6 Mbps)',
      width: 1920,
      height: 1080,
      fps: 30,
      videoBitsPerSecond: 6_000_000
    },
    high: {
      label: 'High (1440p · 60 FPS · 18 Mbps)',
      width: 2560,
      height: 1440,
      fps: 60,
      videoBitsPerSecond: 18_000_000
    }
  };

  let videoEl = null;
  let currentVideoUrl = null;
  let currentVideoBlob = null;
  let currentVideoName = 'docsx-video';
  let activeRecordId = null;
  let audioCtx = null;
  let audioDest = null;
  let activeMusicSource = null;
  let musicBuffer = null;
  let musicName = 'None';
  let customTracks = [];
  let isExporting = false;
  let activeRecorder = null;
  let isDirty = false;

  function setStatus(msg) {
    if (window.DocsXMediaStudio?.setStudioStatus) {
      window.DocsXMediaStudio.setStudioStatus(msg);
    }
  }

  function snapshotState() {
    return {
      trimStart: Number(document.getElementById('trimStartInput')?.value || 0),
      trimEnd: Number(document.getElementById('trimEndInput')?.value || 0),
      speed: Number(document.getElementById('speedInput')?.value || 1),
      volume: Number(document.getElementById('volumeInput')?.value || 1),
      exportTier: document.getElementById('vidExportTier')?.value || 'medium',
      customTracks: [...customTracks],
      musicName
    };
  }

  function applySnapshotState(saved = {}) {
    const trimStart = document.getElementById('trimStartInput');
    const trimEnd = document.getElementById('trimEndInput');
    const speed = document.getElementById('speedInput');
    const volume = document.getElementById('volumeInput');
    const tier = document.getElementById('vidExportTier');

    if (Array.isArray(saved.customTracks)) {
      customTracks = [...saved.customTracks];
    }
    if (tier && saved.exportTier) tier.value = saved.exportTier;

    if (speed && typeof saved.speed === 'number') {
      speed.value = String(saved.speed);
      const lbl = document.getElementById('speedVal');
      if (lbl) lbl.textContent = `${saved.speed.toFixed(2).replace(/\.00$/, '.0')}x`;
      if (videoEl) videoEl.playbackRate = saved.speed;
    }

    if (volume && typeof saved.volume === 'number') {
      volume.value = String(saved.volume);
      const lbl = document.getElementById('volumeVal');
      if (lbl) lbl.textContent = `${Math.round(saved.volume * 100)}%`;
      if (videoEl) videoEl.volume = saved.volume;
    }

    if (trimStart && typeof saved.trimStart === 'number') {
      trimStart.value = String(saved.trimStart);
      const lbl = document.getElementById('trimStartVal');
      if (lbl) lbl.textContent = saved.trimStart.toFixed(1);
    }

    if (trimEnd && typeof saved.trimEnd === 'number' && saved.trimEnd > 0) {
      trimEnd.value = String(saved.trimEnd);
      const lbl = document.getElementById('trimEndVal');
      if (lbl) lbl.textContent = saved.trimEnd.toFixed(1);
    }

    renderTracks(saved.musicName || musicName);
  }

  function clearEditor() {
    if (currentVideoUrl) {
      URL.revokeObjectURL(currentVideoUrl);
      currentVideoUrl = null;
    }
    currentVideoBlob = null;
    currentVideoName = 'docsx-video';
    activeRecordId = null;
    videoEl = null;
    customTracks = [];
    musicName = 'None';
    isDirty = false;

    const container = document.getElementById('videoContainer');
    if (container) {
      container.innerHTML = `<p style="color:#cbd5e1;margin:0;">No video loaded yet — click Upload Video</p>`;
    }
    renderTracks('None');
  }

  function initVideoEditorUI() {
    const container = document.getElementById('videoEditorView');
    if (!container) return;

    customTracks = [];
    activeRecordId = null;
    isDirty = false;

    container.innerHTML = `
      <div style="background:#ffffff;padding:14px;border-radius:10px;border:1px solid #e2e8f0;display:flex;gap:12px;flex:1;min-width:0;min-height:0;color:#0f172a;">
        <aside id="vidLeftRail" style="width:148px;min-width:148px;max-height:540px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:6px;border-right:1px solid #e2e8f0;">
          <button type="button" id="vidLibraryBtn" style="background:#0f172a;color:#ffffff;padding:9px 10px;border:none;border-radius:8px;cursor:pointer;font-size:12px;font-weight:600;text-align:left;">📚 Drafts &amp; Done</button>
          <button type="button" id="vidSaveDraftBtn" style="background:#eff6ff;color:#1d4ed8;padding:9px 10px;border:1px solid #bfdbfe;border-radius:8px;cursor:pointer;font-size:12px;font-weight:600;text-align:left;">💾 Save Draft</button>
          <button type="button" id="vidAddTrackRailBtn" style="background:#f8fafc;color:#0f172a;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer;font-size:12px;text-align:left;">➕ Add Track</button>
          <button type="button" id="vidResetTrimBtn" style="background:#f8fafc;color:#0f172a;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer;font-size:12px;text-align:left;">↺ Reset Trim</button>
        </aside>

        <div style="display:flex;flex-direction:column;gap:12px;flex:1;min-width:0;">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <input type="file" id="videoUploadInput" accept="video/*" style="display:none;">
              <button type="button" id="vidUploadBtn" style="background:#2563eb;color:#ffffff;padding:9px 16px;font-size:14px;border:none;border-radius:8px;cursor:pointer;font-weight:600;">🎬 Upload Video</button>
              <input type="file" id="musicUploadInput" accept="audio/*" style="display:none;">
              <button type="button" id="vidAddMusicBtn" style="background:#f8fafc;color:#0f172a;padding:9px 12px;font-size:13px;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer;font-weight:600;">🎵 Add Music</button>
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <select id="vidExportTier" style="padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-size:13px;">
                <option value="low">Low — 480p · 24 FPS · 2.5 Mbps</option>
                <option value="medium" selected>Medium — 1080p · 30 FPS · 6 Mbps</option>
                <option value="high">High — 1440p · 60 FPS · 18 Mbps</option>
              </select>
              <button type="button" id="vidExportBtn" style="background:#0f172a;color:#ffffff;padding:9px 14px;font-size:13px;border:none;border-radius:8px;cursor:pointer;font-weight:600;">⬇ Export</button>
            </div>
          </div>

          <div id="videoContainer" style="width:100%;height:330px;background:#0f172a;border:1px solid #cbd5e1;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative;">
            <p style="color:#cbd5e1;margin:0;">No video loaded yet — click Upload Video</p>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;font-size:12px;">
            <label style="display:flex;flex-direction:column;gap:4px;">
              <span>Trim Start (s): <strong id="trimStartVal">0.0</strong></span>
              <input type="range" id="trimStartInput" min="0" max="10" step="0.1" value="0">
            </label>
            <label style="display:flex;flex-direction:column;gap:4px;">
              <span>Trim End (s): <strong id="trimEndVal">0.0</strong></span>
              <input type="range" id="trimEndInput" min="0" max="10" step="0.1" value="0">
            </label>
            <label style="display:flex;flex-direction:column;gap:4px;">
              <span>Speed: <strong id="speedVal">1.0x</strong></span>
              <input type="range" id="speedInput" min="0.25" max="2" step="0.25" value="1">
            </label>
            <label style="display:flex;flex-direction:column;gap:4px;">
              <span>Volume: <strong id="volumeVal">100%</strong></span>
              <input type="range" id="volumeInput" min="0" max="1" step="0.05" value="1">
            </label>
          </div>

          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:6px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:12px;">Timeline Tracks</strong>
              <button type="button" id="addCustomTrackBtn" title="Add Track" style="width:28px;height:28px;border-radius:6px;border:none;background:#1e293b;color:#ffffff;font-size:16px;line-height:1;cursor:pointer;">+</button>
            </div>
            <div id="vidTracksList" style="display:flex;flex-direction:column;gap:5px;font-size:12px;"></div>
          </div>
        </div>
      </div>
    `;

    bindVideoControls();
    renderTracks(musicName);
  }

  function addCustomTrack() {
    customTracks.push(`Custom Track #${customTracks.length + 1}`);
    isDirty = true;
    renderTracks(musicName);
  }

  function bindVideoControls() {
    const vidInput = document.getElementById('videoUploadInput');
    document.getElementById('vidUploadBtn')?.addEventListener('click', () => vidInput?.click());
    vidInput?.addEventListener('change', handleVideoUpload);

    document.getElementById('vidLibraryBtn')?.addEventListener('click', openSavedLibrary);
    document.getElementById('vidSaveDraftBtn')?.addEventListener('click', () => saveVideoToVault('draft'));
    document.getElementById('vidAddTrackRailBtn')?.addEventListener('click', addCustomTrack);
    document.getElementById('addCustomTrackBtn')?.addEventListener('click', addCustomTrack);

    document.getElementById('vidResetTrimBtn')?.addEventListener('click', () => {
      if (!videoEl) return;
      const dur = Number.isFinite(videoEl.duration) ? videoEl.duration : 10;
      const trimStart = document.getElementById('trimStartInput');
      const trimEnd = document.getElementById('trimEndInput');
      if (trimStart) {
        trimStart.value = '0';
        document.getElementById('trimStartVal').textContent = '0.0';
      }
      if (trimEnd) {
        trimEnd.value = String(dur);
        document.getElementById('trimEndVal').textContent = dur.toFixed(1);
      }
      isDirty = true;
    });

    const trimStart = document.getElementById('trimStartInput');
    const trimEnd = document.getElementById('trimEndInput');
    const speed = document.getElementById('speedInput');
    const volume = document.getElementById('volumeInput');

    trimStart?.addEventListener('input', () => {
      if (trimEnd && Number(trimStart.value) >= Number(trimEnd.value)) {
        trimStart.value = String(Math.max(0, Number(trimEnd.value) - 0.1));
      }
      document.getElementById('trimStartVal').textContent = Number(trimStart.value).toFixed(1);
      if (videoEl && videoEl.currentTime < Number(trimStart.value)) {
        videoEl.currentTime = Number(trimStart.value);
      }
      isDirty = true;
    });

    trimEnd?.addEventListener('input', () => {
      if (trimStart && Number(trimEnd.value) <= Number(trimStart.value)) {
        trimEnd.value = String(Number(trimStart.value) + 0.1);
      }
      document.getElementById('trimEndVal').textContent = Number(trimEnd.value).toFixed(1);
      isDirty = true;
    });

    speed?.addEventListener('input', () => {
      const rate = Number(speed.value);
      document.getElementById('speedVal').textContent = `${rate.toFixed(2).replace(/\.00$/, '.0')}x`;
      if (videoEl) videoEl.playbackRate = rate;
      isDirty = true;
    });

    volume?.addEventListener('input', () => {
      const vol = Number(volume.value);
      document.getElementById('volumeVal').textContent = `${Math.round(vol * 100)}%`;
      if (videoEl) videoEl.volume = vol;
      isDirty = true;
    });

    document.getElementById('vidAddMusicBtn')?.addEventListener('click', () => {
      const gate = window.DocsXMediaStudio?.requestMusicAccess;
      if (typeof gate === 'function') {
        gate(() => document.getElementById('musicUploadInput')?.click());
      } else {
        document.getElementById('musicUploadInput')?.click();
      }
    });

    document.getElementById('musicUploadInput')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const ctx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        audioCtx = ctx;
        const arr = await file.arrayBuffer();
        musicBuffer = await ctx.decodeAudioData(arr);
        musicName = file.name;
        isDirty = true;
        renderTracks(musicName);
        setStatus(`Attached music track: ${file.name}`);
      } catch {
        setStatus('Could not decode that audio file.');
      } finally {
        e.target.value = '';
      }
    });

    document.getElementById('vidExportBtn')?.addEventListener('click', exportVideo);

    window.addEventListener('docsx:tool-selected', (e) => {
      if (e.detail?.tab === 'video' && e.detail.tool === 'export') {
        exportVideo();
      }
    });

    window.addEventListener('docsx:overlays-changed', () => {
      isDirty = Boolean(videoEl);
      renderTracks(musicName);
    });
  }

  function renderTracks(labelMusic = musicBuffer ? musicName : 'None') {
    const list = document.getElementById('vidTracksList');
    if (!list) return;

    const overlays = (window.DocsXMediaStudio?.getState()?.overlays || []).filter((o) => o.target === 'video');
    const baseTracks = [
      `🎥 Video Track — ${videoEl ? `${(videoEl.duration || 0).toFixed(1)}s` : 'Empty'}`,
      `✨ Sticker Track — ${overlays.length} overlay(s)`,
      `🎵 Music Track — ${labelMusic}`,
      ...customTracks.map((t) => `➕ ${t}`)
    ];

    list.innerHTML = baseTracks
      .map(
        (label) =>
          `<div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:6px;padding:6px 10px;color:#0f172a;">${label}</div>`
      )
      .join('');
  }

  function mountVideoBlob(blob, label = 'Uploaded video', opts = {}) {
    if (currentVideoUrl) URL.revokeObjectURL(currentVideoUrl);
    currentVideoBlob = blob;
    currentVideoName = label;
    activeRecordId = opts.id || null;
    currentVideoUrl = URL.createObjectURL(blob);

    const container = document.getElementById('videoContainer');
    if (!container) return;

    container.innerHTML = `
      <video id="docsxActiveVideo" controls style="max-width:100%;max-height:100%;">
        <source src="${currentVideoUrl}" type="${blob.type || 'video/mp4'}">
        Your browser does not support the video tag.
      </video>
    `;

    videoEl = document.getElementById('docsxActiveVideo');
    videoEl.addEventListener('loadedmetadata', () => {
      const dur = Number.isFinite(videoEl.duration) ? videoEl.duration : 10;
      const trimStart = document.getElementById('trimStartInput');
      const trimEnd = document.getElementById('trimEndInput');
      if (trimStart && trimEnd) {
        trimStart.max = String(dur);
        trimStart.value = '0';
        trimEnd.max = String(dur);
        trimEnd.value = String(dur);
        document.getElementById('trimStartVal').textContent = '0.0';
        document.getElementById('trimEndVal').textContent = dur.toFixed(1);
      }
      if (opts.state) applySnapshotState(opts.state);
      else renderTracks(musicName);
      isDirty = Boolean(opts.markDirty ?? true);
      setStatus(`Loaded video: ${label}`);
    });

    videoEl.addEventListener('timeupdate', () => {
      const endSec = Number(document.getElementById('trimEndInput')?.value || videoEl.duration || 0);
      if (isExporting && videoEl.currentTime >= endSec) {
        activeRecorder?.stop();
      }
    });
  }

  function handleVideoUpload(e) {
    const file = e?.target?.files?.[0];
    if (!file) return;
    mountVideoBlob(file, file.name, { id: null, markDirty: true });
    if (e?.target) e.target.value = '';
  }

  async function saveVideoToVault(status = 'draft', exportBlob = null) {
    const payloadBlob = exportBlob || currentVideoBlob;
    if (!payloadBlob) {
      setStatus('Upload a video first.');
      return null;
    }

    const vault = window.DocsXMediaVault;
    if (!vault?.saveRecord) {
      setStatus('Media vault not loaded yet.');
      return null;
    }

    const saved = await vault.saveRecord({
      id: activeRecordId,
      kind: 'video',
      status,
      name: currentVideoName,
      blob: payloadBlob,
      state: snapshotState()
    });

    activeRecordId = saved.id;
    isDirty = false;
    setStatus(status === 'completed' ? `Saved to Completed: ${currentVideoName}` : `Saved as Draft: ${currentVideoName}`);
    return saved;
  }

  function openSavedLibrary() {
    const vault = window.DocsXMediaVault;
    if (!vault?.openVaultDrawer) {
      setStatus('Drafts & Completed vault is not loaded yet.');
      return;
    }
    vault.openVaultDrawer({
      kind: 'video',
      onResume: (rec) => {
        if (rec?.blob) {
          mountVideoBlob(rec.blob, rec.name || 'Saved video', {
            id: rec.id,
            state: rec.state || {},
            markDirty: false
          });
        }
      }
    });
  }

  async function guardLeave(onConfirmLeave) {
    if (!isDirty || !currentVideoBlob) {
      onConfirmLeave?.();
      return true;
    }

    const vault = window.DocsXMediaVault;
    if (!vault?.promptSaveOrDiscard) {
      onConfirmLeave?.();
      return true;
    }

    const choice = await vault.promptSaveOrDiscard('video');
    if (choice === 'cancel') return false;
    if (choice === 'draft') {
      await saveVideoToVault('draft');
    } else if (choice === 'delete') {
      if (activeRecordId && vault.deleteRecord) {
        await vault.deleteRecord(activeRecordId);
      }
      clearEditor();
    }
    onConfirmLeave?.();
    return true;
  }

  function pickSupportedMimeType() {
    const candidates = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
      'video/mp4'
    ];
    return candidates.find((t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)) || '';
  }

  async function drawOverlaysToCanvas(ctx, width, height) {
    const overlays = (window.DocsXMediaStudio?.getState()?.overlays || []).filter((o) => o.target === 'video');
    for (const ov of overlays) {
      const px = (ov.x / 100) * width;
      const py = (ov.y / 100) * height;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate((ov.rotation * Math.PI) / 180);
      ctx.scale(ov.scale, ov.scale);

      if (ov.kind === 'emoji') {
        ctx.font = `${Math.round(height * 0.08)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ov.value, 0, 0);
      } else if (ov.kind === 'svg') {
        await new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            const size = height * 0.14;
            ctx.drawImage(img, -size / 2, -size / 2, size, size);
            resolve();
          };
          img.onerror = resolve;
          img.src = ov.value;
        });
      }
      ctx.restore();
    }
  }

  async function exportVideo() {
    if (!videoEl) {
      setStatus('Upload a video before exporting.');
      alert('Please upload a video first.');
      return;
    }
    if (isExporting) return;

    const tierKey = document.getElementById('vidExportTier')?.value || 'medium';
    const preset = EXPORT_TIERS[tierKey] || EXPORT_TIERS.medium;

    const canvas = document.createElement('canvas');
    canvas.width = preset.width;
    canvas.height = preset.height;
    const ctx = canvas.getContext('2d');

    const stream = canvas.captureStream(preset.fps);
    if (musicBuffer) {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      audioDest = audioCtx.createMediaStreamDestination();
      const src = audioCtx.createBufferSource();
      src.buffer = musicBuffer;
      src.connect(audioDest);
      src.start();
      activeMusicSource = src;
      audioDest.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
    }

    const mimeType = pickSupportedMimeType();
    const recorder = new MediaRecorder(stream, {
      ...(mimeType ? { mimeType } : {}),
      videoBitsPerSecond: preset.videoBitsPerSecond
    });

    activeRecorder = recorder;
    isExporting = true;
    const chunks = [];

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = async () => {
      isExporting = false;
      activeRecorder = null;
      try {
        activeMusicSource?.stop();
      } catch {}
      activeMusicSource = null;

      const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(currentVideoName || 'docsx-export').replace(/\.[^.]+$/, '')}-${tierKey}-${preset.fps}fps.webm`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);

      await saveVideoToVault('completed', blob);
      setStatus(`Exported ${preset.label} and saved to Completed.`);
    };

    const startSec = Number(document.getElementById('trimStartInput')?.value || 0);
    const endSec = Number(document.getElementById('trimEndInput')?.value || videoEl.duration || 0);
    videoEl.currentTime = startSec;
    videoEl.playbackRate = Number(document.getElementById('speedInput')?.value || 1);
    videoEl.volume = Number(document.getElementById('volumeInput')?.value || 1);

    recorder.start(250);
    await videoEl.play();
    setStatus(`Exporting ${preset.label}...`);

    const renderFrame = async () => {
      if (!isExporting) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      await drawOverlaysToCanvas(ctx, canvas.width, canvas.height);
      if (videoEl.currentTime >= endSec || videoEl.ended) {
        recorder.stop();
        return;
      }
      requestAnimationFrame(renderFrame);
    };
    requestAnimationFrame(renderFrame);
  }

  window.initVideoEditorUI = initVideoEditorUI;
  window.handleVideoUpload = handleVideoUpload;
  window.DocsXVideoEditor = {
    guardLeave,
    saveDraft: () => saveVideoToVault('draft'),
    exportVideo,
    loadRecord: (rec) => {
      if (!rec?.blob) return;
      mountVideoBlob(rec.blob, rec.name || 'Saved video', {
        id: rec.id,
        state: rec.state || {},
        markDirty: false
      });
    },
    isDirty: () => isDirty
  };
})();
