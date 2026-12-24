(() => {
  const STUDIO_STORAGE_PREFIX = 'docsx_media_studio_v1_';
  const VAULT_DB_NAME = 'DocsXMediaVaultDB';
  const VAULT_STORE = 'items';
  const VAULT_INDEX_KEY = 'docsx_media_vault_index_v1';

  const EMOJI_FREE_COUNT = 15;
  const SVG_FREE_COUNT = 10;

  const PACK_PRICES = {
    emojiPack: 1910,
    svgPack: 2025,
    fullStickerPack: 3149,
    master24h: 2000,
    master7d: 5000,
    masterPerm: 9999
  };

  const MUSIC_PRICES = {
    once: 25,
    permanent: 500
  };

  const ITEM_PRICE = 30;

  const BASE_EMOJIS = [
    '😀','😁','😂','🤣','😃','😄','😅','😆','😉','😊','😋','😎','😍','😘','😗',
    '🙂','🤗','🤩','🤔','🤨','😐','😑','😶','🙄','😏','😣','😥','😮','🤐','😯',
    '😪','😫','🥱','😴','😌','😛','😜','😝','🤤','😒','😓','😔','😕','🙃','🤑',
    '😲','🙁','😖','😞','😟','😤','😢','😭','😦','😧','😨','😩','🤯','😬','😰',
    '😱','🥵','🥶','😳','🤪','😵','🥴','😠','😡','🤬','😷','🤒','🤕','🤢','🤮',
    '🤧','😇','🥳','🥺','🤠','🤡','🤫','🤭','🧐','🤓','😈','👿','👹','👺','💀',
    '👻','👽','🤖','💩','😺','😸','😹','😻','😼','😽','🙀','😿','😾'
  ];

  const MASK_PALETTES = [
    ['#f59e0b', '#ef4444', '#8b5cf6'],
    ['#06b6d4', '#3b82f6', '#10b981'],
    ['#ec4899', '#f97316', '#eab308'],
    ['#6366f1', '#14b8a6', '#f43f5e'],
    ['#84cc16', '#0ea5e9', '#a855f7']
  ];

  const CATALOG = {
    emojis: Array.from({ length: 100 }, (_, i) => ({
      id: `emoji_${i + 1}`,
      type: 'emoji',
      char: BASE_EMOJIS[i % BASE_EMOJIS.length],
      free: i < EMOJI_FREE_COUNT,
      price: i < EMOJI_FREE_COUNT ? 0 : ITEM_PRICE
    })),
    svgs: Array.from({ length: 100 }, (_, i) => {
      const palette = MASK_PALETTES[i % MASK_PALETTES.length];
      const shapeVariant = i % 4;
      const svg = buildMaskSvg(palette, shapeVariant, i);
      return {
        id: `svg_${i + 1}`,
        type: 'svg',
        label: `Mask #${i + 1}`,
        svg,
        dataUrl: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
        free: i < SVG_FREE_COUNT,
        price: i < SVG_FREE_COUNT ? 0 : ITEM_PRICE
      };
    })
  };

  function buildMaskSvg([c1, c2, c3], variant, seed) {
    const rot = (seed * 17) % 360;
    const shapes = [
      `<circle cx="32" cy="32" r="24" fill="${c1}"/><path d="M18 34c4 10 24 10 28 0" stroke="${c2}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="24" cy="25" r="4" fill="${c3}"/><circle cx="40" cy="25" r="4" fill="${c3}"/>`,
      `<polygon points="32,6 58,32 32,58 6,32" fill="${c1}"/><circle cx="32" cy="32" r="13" fill="${c2}"/><circle cx="32" cy="32" r="5" fill="${c3}"/>`,
      `<rect x="10" y="10" width="44" height="44" rx="14" fill="${c1}"/><path d="M16 42L32 18l16 24z" fill="${c2}"/><circle cx="32" cy="37" r="6" fill="${c3}"/>`,
      `<ellipse cx="32" cy="32" rx="26" ry="18" fill="${c1}"/><circle cx="22" cy="32" r="7" fill="${c2}"/><circle cx="42" cy="32" r="7" fill="${c3}"/>`
    ];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g transform="rotate(${rot} 32 32)">${shapes[variant]}</g></svg>`;
  }

  /* ---------- Shared Media Vault (Drafts & Completed) ---------- */
  function openVaultDB() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('No IndexedDB'));
      const req = indexedDB.open(VAULT_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(VAULT_STORE)) {
          db.createObjectStore(VAULT_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function readVaultIndex() {
    try {
      return JSON.parse(localStorage.getItem(VAULT_INDEX_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function writeVaultIndex(list) {
    try {
      localStorage.setItem(VAULT_INDEX_KEY, JSON.stringify(list));
    } catch {}
  }

  async function saveVaultRecord({ id, kind, status, name, dataUrl, blob, state }) {
    const recordId = id || `${kind}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const record = {
      id: recordId,
      kind,
      status: status === 'completed' ? 'completed' : 'draft',
      name: name || `${kind}-${Date.now()}`,
      dataUrl: dataUrl || null,
      blob: blob || null,
      state: state || {},
      updatedAt: Date.now()
    };

    try {
      const db = await openVaultDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(VAULT_STORE, 'readwrite');
        tx.objectStore(VAULT_STORE).put(record);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch {}

    const idx = readVaultIndex().filter((x) => x.id !== recordId);
    idx.unshift({
      id: record.id,
      kind: record.kind,
      status: record.status,
      name: record.name,
      updatedAt: record.updatedAt
    });
    writeVaultIndex(idx.slice(0, 80));
    return record;
  }

  async function listVaultRecords(kind) {
    try {
      const db = await openVaultDB();
      const rows = await new Promise((resolve, reject) => {
        const tx = db.transaction(VAULT_STORE, 'readonly');
        const req = tx.objectStore(VAULT_STORE).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
      return rows
        .filter((r) => (!kind ? true : r.kind === kind))
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    } catch {
      return readVaultIndex().filter((r) => (!kind ? true : r.kind === kind));
    }
  }

  async function getVaultRecord(id) {
    try {
      const db = await openVaultDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(VAULT_STORE, 'readonly');
        const req = tx.objectStore(VAULT_STORE).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
  }

  async function deleteVaultRecord(id) {
    try {
      const db = await openVaultDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(VAULT_STORE, 'readwrite');
        tx.objectStore(VAULT_STORE).delete(id);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch {}
    writeVaultIndex(readVaultIndex().filter((x) => x.id !== id));
  }

  function promptSaveOrDiscard(mediaLabel = 'item') {
    return new Promise((resolve) => {
      document.getElementById('docsxLeaveModal')?.remove();
      const backdrop = document.createElement('div');
      backdrop.id = 'docsxLeaveModal';
      backdrop.style.cssText =
        'position:fixed;inset:0;background:rgba(2,6,23,0.65);display:flex;align-items:center;justify-content:center;z-index:10000;padding:16px;';
      backdrop.innerHTML = `
        <div style="background:#ffffff;color:#0f172a;border-radius:12px;max-width:380px;width:100%;padding:18px;box-shadow:0 20px 40px rgba(0,0,0,0.35);display:flex;flex-direction:column;gap:12px;">
          <h3 style="margin:0;font-size:16px;">Save ${mediaLabel} before leaving?</h3>
          <p style="margin:0;font-size:13px;color:#475569;">Would you like to save this ${mediaLabel} as a draft or delete it?</p>
          <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">
            <button type="button" data-act="cancel" style="padding:8px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;cursor:pointer;">Cancel</button>
            <button type="button" data-act="delete" style="padding:8px 12px;border-radius:8px;border:none;background:#dc2626;color:#fff;font-weight:600;cursor:pointer;">Delete</button>
            <button type="button" data-act="draft" style="padding:8px 14px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-weight:600;cursor:pointer;">Save as Draft</button>
          </div>
        </div>
      `;
      backdrop.addEventListener('click', (e) => {
        const act = e.target?.dataset?.act;
        if (!act) return;
        backdrop.remove();
        resolve(act);
      });
      document.body.appendChild(backdrop);
    });
  }

  async function openVaultDrawer({ kind, onResume }) {
    document.getElementById('docsxVaultDrawer')?.remove();
    let activeTab = 'draft';

    const drawer = document.createElement('div');
    drawer.id = 'docsxVaultDrawer';
    drawer.style.cssText =
      'position:fixed;inset:0;background:rgba(2,6,23,0.6);display:flex;justify-content:flex-start;z-index:9999;';
    drawer.innerHTML = `
      <div style="background:#0f172a;color:#f8fafc;width:min(360px,92vw);height:100%;padding:16px;display:flex;flex-direction:column;gap:12px;overflow-y:auto;border-right:1px solid #334155;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:15px;">${kind === 'video' ? '🎬 Video' : '🖼️ Image'} Library</strong>
          <button type="button" id="vaultCloseBtn" style="background:#1e293b;color:#fff;border:1px solid #475569;border-radius:6px;padding:4px 10px;cursor:pointer;">✕</button>
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" data-tab="draft" style="flex:1;padding:7px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-weight:600;cursor:pointer;">Drafts</button>
          <button type="button" data-tab="completed" style="flex:1;padding:7px;border-radius:8px;border:none;background:#1e293b;color:#cbd5e1;font-weight:600;cursor:pointer;">Completed</button>
        </div>
        <div id="vaultList" style="display:flex;flex-direction:column;gap:8px;"></div>
      </div>
    `;

    const listEl = drawer.querySelector('#vaultList');
    const renderList = async () => {
      const items = (await listVaultRecords(kind)).filter((r) => r.status === activeTab);
      if (!items.length) {
        listEl.innerHTML = `<p style="color:#94a3b8;font-size:13px;">No ${activeTab} ${kind}s yet.</p>`;
        return;
      }
      listEl.innerHTML = items
        .map(
          (item) => `
          <div style="background:#1e293b;border:1px solid #334155;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px;">
            <div style="font-size:13px;font-weight:600;word-break:break-word;">${item.name}</div>
            <div style="font-size:11px;color:#94a3b8;">${new Date(item.updatedAt || Date.now()).toLocaleString()}</div>
            <div style="display:flex;gap:6px;">
              <button type="button" data-resume="${item.id}" style="flex:1;background:#2563eb;color:#fff;border:none;border-radius:6px;padding:6px;cursor:pointer;font-size:12px;">Resume</button>
              <button type="button" data-del="${item.id}" style="background:#7f1d1d;color:#fecaca;border:none;border-radius:6px;padding:6px 10px;cursor:pointer;font-size:12px;">Delete</button>
            </div>
          </div>
        `
        )
        .join('');

      listEl.querySelectorAll('[data-resume]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const rec = await getVaultRecord(btn.dataset.resume);
          if (rec && onResume) onResume(rec);
          drawer.remove();
        });
      });

      listEl.querySelectorAll('[data-del]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await deleteVaultRecord(btn.dataset.del);
          renderList();
        });
      });
    };

    drawer.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        drawer.querySelectorAll('[data-tab]').forEach((b) => {
          const active = b.dataset.tab === activeTab;
          b.style.background = active ? '#2563eb' : '#1e293b';
          b.style.color = active ? '#fff' : '#cbd5e1';
        });
        renderList();
      });
    });

    drawer.querySelector('#vaultCloseBtn').addEventListener('click', () => drawer.remove());
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) drawer.remove();
    });

    document.body.appendChild(drawer);
    renderList();
  }

  window.DocsXMediaVault = {
    saveRecord: saveVaultRecord,
    listRecords: listVaultRecords,
    getRecord: getVaultRecord,
    deleteRecord: deleteVaultRecord,
    promptSaveOrDiscard,
    openVaultDrawer
  };

  /* ---------- Studio State & Economy ---------- */
  function getActiveUsername() {
    const candidates = [
      window.currentUser,
      window.activeUser?.username,
      localStorage.getItem('docsx_active_user'),
      localStorage.getItem('docsx_current_user'),
      localStorage.getItem('currentUser'),
      document.getElementById('lb-user')?.textContent?.trim()
    ];
    const found = candidates.find((v) => typeof v === 'string' && v.trim().length > 0);
    return (found || 'guest').trim().toLowerCase();
  }

  function getUserStateKey() {
    return `${STUDIO_STORAGE_PREFIX}${getActiveUsername()}`;
  }

  function readNumericText(selector, fallbackKeys = []) {
    const el = document.querySelector(selector);
    if (el) {
      const parsed = Number(String(el.textContent || '').replace(/[^\d.-]/g, ''));
      if (Number.isFinite(parsed) && el.textContent.trim() !== '') return parsed;
    }
    for (const key of fallbackKeys) {
      const raw = localStorage.getItem(key);
      if (raw !== null && Number.isFinite(Number(raw))) return Number(raw);
    }
    return 0;
  }

  function createDefaultState() {
    return {
      activeTab: 'image',
      activeTool: 'select',
      pickerOpen: false,
      pickerTab: 'emojis',
      packsOpen: false,
      unlockedItems: [],
      musicPermanent: false,
      musicSessionCredit: false,
      masterPass: { tier: null, expiresAt: 0 },
      overlays: [],
      selectedOverlayId: null,
      spentDoccee: readNumericText('#lb-spent', ['docsx_doccee_spent', 'docceeSpent'])
    };
  }

  let studioState = loadStudioState();
  let musicPendingCallback = null;
  let overlayDragSession = null;

  function loadStudioState() {
    const fallback = createDefaultState();
    try {
      const raw = localStorage.getItem(getUserStateKey());
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        ...fallback,
        ...parsed,
        masterPass: { ...fallback.masterPass, ...(parsed.masterPass || {}) },
        unlockedItems: Array.isArray(parsed.unlockedItems) ? parsed.unlockedItems : [],
        overlays: Array.isArray(parsed.overlays) ? parsed.overlays : []
      };
    } catch {
      return fallback;
    }
  }

  function saveStudioState() {
    try {
      localStorage.setItem(getUserStateKey(), JSON.stringify(studioState));
    } catch {
      setStudioStatus('Could not persist studio state to localStorage.');
    }
  }

  function getDocceeBalance() {
    return readNumericText('#lb-balance', ['docsx_doccee_balance', 'docceeBalance']);
  }

  function setDocceeBalance(nextBalance, spentDelta = 0) {
    const safeBalance = Math.max(0, Math.floor(nextBalance));
    studioState.spentDoccee = Math.max(0, Math.floor((studioState.spentDoccee || 0) + spentDelta));

    const balEl = document.getElementById('lb-balance');
    if (balEl) balEl.textContent = `${safeBalance} 🪙`;
    const spentEl = document.getElementById('lb-spent');
    if (spentEl) spentEl.textContent = `${studioState.spentDoccee} 🪙`;

    localStorage.setItem('docsx_doccee_balance', String(safeBalance));
    localStorage.setItem('docsx_doccee_spent', String(studioState.spentDoccee));

    if (typeof window.onDocceeBalanceChanged === 'function') {
      window.onDocceeBalanceChanged(safeBalance, studioState.spentDoccee);
    }
    saveStudioState();
  }

  function setStudioStatus(message) {
    const statusEl = document.getElementById('mediaStatus');
    if (statusEl) statusEl.textContent = message;
  }

  function hasMasterAccess() {
    const pass = studioState.masterPass;
    if (!pass || !pass.tier) return false;
    if (pass.tier === 'permanent') return true;
    return Date.now() < Number(pass.expiresAt || 0);
  }

  function getMasterPassLabel() {
    if (!hasMasterAccess()) return 'Inactive';
    const pass = studioState.masterPass;
    if (pass.tier === 'permanent') return 'Permanent Active';
    const remMs = Math.max(0, Number(pass.expiresAt || 0) - Date.now());
    const hours = Math.floor(remMs / 3_600_000);
    const mins = Math.floor((remMs % 3_600_000) / 60_000);
    return `${pass.tier === '7d' ? '7-Day' : '24h'} (${hours}h ${mins}m left)`;
  }

  function isItemUnlocked(itemId) {
    if (hasMasterAccess()) return true;
    const emoji = CATALOG.emojis.find((x) => x.id === itemId);
    if (emoji?.free) return true;
    const svg = CATALOG.svgs.find((x) => x.id === itemId);
    if (svg?.free) return true;
    return studioState.unlockedItems.includes(itemId);
  }

  function hasEmojiPackOwned() {
    return hasMasterAccess() || CATALOG.emojis.every((e) => e.free || studioState.unlockedItems.includes(e.id));
  }

  function hasSvgPackOwned() {
    return hasMasterAccess() || CATALOG.svgs.every((s) => s.free || studioState.unlockedItems.includes(s.id));
  }

  function hasFullStickerPackOwned() {
    return hasEmojiPackOwned() && hasSvgPackOwned();
  }

  function chargeDoccee(cost, label) {
    const balance = getDocceeBalance();
    if (balance < cost) {
      setStudioStatus(`Need ${cost} DOCCEE for ${label} (balance: ${balance}).`);
      return false;
    }
    setDocceeBalance(balance - cost, cost);
    setStudioStatus(`Unlocked ${label} for ${cost} DOCCEE.`);
    return true;
  }

  function unlockIds(ids) {
    const set = new Set(studioState.unlockedItems);
    ids.forEach((id) => set.add(id));
    studioState.unlockedItems = Array.from(set);
    saveStudioState();
  }

  function purchaseBundle(bundleKey) {
    if (bundleKey === 'emojiPack') {
      if (hasEmojiPackOwned()) return setStudioStatus('Emojis Only Pack is already owned.');
      if (!chargeDoccee(PACK_PRICES.emojiPack, 'Emojis Only Pack')) return;
      unlockIds(CATALOG.emojis.map((e) => e.id));
    } else if (bundleKey === 'svgPack') {
      if (hasSvgPackOwned()) return setStudioStatus('SVG Only Pack is already owned.');
      if (!chargeDoccee(PACK_PRICES.svgPack, 'SVG Only Pack')) return;
      unlockIds(CATALOG.svgs.map((s) => s.id));
    } else if (bundleKey === 'fullStickerPack') {
      if (hasFullStickerPackOwned()) return setStudioStatus('Full Sticker Pack is already owned.');
      if (!chargeDoccee(PACK_PRICES.fullStickerPack, 'Full Sticker Pack')) return;
      unlockIds([...CATALOG.emojis.map((e) => e.id), ...CATALOG.svgs.map((s) => s.id)]);
    } else if (bundleKey === 'master24h') {
      if (!chargeDoccee(PACK_PRICES.master24h, 'Master Pack (24h)')) return;
      studioState.masterPass = { tier: '24h', expiresAt: Date.now() + 24 * 3_600_000 };
    } else if (bundleKey === 'master7d') {
      if (!chargeDoccee(PACK_PRICES.master7d, 'Master Pack (7 Days)')) return;
      studioState.masterPass = { tier: '7d', expiresAt: Date.now() + 7 * 24 * 3_600_000 };
    } else if (bundleKey === 'masterPerm') {
      if (studioState.masterPass?.tier === 'permanent') return setStudioStatus('Master Pack (Permanent) is already owned.');
      if (!chargeDoccee(PACK_PRICES.masterPerm, 'Master Pack (Permanent)')) return;
      studioState.masterPass = { tier: 'permanent', expiresAt: 0 };
    }
    saveStudioState();
    renderPickerGrid();
    renderPacksDrawer();
    syncHeaderBadges();
  }

  function requestMusicAccess(onGranted) {
    if (hasMasterAccess() || studioState.musicPermanent) {
      if (typeof onGranted === 'function') onGranted('permanent');
      return;
    }
    if (studioState.musicSessionCredit) {
      studioState.musicSessionCredit = false;
      saveStudioState();
      if (typeof onGranted === 'function') onGranted('once');
      return;
    }
    musicPendingCallback = onGranted || null;
    const modal = document.getElementById('docsxMusicGateModal');
    if (modal) modal.style.display = 'flex';
  }

  function resolveMusicPurchase(mode) {
    const modal = document.getElementById('docsxMusicGateModal');
    if (mode === 'once') {
      if (!chargeDoccee(MUSIC_PRICES.once, 'Music Track (One-Time)')) return;
      studioState.musicSessionCredit = true;
    } else if (mode === 'permanent') {
      if (!chargeDoccee(MUSIC_PRICES.permanent, 'Music Track (Permanent)')) return;
      studioState.musicPermanent = true;
    }
    saveStudioState();
    syncHeaderBadges();
    if (modal) modal.style.display = 'none';
    const cb = musicPendingCallback;
    musicPendingCallback = null;
    studioState.musicSessionCredit = false;
    saveStudioState();
    if (typeof cb === 'function') cb(mode);
  }

  function addOverlayFromCatalog(item) {
    if (!isItemUnlocked(item.id)) {
      if (!chargeDoccee(item.price, item.type === 'emoji' ? `Emoji ${item.char}` : item.label)) return;
      unlockIds([item.id]);
    }
    const overlay = {
      id: `ov_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      kind: item.type,
      value: item.type === 'emoji' ? item.char : item.dataUrl,
      label: item.label || item.char,
      x: 50,
      y: 50,
      scale: 1,
      rotation: 0,
      target: studioState.activeTab
    };
    studioState.overlays.push(overlay);
    studioState.selectedOverlayId = overlay.id;
    saveStudioState();
    renderOverlaysLayer();
    renderPickerGrid();
    window.dispatchEvent(new CustomEvent('docsx:overlays-changed', { detail: { overlays: studioState.overlays } }));
  }

  function deleteOverlay(overlayId) {
    studioState.overlays = studioState.overlays.filter((o) => o.id !== overlayId);
    if (studioState.selectedOverlayId === overlayId) studioState.selectedOverlayId = null;
    saveStudioState();
    renderOverlaysLayer();
    window.dispatchEvent(new CustomEvent('docsx:overlays-changed', { detail: { overlays: studioState.overlays } }));
  }

  function renderOverlaysLayer() {
    const layer = document.getElementById('docsxSharedOverlayLayer');
    if (!layer) return;

    layer.innerHTML = studioState.overlays
      .filter((ov) => ov.target === studioState.activeTab)
      .map((ov) => {
        const selected = ov.id === studioState.selectedOverlayId;
        const content =
          ov.kind === 'emoji'
            ? `<span style="font-size:44px;line-height:1;user-select:none;pointer-events:none;">${ov.value}</span>`
            : `<img src="${ov.value}" alt="${ov.label}" style="width:72px;height:72px;object-fit:contain;pointer-events:none;" draggable="false" />`;

        return `
          <div class="docsx-overlay-item ${selected ? 'is-selected' : ''}" data-ov-id="${ov.id}"
               style="left:${ov.x}%;top:${ov.y}%;transform:translate(-50%,-50%) scale(${ov.scale}) rotate(${ov.rotation}deg);">
            ${content}
            <button type="button" class="docsx-ov-handle docsx-ov-rotate" data-action="rotate" title="Rotate">↻</button>
            <button type="button" class="docsx-ov-handle docsx-ov-scale" data-action="scale" title="Resize">⤢</button>
            <button type="button" class="docsx-ov-handle docsx-ov-delete" data-action="delete" title="Delete">×</button>
          </div>
        `;
      })
      .join('');
  }

  function bindOverlayEvents() {
    document.addEventListener('pointerdown', (e) => {
      const handle = e.target.closest('.docsx-ov-handle');
      const itemEl = e.target.closest('.docsx-overlay-item');
      if (!itemEl) return;

      const ovId = itemEl.dataset.ovId;
      const overlay = studioState.overlays.find((o) => o.id === ovId);
      if (!overlay) return;

      studioState.selectedOverlayId = ovId;
      if (handle?.dataset.action === 'delete') {
        deleteOverlay(ovId);
        return;
      }

      const layer = document.getElementById('docsxSharedOverlayLayer');
      const rect = layer ? layer.getBoundingClientRect() : { left: 0, top: 0, width: 400, height: 300 };
      const centerX = rect.left + (overlay.x / 100) * rect.width;
      const centerY = rect.top + (overlay.y / 100) * rect.height;

      overlayDragSession = {
        mode: handle ? handle.dataset.action : 'move',
        overlay,
        layerRect: rect,
        centerX,
        centerY,
        startAngle: Math.atan2(e.clientY - centerY, e.clientX - centerX),
        startDist: Math.max(12, Math.hypot(e.clientX - centerX, e.clientY - centerY)),
        startScale: overlay.scale,
        startRotation: overlay.rotation
      };
      renderOverlaysLayer();
    });

    document.addEventListener('pointermove', (e) => {
      if (!overlayDragSession) return;
      const { mode, overlay, layerRect, centerX, centerY, startAngle, startDist, startScale, startRotation } = overlayDragSession;

      if (mode === 'move') {
        const x = ((e.clientX - layerRect.left) / Math.max(1, layerRect.width)) * 100;
        const y = ((e.clientY - layerRect.top) / Math.max(1, layerRect.height)) * 100;
        overlay.x = Math.min(95, Math.max(5, x));
        overlay.y = Math.min(95, Math.max(5, y));
      } else if (mode === 'scale') {
        const dist = Math.max(12, Math.hypot(e.clientX - centerX, e.clientY - centerY));
        overlay.scale = Math.min(3.2, Math.max(0.4, startScale * (dist / startDist)));
      } else if (mode === 'rotate') {
        const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        const deg = ((angle - startAngle) * 180) / Math.PI;
        overlay.rotation = (startRotation + deg + 360) % 360;
      }
      renderOverlaysLayer();
    });

    document.addEventListener('pointerup', () => {
      if (!overlayDragSession) return;
      overlayDragSession = null;
      saveStudioState();
    });
  }

  function renderPickerGrid() {
    const grid = document.getElementById('docsxPickerGrid');
    if (!grid) return;

    const list = studioState.pickerTab === 'emojis' ? CATALOG.emojis : CATALOG.svgs;
    grid.innerHTML = list
      .map((item) => {
        const unlocked = isItemUnlocked(item.id);
        const badge = unlocked
          ? `<span class="docsx-badge free">${item.free ? 'FREE' : 'OWNED'}</span>`
          : `<span class="docsx-badge locked">${item.price}</span>`;
        const visual =
          item.type === 'emoji'
            ? `<span style="font-size:24px;">${item.char}</span>`
            : `<img src="${item.dataUrl}" alt="${item.label}" style="width:28px;height:28px;object-fit:contain;" />`;
        return `
          <button type="button" class="docsx-picker-tile ${unlocked ? 'is-unlocked' : 'is-locked'}" data-item-id="${item.id}" title="${unlocked ? 'Add overlay' : `Unlock for ${item.price} DOCCEE`}">
            ${visual}
            ${badge}
          </button>
        `;
      })
      .join('');

    grid.querySelectorAll('.docsx-picker-tile').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.itemId;
        const item = CATALOG.emojis.find((x) => x.id === id) || CATALOG.svgs.find((x) => x.id === id);
        if (item) addOverlayFromCatalog(item);
      });
    });
  }

  function renderPacksDrawer() {
    const drawer = document.getElementById('docsxPacksDrawer');
    if (!drawer) return;

    const cards = [
      { key: 'emojiPack', title: 'Emojis Only Pack', desc: 'All 85 locked emojis', price: PACK_PRICES.emojiPack, owned: hasEmojiPackOwned() },
      { key: 'svgPack', title: 'SVG Only Pack', desc: 'All 90 locked masks', price: PACK_PRICES.svgPack, owned: hasSvgPackOwned() },
      { key: 'fullStickerPack', title: 'Full Sticker Pack', desc: '85 emojis + 90 masks', price: PACK_PRICES.fullStickerPack, owned: hasFullStickerPackOwned() },
      { key: 'master24h', title: 'Master Pack (24h)', desc: 'All features for 24 hours', price: PACK_PRICES.master24h, owned: false },
      { key: 'master7d', title: 'Master Pack (7 Days)', desc: 'All features for 1 week', price: PACK_PRICES.master7d, owned: false },
      { key: 'masterPerm', title: 'Master Pack (Permanent)', desc: 'All features forever', price: PACK_PRICES.masterPerm, owned: studioState.masterPass?.tier === 'permanent' }
    ];

    drawer.innerHTML = `
      <div class="docsx-packs-head">
        <div>
          <strong>DOCCEE Packs & Master Pass</strong>
          <div class="docsx-muted">Status: ${getMasterPassLabel()}</div>
        </div>
        <button type="button" id="docsxClosePacksBtn">✕</button>
      </div>
      <div class="docsx-packs-grid">
        ${cards
          .map(
            (c) => `
          <div class="docsx-pack-card">
            <div class="docsx-pack-title">${c.title}</div>
            <div class="docsx-muted">${c.desc}</div>
            <button type="button" class="docsx-pack-buy" data-bundle="${c.key}" ${c.owned ? 'disabled' : ''}>
              ${c.owned ? 'Owned' : `${c.price} DOCCEE`}
            </button>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    drawer.querySelector('#docsxClosePacksBtn')?.addEventListener('click', () => {
      studioState.packsOpen = false;
      drawer.style.display = 'none';
      saveStudioState();
    });

    drawer.querySelectorAll('.docsx-pack-buy').forEach((btn) => {
      btn.addEventListener('click', () => purchaseBundle(btn.dataset.bundle));
    });
  }

  function syncHeaderBadges() {
    const passBadge = document.getElementById('docsxPassBadge');
    if (passBadge) passBadge.textContent = `Pass: ${getMasterPassLabel()}`;
    const musicBadge = document.getElementById('docsxMusicBadge');
    if (musicBadge) {
      musicBadge.textContent =
        hasMasterAccess() || studioState.musicPermanent ? 'Music: Permanent' : 'Music: 25 / 500';
    }
  }

  function injectStudioStyles() {
    if (document.getElementById('docsxMediaStudioStyles')) return;
    const style = document.createElement('style');
    style.id = 'docsxMediaStudioStyles';
    style.textContent = `
      .docsx-studio-shell { background:#f8fafc; color:#0f172a; border:1px solid #e2e8f0; border-radius:14px; padding:14px; display:flex; flex-direction:column; gap:12px; }
      .docsx-topbar { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; }
      .docsx-switcher { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
      .docsx-packs-btn { padding:6px 10px; font-size:12px; border-radius:8px; border:1px solid #cbd5e1; background:#ffffff; color:#0f172a; cursor:pointer; font-weight:600; }
      .docsx-workspace { display:flex; gap:12px; min-height:420px; position:relative; }
      .docsx-rail { width:62px; flex-shrink:0; max-height:460px; overflow-y:auto; background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:8px 6px; display:flex; flex-direction:column; gap:8px; align-items:center; }
      .docsx-rail-btn { width:44px; height:44px; border-radius:10px; border:1px solid #e2e8f0; background:#f8fafc; color:#0f172a; display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:18px; }
      .docsx-rail-btn.is-active { border-color:#2563eb; background:#eff6ff; color:#1d4ed8; }
      .docsx-stage-wrap { flex:1; position:relative; background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:12px; display:flex; flex-direction:column; gap:12px; overflow:hidden; }
      .docsx-overlay-layer { position:relative; flex:1; min-height:140px; border:1px dashed #cbd5e1; border-radius:10px; background:#f1f5f9; overflow:hidden; }
      .docsx-overlay-item { position:absolute; cursor:grab; padding:4px; border:1px solid transparent; }
      .docsx-overlay-item.is-selected { border-color:#2563eb; background:rgba(37,99,235,0.06); border-radius:8px; }
      .docsx-ov-handle { position:absolute; width:20px; height:20px; border-radius:999px; border:1px solid #cbd5e1; background:#ffffff; color:#0f172a; font-size:11px; display:none; align-items:center; justify-content:center; cursor:pointer; }
      .docsx-overlay-item.is-selected .docsx-ov-handle { display:flex; }
      .docsx-ov-rotate { top:-10px; left:-10px; }
      .docsx-ov-scale { bottom:-10px; right:-10px; }
      .docsx-ov-delete { top:-10px; right:-10px; background:#fee2e2; color:#991b1b; border-color:#fca5a5; }
      .docsx-packs-drawer, .docsx-picker-drawer { background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:12px; display:flex; flex-direction:column; gap:10px; }
      .docsx-packs-head { display:flex; justify-content:space-between; align-items:center; }
      .docsx-packs-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(170px,1fr)); gap:10px; }
      .docsx-pack-card { border:1px solid #e2e8f0; border-radius:10px; padding:10px; display:flex; flex-direction:column; gap:6px; background:#f8fafc; }
      .docsx-pack-title { font-weight:700; font-size:13px; }
      .docsx-pack-buy { padding:7px 10px; border-radius:8px; border:none; background:#2563eb; color:#ffffff; font-weight:600; font-size:12px; cursor:pointer; }
      .docsx-pack-buy:disabled { background:#94a3b8; cursor:default; }
      .docsx-picker-tabs { display:flex; gap:8px; }
      .docsx-picker-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(62px,1fr)); gap:8px; max-height:220px; overflow-y:auto; }
      .docsx-picker-tile { position:relative; border:1px solid #e2e8f0; border-radius:10px; background:#f8fafc; padding:8px; display:flex; align-items:center; justify-content:center; cursor:pointer; }
      .docsx-badge { position:absolute; bottom:2px; right:3px; font-size:9px; padding:1px 4px; border-radius:4px; font-weight:700; }
      .docsx-badge.free { background:#dcfce7; color:#166534; }
      .docsx-badge.locked { background:#fef3c7; color:#92400e; }
      .docsx-muted { color:#64748b; font-size:12px; }
      .docsx-modal-backdrop { display:none; position:fixed; inset:0; background:rgba(2,6,23,0.65); align-items:center; justify-content:center; z-index:9999; padding:16px; }
      .docsx-modal-card { background:#ffffff; color:#0f172a; border-radius:14px; padding:18px; width:min(360px,92vw); display:flex; flex-direction:column; gap:10px; box-shadow:0 20px 40px rgba(0,0,0,0.3); }
    `;
    document.head.appendChild(style);
  }

  function renderMediaStudioHub() {
    const mediaSection = document.getElementById('mediaSection');
    if (!mediaSection) return;

    injectStudioStyles();
    studioState = loadStudioState();

    mediaSection.innerHTML = `
      <div class="docsx-studio-shell">
        <div class="docsx-topbar">
          <div class="docsx-switcher">
            <h2 style="margin:0 8px 0 0;font-size:18px;">🎨 Media Studio</h2>
            <button type="button" id="btnImgTab" style="background:#2563eb;color:#ffffff;border:none;border-radius:8px;padding:7px 12px;cursor:pointer;font-weight:600;">🖼️ Image Editor</button>
            <button type="button" id="btnVidTab" style="background:#e2e8f0;color:#0f172a;border:none;border-radius:8px;padding:7px 12px;cursor:pointer;font-weight:600;">🎬 Video Tools</button>
            <button type="button" id="docsxPacksToggleBtn" class="docsx-packs-btn">Packs</button>
            <button type="button" id="docsxTopExportBtn" class="docsx-packs-btn">Export</button>
            <span id="mediaStatus" class="docsx-muted">Ready</span>
          </div>
          <div style="display:flex;gap:8px;align-items:center;font-size:12px;">
            <span id="docsxPassBadge" class="docsx-muted">Pass: Inactive</span>
            <span id="docsxMusicBadge" class="docsx-muted">Music: 25 / 500</span>
          </div>
        </div>

        <div id="docsxPacksDrawer" class="docsx-packs-drawer" style="display:${studioState.packsOpen ? 'block' : 'none'};"></div>

        <div class="docsx-workspace">
          <aside class="docsx-rail" aria-label="Media Studio Tool Rail">
            <button type="button" class="docsx-rail-btn is-active" data-rail-tool="select" title="Select / Transform">↖</button>
            <button type="button" class="docsx-rail-btn" data-rail-tool="stickerPicker" title="Stickers & Emojis">
              <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <circle cx="13" cy="14" r="9.5" stroke="currentColor" stroke-width="2"/>
                <circle cx="9.8" cy="12" r="1.3" fill="currentColor"/>
                <circle cx="16.2" cy="12" r="1.3" fill="currentColor"/>
                <path d="M9.5 16.5c1.1 1.7 5.9 1.7 7 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                <path d="M23.5 4.5v5M21 7h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
            <button type="button" class="docsx-rail-btn" data-rail-tool="library" title="Drafts & Completed">📚</button>
            <button type="button" class="docsx-rail-btn" data-rail-tool="filters" title="Color & Vintage Modes">🎨</button>
            <button type="button" class="docsx-rail-btn" data-rail-tool="crop" title="Crop">✂️</button>
            <button type="button" class="docsx-rail-btn" data-rail-tool="text" title="Text">T</button>
            <button type="button" class="docsx-rail-btn" data-rail-tool="music" title="Music Track">🎵</button>
            <button type="button" class="docsx-rail-btn" data-rail-tool="export" title="Export">⬇</button>
          </aside>

          <div class="docsx-stage-wrap">
            <div id="docsxSharedOverlayLayer" class="docsx-overlay-layer"></div>
            <div id="imageEditorView" style="display:flex;flex-direction:column;gap:12px;"></div>
            <div id="videoEditorView" style="display:none;flex-direction:column;gap:12px;"></div>

            <div id="docsxPickerDrawer" class="docsx-picker-drawer" style="display:${studioState.pickerOpen ? 'block' : 'none'};">
              <div class="docsx-picker-tabs">
                <button type="button" class="docsx-packs-btn" data-picker-tab="emojis">Emojis (100)</button>
                <button type="button" class="docsx-packs-btn" data-picker-tab="svgs">SVG Masks (100)</button>
              </div>
              <div id="docsxPickerGrid" class="docsx-picker-grid"></div>
            </div>
          </div>
        </div>
      </div>

      <div id="docsxMusicGateModal" class="docsx-modal-backdrop">
        <div class="docsx-modal-card">
          <strong>Unlock Music Track</strong>
          <p class="docsx-muted" style="margin:0;">Choose a one-time session pass or unlock permanent access for your account.</p>
          <button type="button" id="docsxMusicOnceBtn" class="docsx-packs-btn">Use Once — 25 DOCCEE</button>
          <button type="button" id="docsxMusicPermBtn" class="docsx-pack-buy">Unlock Forever — 500 DOCCEE</button>
          <button type="button" id="docsxMusicCancelBtn" class="docsx-packs-btn">Cancel</button>
        </div>
      </div>
    `;

    bindStudioControls();
    renderPacksDrawer();
    renderPickerGrid();
    renderOverlaysLayer();
    syncHeaderBadges();

    if (typeof window.initImageEditorUI === 'function') window.initImageEditorUI();
    if (typeof window.initVideoEditorUI === 'function') window.initVideoEditorUI();

    applyTabVisualState(studioState.activeTab === 'video' ? 'video' : 'image');
  }

  function applyTabVisualState(normalized) {
    studioState.activeTab = normalized;
    saveStudioState();

    const imgBtn = document.getElementById('btnImgTab');
    const vidBtn = document.getElementById('btnVidTab');
    const imgView = document.getElementById('imageEditorView');
    const vidView = document.getElementById('videoEditorView');

    if (imgBtn) {
      imgBtn.style.background = normalized === 'image' ? '#2563eb' : '#e2e8f0';
      imgBtn.style.color = normalized === 'image' ? '#ffffff' : '#0f172a';
    }
    if (vidBtn) {
      vidBtn.style.background = normalized === 'video' ? '#2563eb' : '#e2e8f0';
      vidBtn.style.color = normalized === 'video' ? '#ffffff' : '#0f172a';
    }
    if (imgView) imgView.style.display = normalized === 'image' ? 'flex' : 'none';
    if (vidView) vidView.style.display = normalized === 'video' ? 'flex' : 'none';

    renderOverlaysLayer();
    window.dispatchEvent(new CustomEvent('docsx:overlays-changed', { detail: { overlays: studioState.overlays } }));
  }

  async function switchMediaTab(tab) {
    const normalized = tab === 'video' ? 'video' : 'image';
    if (normalized === studioState.activeTab) return;

    const currentGuard =
      studioState.activeTab === 'image' ? window.DocsXImageEditor?.guardLeave : window.DocsXVideoEditor?.guardLeave;

    if (typeof currentGuard === 'function') {
      const allowed = await currentGuard(() => applyTabVisualState(normalized));
      if (!allowed) return;
      return;
    }
    applyTabVisualState(normalized);
  }

  async function guardSectionLeave(onConfirmLeave) {
    const currentGuard =
      studioState.activeTab === 'image' ? window.DocsXImageEditor?.guardLeave : window.DocsXVideoEditor?.guardLeave;
    if (typeof currentGuard === 'function') {
      return currentGuard(onConfirmLeave);
    }
    onConfirmLeave?.();
    return true;
  }

  function exportActiveMediaFromStudio() {
    if (studioState.activeTab === 'video') {
      if (typeof window.DocsXVideoEditor?.exportVideo === 'function') {
        window.DocsXVideoEditor.exportVideo();
        return;
      }
      document.getElementById('vidExportBtn')?.click();
      return;
    }

    if (typeof window.DocsXImageEditor?.exportPNG === 'function') {
      window.DocsXImageEditor.exportPNG();
      return;
    }
    document.getElementById('imgExportPngBtn')?.click();
  }

  function bindStudioControls() {
    document.getElementById('btnImgTab')?.addEventListener('click', () => switchMediaTab('image'));
    document.getElementById('btnVidTab')?.addEventListener('click', () => switchMediaTab('video'));

    document.getElementById('docsxPacksToggleBtn')?.addEventListener('click', () => {
      studioState.packsOpen = !studioState.packsOpen;
      const drawer = document.getElementById('docsxPacksDrawer');
      if (drawer) drawer.style.display = studioState.packsOpen ? 'block' : 'none';
      renderPacksDrawer();
      saveStudioState();
    });

    document.getElementById('docsxTopExportBtn')?.addEventListener('click', exportActiveMediaFromStudio);

    document.querySelectorAll('[data-picker-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        studioState.pickerTab = btn.dataset.pickerTab;
        renderPickerGrid();
        saveStudioState();
      });
    });

    document.querySelectorAll('[data-rail-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tool = btn.dataset.railTool;
        studioState.activeTool = tool;
        document.querySelectorAll('.docsx-rail-btn').forEach((b) => b.classList.toggle('is-active', b === btn));

        if (tool === 'stickerPicker') {
          studioState.pickerOpen = !studioState.pickerOpen;
          const drawer = document.getElementById('docsxPickerDrawer');
          if (drawer) drawer.style.display = studioState.pickerOpen ? 'block' : 'none';
          renderPickerGrid();
          saveStudioState();
          return;
        }

        if (tool === 'library') {
          openVaultDrawer({
            kind: studioState.activeTab,
            onResume: (rec) => {
              if (rec.kind === 'image') {
                applyTabVisualState('image');
                window.DocsXImageEditor?.loadRecord?.(rec);
              } else {
                applyTabVisualState('video');
                window.DocsXVideoEditor?.loadRecord?.(rec);
              }
            }
          });
          return;
        }

        if (tool === 'music') {
          requestMusicAccess(() => {
            applyTabVisualState('video');
            document.getElementById('musicUploadInput')?.click();
          });
          return;
        }

        if (tool === 'export') {
          exportActiveMediaFromStudio();
          return;
        }

        window.dispatchEvent(
          new CustomEvent('docsx:tool-selected', { detail: { tab: studioState.activeTab, tool } })
        );
      });
    });

    document.getElementById('docsxMusicOnceBtn')?.addEventListener('click', () => resolveMusicPurchase('once'));
    document.getElementById('docsxMusicPermBtn')?.addEventListener('click', () => resolveMusicPurchase('permanent'));
    document.getElementById('docsxMusicCancelBtn')?.addEventListener('click', () => {
      const modal = document.getElementById('docsxMusicGateModal');
      if (modal) modal.style.display = 'none';
      musicPendingCallback = null;
    });
  }

  bindOverlayEvents();

  window.switchMediaTab = switchMediaTab;
  window.renderMediaStudioHub = renderMediaStudioHub;
  window.DocsXMediaStudio = {
    getState: () => studioState,
    setStudioStatus,
    requestMusicAccess,
    guardSectionLeave,
    exportActiveMedia: exportActiveMediaFromStudio,
    openLibrary: (kind) =>
      openVaultDrawer({
        kind: kind || studioState.activeTab,
        onResume: (rec) => {
          if (rec.kind === 'image') {
            applyTabVisualState('image');
            window.DocsXImageEditor?.loadRecord?.(rec);
          } else {
            applyTabVisualState('video');
            window.DocsXVideoEditor?.loadRecord?.(rec);
          }
        }
      })
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderMediaStudioHub);
  } else {
    renderMediaStudioHub();
  }
})();
