(() => {
  const HUB_VERSION = 'v2.36.4';
  const STORAGE_PREFIX = 'docsx_hub_v2364_';

  const ALCHEMY_ELEMENTS = [
    { id: 'fire', name: 'Fire', icon: '🔥', tier: 0 },
    { id: 'water', name: 'Water', icon: '💧', tier: 0 },
    { id: 'earth', name: 'Earth', icon: '🌱', tier: 0 },
    { id: 'air', name: 'Air', icon: '💨', tier: 0 },
    { id: 'doccee', name: 'DOCCEE', icon: '🪙', tier: 0 },
    { id: 'tech', name: 'Tech', icon: '💻', tier: 0 }
  ];

  const ALCHEMY_RECIPES = [
    ['fire', 'water', 'steam', 'Steam', '💨'],
    ['fire', 'earth', 'lava', 'Lava', '🌋'],
    ['water', 'earth', 'mud', 'Mud', '🌿'],
    ['air', 'earth', 'dust', 'Dust', '🌫️'],
    ['fire', 'air', 'lightning', 'Lightning', '⚡'],
    ['water', 'air', 'cloud', 'Cloud', '☁️'],
    ['earth', 'water', 'plant', 'Plant', '🪴'],
    ['fire', 'stone', 'metal', 'Metal', '⚙️'],
    ['earth', 'earth', 'stone', 'Stone', '🪨'],
    ['water', 'water', 'ocean', 'Ocean', '🌊'],
    ['air', 'air', 'wind', 'Wind', '🍃'],
    ['fire', 'fire', 'plasma', 'Plasma', '✨'],
    ['metal', 'lightning', 'circuit', 'Circuit', '🔌'],
    ['circuit', 'tech', 'chip', 'Chip', '🧩'],
    ['chip', 'metal', 'console', 'Console', '🕹️'],
    ['console', 'lightning', 'ps5', 'PS5', '🎮'],
    ['doccee', 'tech', 'ps5', 'PS5', '🎮'],
    ['doccee', 'doccee', 'vault', 'Vault', '🏦'],
    ['vault', 'tech', 'ledger', 'Ledger', '📒'],
    ['steam', 'metal', 'engine', 'Engine', '🚂'],
    ['lava', 'water', 'obsidian', 'Obsidian', '⬛'],
    ['plant', 'earth', 'forest', 'Forest', '🌲'],
    ['cloud', 'lightning', 'storm', 'Storm', '⛈️'],
    ['metal', 'air', 'blade', 'Blade', '🗡️'],
    ['blade', 'lightning', 'shadow_edge', 'Shadow Edge', '⚔️'],
    ['stone', 'fire', 'forge', 'Forge', '⚒️'],
    ['forge', 'metal', 'armor', 'Armor', '🛡️'],
    ['water', 'cold', 'ice', 'Ice', '🧊'],
    ['air', 'ice', 'frost', 'Frost', '❄️'],
    ['tech', 'air', 'signal', 'Signal', '📡'],
    ['signal', 'chip', 'controller', 'Controller', '🎛️'],
    ['controller', 'doccee', 'ps5', 'PS5', '🎮'],
    ['plant', 'fire', 'ash', 'Ash', '炭'],
    ['ash', 'water', 'clay', 'Clay', '🏺'],
    ['clay', 'fire', 'brick', 'Brick', '🧱'],
    ['brick', 'brick', 'wall', 'Wall', '🏯'],
    ['glass', 'light', 'lens', 'Lens', '🔬'],
    ['sand', 'fire', 'glass', 'Glass', '🪟'],
    ['stone', 'air', 'sand', 'Sand', '⏳'],
    ['metal', 'water', 'rust', 'Rust', '🟤'],
    ['energy', 'metal', 'battery', 'Battery', '🔋'],
    ['lightning', 'tech', 'energy', 'Energy', '🔆'],
    ['energy', 'air', 'sound', 'Sound', '🔊'],
    ['sound', 'tech', 'asmr_wave', 'ASMR Wave', '🎧'],
    ['asmr_wave', 'controller', 'controller_asmr', 'Controller ASMR', '🎚️'],
    ['doccee', 'fire', 'gold', 'Gold', '🥇'],
    ['gold', 'tech', 'mint', 'Mint', '💎'],
    ['mint', 'doccee', 'doccee_pattern', 'DOCCEE Pattern', '💠'],
    ['ocean', 'earth', 'island', 'Island', '🏝️'],
    ['island', 'plant', 'jungle', 'Jungle', '🌴'],
    ['forest', 'life', 'beast', 'Beast', '🐉'],
    ['energy', 'water', 'life', 'Life', '🧬'],
    ['light', 'air', 'sun', 'Sun', '☀️'],
    ['fire', 'dust', 'spark', 'Spark', '🎇'],
    ['spark', 'metal', 'wire', 'Wire', '🧵'],
    ['wire', 'chip', 'sensor', 'Sensor', '📟'],
    ['sensor', 'console', 'vr', 'VR', '🥽'],
    ['vr', 'doccee', 'arcade', 'Arcade', '👾'],
    ['arcade', 'ps5', 'hub_core', 'Hub Core', '💠'],
    ['obsidian', 'blade', 'katana', 'Katana', '🗾'],
    ['katana', 'wind', 'slash', 'Slash', '🌀'],
    ['ice', 'stone', 'glacier', 'Glacier', '🏔️'],
    ['storm', 'ocean', 'tsunami', 'Tsunami', '🌊'],
    ['dust', 'gravity', 'meteor', 'Meteor', '☄️'],
    ['metal', 'gravity', 'orbit', 'Orbit', '🛰️'],
    ['orbit', 'tech', 'satellite', 'Satellite', '📡'],
    ['light', 'glass', 'prism', 'Prism', '🌈'],
    ['prism', 'sound', 'harmony', 'Harmony', '🎶'],
    ['harmony', 'tech', 'synth', 'Synth', '🎹'],
    ['brick', 'gravity', 'tower', 'Tower', '🗼'],
    ['tower', 'cloud', 'sky', 'Sky', '🌌'],
    ['sky', 'sun', 'day', 'Day', '🌅'],
    ['sky', 'obsidian', 'night', 'Night', '🌃'],
    ['night', 'light', 'star', 'Star', '⭐'],
    ['star', 'star', 'galaxy', 'Galaxy', '🌌'],
    ['galaxy', 'doccee', 'cosmos', 'Cosmos', '🪐'],
    ['cosmos', 'engine', 'warp', 'Warp', '🚀'],
    ['fire', 'ice', 'vapor', 'Vapor', '♨️'],
    ['mud', 'sun', 'ceramic', 'Ceramic', '🫖'],
    ['wood', 'fire', 'coal', 'Coal', '🪨'],
    ['plant', 'earth', 'wood', 'Wood', '🪵'],
    ['wood', 'blade', 'plank', 'Plank', '📐'],
    ['plank', 'metal', 'bridge', 'Bridge', '🌉'],
    ['bridge', 'gold', 'crown', 'Crown', '👑'],
    ['crown', 'doccee', 'royalty', 'Royalty', '🏛️'],
    ['sound', 'water', 'echo', 'Echo', '🔔'],
    ['echo', 'metal', 'chime', 'Chime', '🎐'],
    ['light', 'water', 'rainbow', 'Rainbow', '🌈'],
    ['rainbow', 'doccee', 'prism_coin', 'Prism Coin', '🪙'],
    ['stone', 'life', 'fossil', 'Fossil', '🦴'],
    ['fossil', 'tech', 'dna', 'DNA', '🧬'],
    ['dna', 'energy', 'mutant', 'Mutant', '☣️'],
    ['metal', 'fire', 'slag', 'Slag', '🧯'],
    ['slag', 'air', 'pumice', 'Pumice', '🪨'],
    ['wind', 'sand', 'dune', 'Dune', '🏜️'],
    ['dune', 'water', 'oasis', 'Oasis', '🌴'],
    ['oasis', 'life', 'lotus', 'Lotus', '🪷'],
    ['lotus', 'light', 'zen', 'Zen', '🧘'],
    ['zen', 'asmr_wave', 'nirvana', 'Nirvana', '🕉️'],
    ['tech', 'doccee', 'protocol', 'Protocol', '📜'],
    ['protocol', 'ledger', 'block', 'Block', '🧊'],
    ['block', 'block', 'chain', 'Chain', '⛓️'],
    ['chain', 'doccee', 'mainnet', 'Mainnet', '🌐'],
    ['mainnet', 'ps5', 'omni_rig', 'Omni Rig', '🖥️']
  ];

  const RIDDLE_BANK = [
    {
      q: 'I have keys that open no locks, space with no room, and you can enter without walking. What am I?',
      hint: 'You use it on PCs and terminals every day.',
      options: ['Keyboard', 'Compass', 'Map', 'Cipher'],
      answer: 0
    },
    {
      q: 'The more you take away from me, the larger I become. What am I?',
      hint: 'Think of digging in dirt or stone.',
      options: ['Shadow', 'Hole', 'Echo', 'Debt'],
      answer: 1
    },
    {
      q: 'I speak without a mouth and hear without ears. I have no body, but come alive with wind.',
      hint: 'Shout near a cliff or canyon.',
      options: ['Radio', 'Timer', 'Echo', 'Static'],
      answer: 2
    },
    {
      q: 'What has hands, a face, and numbers, yet cannot hold anything?',
      hint: 'It ticks without moving.',
      options: ['Statue', 'Mirror', 'Clock', 'Calendar'],
      answer: 2
    },
    {
      q: 'What can travel around the world while staying in a single corner?',
      hint: 'It sits on envelopes.',
      options: ['Satellite', 'Stamp', 'Cloud', 'Dust'],
      answer: 1
    },
    {
      q: 'Forward I am heavy, backward I am not. What am I?',
      hint: 'Read the word backwards.',
      options: ['Ton', 'Iron', 'Anchor', 'Lead'],
      answer: 0
    }
  ];

  const DOCSX_GAMES = [
    { id: 'alchemy', name: 'Craft Alchemy', icon: '🧪', reward: 70, desc: 'Drag 2 elements to fuse 100+ logical creations. PS5 unlocks Controller ASMR.', start: startCraftAlchemy },
    { id: 'asmr', name: 'Controller ASMR', icon: '🎛️', reward: 45, desc: 'Press the controller silhouette triggers with pointerdown click audio.', start: startControllerASMR },
    { id: 'blockblast', name: 'Block Blast', icon: '🟦', reward: 75, desc: '2–6 random rows, 1/3/5 HP bricks, cursor/touch paddle & ball.', start: startBlockBlast },
    { id: 'lanerush', name: 'Lane Rush', icon: '🏎️', reward: 85, desc: '3 lanes + traffic. A/S/D/W or swipe. Live level progression.', start: startLaneRush },
    { id: 'tetris', name: 'Tetris', icon: '🧱', reward: 80, desc: 'Real tetrominoes, soft/hard drop separation, live level tracking.', start: startTetris },
    { id: 'riddleworld', name: 'Riddle World', icon: '🔐', reward: 120, cost: 100, desc: '100 DOCCEE entry. Hint + 4 options (tap, left-click, or 1–4).', start: startRiddleWorld },
    { id: 'shadowblade', name: 'Shadow Blade', icon: '⚔️', reward: 80, desc: 'Upward angled throws from a boundary line. Hold-click/swipe 10+ targets.', start: startShadowBlade },
    { id: 'tilematch', name: 'Tile Match', icon: '🀄', reward: 90, desc: '50 shuffled levels; 9×9 finale awards 300 DOCCEE.', start: startTileMatch },
    { id: 'stackjump', name: 'Stack Jump', icon: '🪜', reward: 70, desc: 'Space or tap. Left/right blocks with accurate landing hitboxes.', start: startStackJump },
    { id: 'pulsetiles', name: 'Pulse Tiles', icon: '🎹', reward: 65, desc: 'Expanded 3×3 or 4×4 rhythm grid.', start: startPulseTiles }
  ];

  let activeGameCleanup = null;
  let activeKeyHandler = null;
  let audioCtx = null;

  function playClickSound(freq = 520, dur = 0.045) {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch {}
  }

  function getUserKey(suffix) {
    const u = (typeof currentUser !== 'undefined' && currentUser) ? String(currentUser).toLowerCase() : 'guest';
    return `${STORAGE_PREFIX}${u}_${suffix}`;
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  function getHubStats() {
    if (typeof currentUser !== 'undefined' && currentUser && typeof gameState !== 'undefined' && gameState) {
      return { coins: gameState.docceeBalance ?? 0, wins: gameState.gamesWon ?? 0 };
    }
    return {
      coins: parseInt(localStorage.getItem('docsx_doccee_balance') || localStorage.getItem('docceeBalance') || '0', 10),
      wins: parseInt(localStorage.getItem('gamesWon') || '0', 10)
    };
  }

  function awardDoccees(amount, gameName) {
    if (typeof recordGameWin === 'function' && typeof currentUser !== 'undefined' && currentUser) {
      recordGameWin(gameName, amount);
    } else {
      const nextCoins = parseInt(localStorage.getItem('docsx_doccee_balance') || localStorage.getItem('docceeBalance') || '0', 10) + amount;
      const nextWins = parseInt(localStorage.getItem('gamesWon') || '0', 10) + 1;
      localStorage.setItem('docceeBalance', String(nextCoins));
      localStorage.setItem('docsx_doccee_balance', String(nextCoins));
      localStorage.setItem('gamesWon', String(nextWins));
      if (typeof window.onDocceeBalanceChanged === 'function') {
        const spent = parseInt(localStorage.getItem('docsx_doccee_spent') || '0', 10);
        window.onDocceeBalanceChanged(nextCoins, spent);
      }
      alert(`🎉 You won ${amount} DOCCEE in ${gameName}!`);
    }
    closeGameOverlay();
    initGamingHubUI();
  }

  function grantBonus(amount, label) {
    if (typeof window.grantDocceeBonus === 'function') {
      window.grantDocceeBonus(amount, label);
    } else {
      awardDoccees(amount, label);
    }
  }

  function ensureOverlay() {
    let overlay = document.getElementById('docsxGameOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'docsxGameOverlay';
      overlay.style.cssText = `
        position:fixed;inset:0;z-index:5000;display:none;flex-direction:column;
        background:#0b1020;color:#e2e8f0;padding:18px;overflow:auto;
      `;
      document.body.appendChild(overlay);
    }
    return overlay;
  }

  function closeGameOverlay() {
    if (typeof activeGameCleanup === 'function') {
      try { activeGameCleanup(); } catch {}
      activeGameCleanup = null;
    }
    if (activeKeyHandler) {
      window.removeEventListener('keydown', activeKeyHandler);
      activeKeyHandler = null;
    }
    const overlay = document.getElementById('docsxGameOverlay');
    if (overlay) {
      overlay.style.display = 'none';
      overlay.innerHTML = '';
    }
  }

  function overlayShell(title, subtitle, bodyHtml) {
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid #1e293b;margin-bottom:14px;">
        <div>
          <h2 style="margin:0;font-size:20px;color:#93c5fd;">${title}</h2>
          <div style="font-size:12px;color:#94a3b8;">${subtitle}</div>
        </div>
        <button type="button" id="docsxCloseGameBtn" style="background:#ef4444;color:#fff;border:none;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;">✕ Exit</button>
      </div>
      <div id="docsxGameStage" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:0;">
        ${bodyHtml}
      </div>
    `;
  }

  function bindOverlayClose() {
    document.getElementById('docsxCloseGameBtn')?.addEventListener('click', () => {
      closeGameOverlay();
      initGamingHubUI();
    });
  }

  function initGamingHubUI() {
    const container = document.getElementById('gamingHubView');
    if (!container) return;

    const { coins, wins } = getHubStats();
    const asmrUnlocked = !!loadJson(getUserKey('asmr_unlocked'), false);
    const tileMax = loadJson(getUserKey('tile_max_level'), 1);

    const cardsHtml = DOCSX_GAMES.map((g, i) => {
      const tag = g.cost ? `${g.cost} 🪙 Entry` : `+${g.reward} 🪙`;
      const extra = g.id === 'asmr'
        ? `<div style="font-size:11px;color:${asmrUnlocked ? '#4ade80' : '#94a3b8'};margin-top:6px;">${asmrUnlocked ? 'Unlocked via PS5' : 'Craft PS5 in Alchemy to unlock'}</div>`
        : g.id === 'tilematch'
          ? `<div style="font-size:11px;color:#93c5fd;margin-top:6px;">Reached Level ${tileMax} / 50</div>`
          : '';

      return `
        <div style="background:#111827;border:1px solid #334155;padding:14px;border-radius:10px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <h4 style="margin:0;color:#93c5fd;font-size:15px;">${g.icon} ${g.name}</h4>
              <span style="font-size:12px;color:#fde047;font-weight:700;">${tag}</span>
            </div>
            <p style="font-size:12px;color:#cbd5e1;margin:0;line-height:1.45;">${g.desc}</p>
            ${extra}
          </div>
          <button type="button" onclick="launchDocsXGame(${i})" style="background:#2563eb;color:#fff;padding:9px 12px;border:none;border-radius:8px;font-weight:700;cursor:pointer;">Play Fullscreen</button>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div style="background:#0f172a;padding:20px;border-radius:12px;border:1px solid #334155;display:flex;flex-direction:column;gap:18px;flex:1;color:#e2e8f0;">
        <div style="display:flex;justify-content:space-between;align-items:center;background:#111827;padding:15px;border-radius:10px;border:1px solid #334155;flex-wrap:wrap;gap:10px;">
          <div>
            <h3 style="margin:0;color:#93c5fd;">🎮 Docs X Gaming Hub <span style="font-size:12px;color:#94a3b8;font-weight:600;">${HUB_VERSION}</span></h3>
            <p style="margin:4px 0 0;font-size:13px;color:#94a3b8;">Full-screen overlays, earned progression, zero manual rebirth spam.</p>
          </div>
          <div style="text-align:right;">
            <div style="font-size:16px;font-weight:800;color:#fde047;">🪙 ${coins} DOCCEE</div>
            <div style="font-size:12px;color:#94a3b8;">Games Won: ${wins}</div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;">
          ${cardsHtml}
        </div>
      </div>
    `;
  }

  function launchDocsXGame(index) {
    const game = DOCSX_GAMES[index];
    if (!game) return;
    closeGameOverlay();

    if (game.cost) {
      if (typeof spendDoccee === 'function' && currentUser) {
        if (!spendDoccee(game.cost)) {
          alert(`You need ${game.cost} DOCCEE to enter ${game.name}.`);
          return;
        }
      } else {
        const bal = parseInt(localStorage.getItem('docsx_doccee_balance') || localStorage.getItem('docceeBalance') || '0', 10);
        if (bal < game.cost) {
          alert(`You need ${game.cost} DOCCEE to enter ${game.name}.`);
          return;
        }
        const next = bal - game.cost;
        localStorage.setItem('docceeBalance', String(next));
        localStorage.setItem('docsx_doccee_balance', String(next));
        if (typeof window.onDocceeBalanceChanged === 'function') {
          window.onDocceeBalanceChanged(next, parseInt(localStorage.getItem('docsx_doccee_spent') || '0', 10) + game.cost);
        }
      }
    }

    const overlay = ensureOverlay();
    overlay.style.display = 'flex';
    game.start(overlay, game.reward, game.name);
    bindOverlayClose();
  }

  // 1. Craft Alchemy (2-ingredient drag-and-drop + 100+ chain + DOCCEE pattern + PS5 -> ASMR)
  function startCraftAlchemy(overlay, reward, name) {
    const saved = loadJson(getUserKey('alchemy_discovered'), ALCHEMY_ELEMENTS.map(e => e.id));
    const discovered = new Set(saved);
    const patternPaid = new Set(loadJson(getUserKey('alchemy_patterns'), []));

    const catalog = new Map();
    ALCHEMY_ELEMENTS.forEach(e => catalog.set(e.id, e));
    ALCHEMY_RECIPES.forEach(([a, b, outId, outName, icon]) => {
      if (!catalog.has(outId)) catalog.set(outId, { id: outId, name: outName, icon });
    });

    const recipeMap = new Map();
    ALCHEMY_RECIPES.forEach(([a, b, outId]) => {
      recipeMap.set([a, b].sort().join('+'), outId);
    });

    let slots = [null, null];
    let statusMsg = 'Drag 2 elements into Slot A and Slot B (or tap to fill).';
    let draggedId = null;

    const render = () => {
      const items = Array.from(discovered).map(id => catalog.get(id)).filter(Boolean);
      const slotHtml = (idx) => {
        const el = slots[idx] ? catalog.get(slots[idx]) : null;
        return `
          <div class="alchemy-slot" data-slot="${idx}" style="width:120px;height:110px;border:2px dashed #475569;border-radius:12px;background:#111827;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;">
            ${el ? `<span style="font-size:32px;">${el.icon}</span><span style="font-size:12px;font-weight:700;">${el.name}</span>` : `<span style="font-size:12px;color:#64748b;">Slot ${idx === 0 ? 'A' : 'B'}</span>`}
          </div>
        `;
      };

      overlay.innerHTML = overlayShell(
        `🧪 ${name}`,
        `Discovered: ${discovered.size} / ${catalog.size} · DOCCEE Pattern = +50 🪙 · PS5 unlocks Controller ASMR`,
        `
          <div style="width:100%;max-width:920px;display:flex;flex-direction:column;gap:14px;">
            <div style="display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:wrap;">
              ${slotHtml(0)}
              <span style="font-size:24px;color:#93c5fd;">+</span>
              ${slotHtml(1)}
              <button type="button" id="alchemyFuseBtn" style="background:#16a34a;color:#fff;padding:12px 18px;border-radius:10px;font-weight:700;cursor:pointer;">Fuse</button>
              <button type="button" id="alchemyClearBtn" style="background:#334155;color:#fff;padding:12px 14px;border-radius:10px;cursor:pointer;">Clear</button>
            </div>
            <div style="text-align:center;color:#fde047;font-size:14px;min-height:20px;">${statusMsg}</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:8px;max-height:360px;overflow:auto;padding:8px;background:#111827;border:1px solid #1e293b;border-radius:12px;">
              ${items.map(it => `
                <div draggable="true" data-el-id="${it.id}" style="background:#1e293b;border:1px solid #334155;border-radius:10px;padding:10px;text-align:center;cursor:grab;user-select:none;">
                  <div style="font-size:24px;">${it.icon}</div>
                  <div style="font-size:11px;font-weight:600;margin-top:4px;">${it.name}</div>
                </div>
              `).join('')}
            </div>
          </div>
        `
      );
      bindOverlayClose();

      overlay.querySelectorAll('[data-el-id]').forEach(card => {
        card.addEventListener('dragstart', () => { draggedId = card.dataset.elId; });
        card.addEventListener('click', () => {
          const id = card.dataset.elId;
          if (!slots[0]) slots[0] = id;
          else if (!slots[1]) slots[1] = id;
          else slots[0] = id;
          render();
        });
      });

      overlay.querySelectorAll('.alchemy-slot').forEach(slot => {
        slot.addEventListener('dragover', e => e.preventDefault());
        slot.addEventListener('drop', e => {
          e.preventDefault();
          if (!draggedId) return;
          slots[Number(slot.dataset.slot)] = draggedId;
          draggedId = null;
          render();
        });
        slot.addEventListener('click', () => {
          slots[Number(slot.dataset.slot)] = null;
          render();
        });
      });

      document.getElementById('alchemyClearBtn')?.addEventListener('click', () => {
        slots = [null, null];
        render();
      });

      document.getElementById('alchemyFuseBtn')?.addEventListener('click', () => {
        if (!slots[0] || !slots[1]) {
          statusMsg = 'Put 2 ingredients in Slot A and Slot B first.';
          return render();
        }
        const key = [slots[0], slots[1]].sort().join('+');
        const outId = recipeMap.get(key);
        slots = [null, null];

        if (!outId) {
          statusMsg = 'No logical reaction for that pair.';
          return render();
        }

        const isNew = !discovered.has(outId);
        discovered.add(outId);
        saveJson(getUserKey('alchemy_discovered'), Array.from(discovered));

        const outItem = catalog.get(outId);
        statusMsg = `${isNew ? 'Discovered' : 'Fused'}: ${outItem.icon} ${outItem.name}!`;
        playClickSound(isNew ? 740 : 520, 0.08);

        if ((outId === 'doccee_pattern' || outId === 'vault') && !patternPaid.has(outId)) {
          patternPaid.add(outId);
          saveJson(getUserKey('alchemy_patterns'), Array.from(patternPaid));
          grantBonus(50, 'DOCCEE Pattern');
        }

        if (outId === 'ps5') {
          saveJson(getUserKey('asmr_unlocked'), true);
          render();
          setTimeout(() => {
            if (confirm('🎮 PS5 Discovered! Controller ASMR is now unlocked. Open Controller ASMR?')) {
              closeGameOverlay();
              const idx = DOCSX_GAMES.findIndex(g => g.id === 'asmr');
              launchDocsXGame(idx);
            }
          }, 120);
          return;
        }

        if (discovered.size >= 14 && isNew) {
          awardDoccees(reward, name);
          return;
        }
        render();
      });
    };

    render();
  }

  // 2. Controller ASMR (Silhouette + pointerdown click audio)
  function startControllerASMR(overlay, reward, name) {
    const seq = ['L1', 'CROSS', 'R1', 'TRIANGLE', 'SQUARE', 'CIRCLE'];
    let step = 0;
    let clicks = 0;

    const render = () => {
      const target = seq[step];
      overlay.innerHTML = overlayShell(
        `🎛️ ${name}`,
        `Pointerdown click audio · Sequence: ${step}/${seq.length} · Clicks: ${clicks}`,
        `
          <div style="width:min(540px,95vw);background:#111827;border:2px solid #334155;border-radius:42px;padding:28px;position:relative;box-shadow:0 20px 50px rgba(0,0,0,0.45);">
            <div style="display:flex;justify-content:space-between;margin-bottom:18px;">
              ${['L1', 'R1'].map(trig => `
                <button type="button" data-pad="${trig}" style="width:110px;height:40px;border-radius:12px;background:${target === trig ? '#22c55e' : '#1e293b'};color:#fff;border:1px solid #475569;font-weight:800;cursor:pointer;">${trig}</button>
              `).join('')}
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 18px;">
              <div style="display:grid;grid-template-columns:repeat(2,56px);gap:8px;">
                ${['TRIANGLE', 'SQUARE', 'CIRCLE', 'CROSS'].map(b => `
                  <button type="button" data-pad="${b}" style="height:56px;border-radius:999px;background:${target === b ? '#38bdf8' : '#1e293b'};color:#0f172a;color:#fff;border:1px solid #475569;font-weight:800;font-size:11px;cursor:pointer;">${b.slice(0, 3)}</button>
                `).join('')}
              </div>
              <div style="text-align:center;">
                <div style="font-size:12px;color:#94a3b8;">Next Trigger</div>
                <div style="font-size:22px;font-weight:800;color:#fde047;">${target}</div>
              </div>
            </div>
          </div>
        `
      );
      bindOverlayClose();

      overlay.querySelectorAll('[data-pad]').forEach(btn => {
        btn.addEventListener('pointerdown', () => {
          const pad = btn.dataset.pad;
          clicks++;
          playClickSound(pad === target ? 660 : 280, 0.05);
          if (pad === target) {
            step++;
            if (step >= seq.length) return awardDoccees(reward, name);
          } else {
            step = 0;
          }
          render();
        });
      });
    };

    render();
  }

  // 3. Block Blast (2-6 random rows, 1/3/5 toughness, cursor/touch paddle, resets on Play)
  function startBlockBlast(overlay, reward, name) {
    overlay.innerHTML = overlayShell(
      `🟦 ${name}`,
      '2–6 random rows · 1/3/5 HP bricks · Move paddle with cursor or finger',
      `
        <div style="display:flex;gap:10px;align-items:center;">
          <button type="button" id="bbResetBtn" style="background:#2563eb;color:#fff;padding:8px 14px;border-radius:8px;font-weight:700;cursor:pointer;">Play / Reset Grid</button>
          <span id="bbStatus" style="font-size:13px;color:#fde047;"></span>
        </div>
        <canvas id="bbCanvas" width="520" height="440" style="max-width:95vw;background:#020617;border:1px solid #334155;border-radius:12px;touch-action:none;"></canvas>
      `
    );
    bindOverlayClose();

    const canvas = document.getElementById('bbCanvas');
    const ctx = canvas.getContext('2d');
    const statusEl = document.getElementById('bbStatus');
    let rafId = null;
    let bricks = [];
    let paddle = { x: 210, y: 405, w: 100, h: 14 };
    let ball = { x: 260, y: 340, vx: 3.3, vy: -3.6, r: 8 };

    function buildGrid() {
      const rows = 2 + Math.floor(Math.random() * 5); // 2..6
      const cols = 8;
      const pad = 6;
      const bw = (canvas.width - pad * (cols + 1)) / cols;
      const bh = 24;
      const tiers = [1, 3, 5];
      bricks = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hp = tiers[Math.floor(Math.random() * tiers.length)];
          bricks.push({
            x: pad + c * (bw + pad),
            y: 24 + r * (bh + pad),
            w: bw,
            h: bh,
            hp
          });
        }
      }
      paddle.x = (canvas.width - paddle.w) / 2;
      ball = { x: canvas.width / 2, y: 350, vx: (Math.random() < 0.5 ? -1 : 1) * 3.4, vy: -3.8, r: 8 };
      statusEl.textContent = `Rows: ${rows} · Bricks left: ${bricks.length}`;
    }

    function movePaddle(clientX) {
      const rect = canvas.getBoundingClientRect();
      const rel = ((clientX - rect.left) / Math.max(1, rect.width)) * canvas.width;
      paddle.x = Math.max(0, Math.min(canvas.width - paddle.w, rel - paddle.w / 2));
    }

    canvas.addEventListener('pointermove', e => movePaddle(e.clientX));
    canvas.addEventListener('pointerdown', e => movePaddle(e.clientX));
    document.getElementById('bbResetBtn')?.addEventListener('click', buildGrid);

    buildGrid();

    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ball.x += ball.vx;
      ball.y += ball.vy;

      if (ball.x - ball.r < 0 || ball.x + ball.r > canvas.width) ball.vx *= -1;
      if (ball.y - ball.r < 0) ball.vy *= -1;
      if (ball.y + ball.r > canvas.height) {
        buildGrid();
      }

      if (
        ball.y + ball.r >= paddle.y &&
        ball.y - ball.r <= paddle.y + paddle.h &&
        ball.x >= paddle.x &&
        ball.x <= paddle.x + paddle.w &&
        ball.vy > 0
      ) {
        ball.vy *= -1;
        const offset = (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
        ball.vx = offset * 4.5;
      }

      for (let i = bricks.length - 1; i >= 0; i--) {
        const b = bricks[i];
        if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w && ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
          b.hp -= 1;
          ball.vy *= -1;
          playClickSound(400 + b.hp * 90, 0.03);
          if (b.hp <= 0) bricks.splice(i, 1);
          statusEl.textContent = `Bricks left: ${bricks.length}`;
        }
      }

      if (bricks.length === 0) {
        cancelAnimationFrame(rafId);
        return awardDoccees(reward, name);
      }

      bricks.forEach(b => {
        ctx.fillStyle = b.hp >= 5 ? '#f97316' : b.hp >= 3 ? '#38bdf8' : '#a78bfa';
        ctx.fillRect(b.x, b.y, b.w, b.h);
        if (b.hp > 1) {
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 13px system-ui';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(b.hp), b.x + b.w / 2, b.y + b.h / 2);
        }
      });

      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);

      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();

      rafId = requestAnimationFrame(step);
    }

    rafId = requestAnimationFrame(step);
    activeGameCleanup = () => cancelAnimationFrame(rafId);
  }

  // 4. Lane Rush (3 lanes, traffic, A/S/D/W + swipe, live level)
  function startLaneRush(overlay, reward, name) {
    let lane = 1, jumpTimer = 0, level = 1, score = 0, scroll = 0;
    let obstacles = [];
    let touchStartX = 0, touchStartY = 0;

    overlay.innerHTML = overlayShell(
      `🏎️ ${name}`,
      'PC: A/S/D lanes, W jump · Mobile: Swipe left/right/up · Live Level',
      `
        <div style="display:flex;gap:14px;font-size:14px;color:#fde047;">
          <span id="lrLevel">Level: 1</span>
          <span id="lrScore">Dodged: 0 / 15</span>
        </div>
        <canvas id="lrCanvas" width="360" height="420" style="background:#111827;border:2px solid #334155;border-radius:12px;touch-action:none;"></canvas>
        <div style="display:flex;gap:8px;">
          <button type="button" id="lrA">A (Left)</button>
          <button type="button" id="lrS">S (Mid)</button>
          <button type="button" id="lrD">D (Right)</button>
          <button type="button" id="lrW">W (Jump)</button>
        </div>
      `
    );
    bindOverlayClose();

    const canvas = document.getElementById('lrCanvas');
    const ctx = canvas.getContext('2d');
    const laneW = canvas.width / 3;

    function shiftLane(dir) {
      lane = Math.max(0, Math.min(2, lane + dir));
    }
    function doJump() {
      if (jumpTimer <= 0) jumpTimer = 28;
    }

    document.getElementById('lrA')?.addEventListener('click', () => { lane = 0; });
    document.getElementById('lrS')?.addEventListener('click', () => { lane = 1; });
    document.getElementById('lrD')?.addEventListener('click', () => { lane = 2; });
    document.getElementById('lrW')?.addEventListener('click', doJump);

    activeKeyHandler = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'a') shiftLane(-1);
      else if (k === 'd') shiftLane(1);
      else if (k === 's') lane = 1;
      else if (k === 'w') doJump();
    };
    window.addEventListener('keydown', activeKeyHandler);

    canvas.addEventListener('touchstart', e => {
      const t = e.touches[0];
      touchStartX = t.clientX;
      touchStartY = t.clientY;
    }, { passive: true });
    canvas.addEventListener('touchend', e => {
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;
      if (Math.abs(dy) > Math.abs(dx) && dy < -30) doJump();
      else if (dx < -25) shiftLane(-1);
      else if (dx > 25) shiftLane(1);
    }, { passive: true });

    let frame = 0;
    const loop = setInterval(() => {
      frame++;
      scroll = (scroll + 6 + level) % 40;
      if (jumpTimer > 0) jumpTimer--;

      if (frame % Math.max(12, 26 - level * 2) === 0) {
        obstacles.push({ lane: Math.floor(Math.random() * 3), y: -40 });
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 1; i < 3; i++) {
        ctx.strokeStyle = '#334155';
        ctx.setLineDash([14, 14]);
        ctx.lineDashOffset = -scroll;
        ctx.beginPath();
        ctx.moveTo(i * laneW, 0);
        ctx.lineTo(i * laneW, canvas.height);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      for (let i = obstacles.length - 1; i >= 0; i--) {
        const ob = obstacles[i];
        ob.y += 6 + level * 0.7;
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(ob.lane * laneW + 18, ob.y, laneW - 36, 42);

        const hitY = ob.y + 42 > 340 && ob.y < 395;
        if (ob.lane === lane && hitY && jumpTimer <= 0) {
          score = 0;
          level = 1;
          obstacles = [];
          playClickSound(180, 0.14);
        } else if (ob.y > canvas.height) {
          obstacles.splice(i, 1);
          score++;
          level = 1 + Math.floor(score / 4);
          if (score >= 15) {
            clearInterval(loop);
            return awardDoccees(reward, name);
          }
        }
      }

      const jumpScale = jumpTimer > 0 ? 1.25 : 1;
      const pw = (laneW - 36) * jumpScale;
      const px = lane * laneW + (laneW - pw) / 2;
      ctx.fillStyle = jumpTimer > 0 ? '#4ade80' : '#38bdf8';
      ctx.fillRect(px, 345 - (jumpTimer > 0 ? 12 : 0), pw, 46);

      const lvlEl = document.getElementById('lrLevel');
      const scEl = document.getElementById('lrScore');
      if (lvlEl) lvlEl.textContent = `Level: ${level}`;
      if (scEl) scEl.textContent = `Dodged: ${score} / 15`;
    }, 35);

    activeGameCleanup = () => clearInterval(loop);
  }

  // 5. Tetris (Real tetrominoes, soft/hard drop separation, live level)
  function startTetris(overlay, reward, name) {
    const cols = 10, rows = 18;
    const shapes = [
      [[1, 1, 1, 1]],
      [[1, 1], [1, 1]],
      [[0, 1, 0], [1, 1, 1]],
      [[1, 0, 0], [1, 1, 1]],
      [[0, 0, 1], [1, 1, 1]]
    ];
    let board = Array.from({ length: rows }, () => Array(cols).fill(0));
    let piece = null, lines = 0, level = 1;

    function spawn() {
      const m = shapes[Math.floor(Math.random() * shapes.length)];
      piece = { m, x: 3, y: 0 };
      if (collides(piece.x, piece.y, piece.m)) {
        board = Array.from({ length: rows }, () => Array(cols).fill(0));
        lines = 0;
        level = 1;
      }
    }

    function collides(nx, ny, m) {
      for (let r = 0; r < m.length; r++) {
        for (let c = 0; c < m[r].length; c++) {
          if (!m[r][c]) continue;
          const x = nx + c, y = ny + r;
          if (x < 0 || x >= cols || y >= rows) return true;
          if (y >= 0 && board[y][x]) return true;
        }
      }
      return false;
    }

    function lock() {
      piece.m.forEach((row, r) => row.forEach((v, c) => {
        if (v && piece.y + r >= 0) board[piece.y + r][piece.x + c] = 1;
      }));
      for (let r = rows - 1; r >= 0; r--) {
        if (board[r].every(Boolean)) {
          board.splice(r, 1);
          board.unshift(Array(cols).fill(0));
          lines++;
          level = 1 + Math.floor(lines / 2);
          r++;
        }
      }
      if (lines >= 6) {
        clearInterval(timer);
        return awardDoccees(reward, name);
      }
      spawn();
    }

    function softDrop() {
      if (!collides(piece.x, piece.y + 1, piece.m)) piece.y++;
      else lock();
    }

    function hardDrop() {
      while (!collides(piece.x, piece.y + 1, piece.m)) piece.y++;
      lock();
    }

    overlay.innerHTML = overlayShell(
      `🧱 ${name}`,
      'Live Level · Soft drop (↓/S) vs Hard drop (Space)',
      `
        <div style="display:flex;gap:14px;color:#fde047;font-size:14px;">
          <span id="tetLevel">Level: 1</span>
          <span id="tetLines">Lines: 0 / 6</span>
        </div>
        <canvas id="tetCanvas" width="240" height="432" style="background:#020617;border:1px solid #334155;border-radius:10px;"></canvas>
        <div style="display:flex;gap:8px;">
          <button type="button" id="tetLeft">◀</button>
          <button type="button" id="tetSoft">Soft Drop</button>
          <button type="button" id="tetHard">Hard Drop</button>
          <button type="button" id="tetRight">▶</button>
        </div>
      `
    );
    bindOverlayClose();

    const canvas = document.getElementById('tetCanvas');
    const ctx = canvas.getContext('2d');
    const cell = 24;

    document.getElementById('tetLeft')?.addEventListener('click', () => { if (!collides(piece.x - 1, piece.y, piece.m)) piece.x--; draw(); });
    document.getElementById('tetRight')?.addEventListener('click', () => { if (!collides(piece.x + 1, piece.y, piece.m)) piece.x++; draw(); });
    document.getElementById('tetSoft')?.addEventListener('click', () => { softDrop(); draw(); });
    document.getElementById('tetHard')?.addEventListener('click', () => { hardDrop(); draw(); });

    activeKeyHandler = (e) => {
      if (e.key === 'ArrowLeft') { if (!collides(piece.x - 1, piece.y, piece.m)) piece.x--; }
      else if (e.key === 'ArrowRight') { if (!collides(piece.x + 1, piece.y, piece.m)) piece.x++; }
      else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') softDrop();
      else if (e.code === 'Space') { e.preventDefault(); hardDrop(); }
      draw();
    };
    window.addEventListener('keydown', activeKeyHandler);

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (board[r][c]) {
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(c * cell + 1, r * cell + 1, cell - 2, cell - 2);
          }
        }
      }
      if (piece) {
        piece.m.forEach((row, r) => row.forEach((v, c) => {
          if (v) {
            ctx.fillStyle = '#fde047';
            ctx.fillRect((piece.x + c) * cell + 1, (piece.y + r) * cell + 1, cell - 2, cell - 2);
          }
        }));
      }
      const lEl = document.getElementById('tetLevel');
      const lnEl = document.getElementById('tetLines');
      if (lEl) lEl.textContent = `Level: ${level}`;
      if (lnEl) lnEl.textContent = `Lines: ${lines} / 6`;
    }

    spawn();
    draw();
    const timer = setInterval(() => { softDrop(); draw(); }, 550);
    activeGameCleanup = () => clearInterval(timer);
  }

  // 6. Riddle World (100 DOCCEE entry, hint, 4 options, mobile tap + PC 1-4 / left-click)
  function startRiddleWorld(overlay, reward, name) {
    let idx = 0, solved = 0, showHint = false, feedback = '';

    const render = () => {
      const r = RIDDLE_BANK[idx % RIDDLE_BANK.length];
      overlay.innerHTML = overlayShell(
        `🔐 ${name}`,
        `Solved: ${solved} / 3 · Tap, left-click, or press 1–4`,
        `
          <div style="width:min(560px,95vw);background:#111827;border:1px solid #334155;border-radius:14px;padding:22px;display:flex;flex-direction:column;gap:14px;">
            <div style="font-size:18px;color:#fde047;line-height:1.5;">${r.q}</div>
            <div style="display:flex;gap:10px;align-items:center;">
              <button type="button" id="riddleHintBtn" style="background:#334155;color:#fff;padding:7px 12px;border-radius:8px;">💡 Hint</button>
              <span style="font-size:13px;color:#93c5fd;">${showHint ? r.hint : 'Hint hidden'}</span>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              ${r.options.map((opt, i) => `
                <button type="button" data-opt="${i}" style="background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:10px;padding:14px;text-align:left;font-weight:700;cursor:pointer;">
                  ${i + 1}. ${opt}
                </button>
              `).join('')}
            </div>
            <div style="min-height:20px;color:#f87171;font-size:13px;">${feedback}</div>
          </div>
        `
      );
      bindOverlayClose();

      const choose = (optIdx) => {
        if (optIdx === r.answer) {
          solved++;
          idx++;
          showHint = false;
          feedback = '';
          if (solved >= 3) return awardDoccees(reward, name);
          render();
        } else {
          feedback = 'Not quite—try another option.';
          render();
        }
      };

      document.getElementById('riddleHintBtn')?.addEventListener('click', () => {
        showHint = true;
        render();
      });

      overlay.querySelectorAll('[data-opt]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          choose(Number(btn.dataset.opt));
        });
      });

      activeKeyHandler = (e) => {
        if (['1', '2', '3', '4'].includes(e.key)) choose(Number(e.key) - 1);
      };
      window.addEventListener('keydown', activeKeyHandler);
    };

    render();
  }

  // 7. Shadow Blade (Boundary line, upward angled fruits, hold-left-click/swipe, 10+ targets)
  function startShadowBlade(overlay, reward, name) {
    overlay.innerHTML = overlayShell(
      `⚔️ ${name}`,
      'Hold left-click or swipe across fruits launched upward from the boundary line · Target: 10',
      `
        <div style="font-size:14px;color:#fde047;" id="sbScore">Sliced: 0 / 10</div>
        <canvas id="sbCanvas" width="600" height="420" style="max-width:95vw;background:#020617;border:1px solid #334155;border-radius:12px;touch-action:none;"></canvas>
      `
    );
    bindOverlayClose();

    const canvas = document.getElementById('sbCanvas');
    const ctx = canvas.getContext('2d');
    const fruits = ['🍉', '🍊', '🍎', '🍍', '🥭'];
    let targets = [];
    let sliced = 0;
    let slicing = false;
    let trail = [];

    const spawn = () => {
      const x = 60 + Math.random() * (canvas.width - 120);
      const vx = (Math.random() - 0.5) * 4.5;
      const vy = -(8.5 + Math.random() * 3.5);
      targets.push({ x, y: canvas.height - 46, vx, vy, icon: fruits[Math.floor(Math.random() * fruits.length)], hit: false });
    };

    const spawner = setInterval(() => {
      spawn();
      if (Math.random() < 0.45) spawn();
    }, 900);

    const onDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      slicing = true;
      trail = [];
    };
    const onMove = (e) => {
      if (!slicing) return;
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width;
      const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height;
      trail.push({ x, y });
      if (trail.length > 10) trail.shift();

      targets.forEach(t => {
        if (!t.hit && Math.hypot(t.x - x, t.y - y) < 34) {
          t.hit = true;
          sliced++;
          playClickSound(820, 0.04);
          document.getElementById('sbScore').textContent = `Sliced: ${sliced} / 10`;
        }
      });
    };
    const onUp = () => { slicing = false; trail = []; };

    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let rafId = null;
    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Boundary line
      const lineY = canvas.height - 54;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, lineY);
      ctx.lineTo(canvas.width, lineY);
      ctx.stroke();

      for (let i = targets.length - 1; i >= 0; i--) {
        const t = targets[i];
        t.x += t.vx;
        t.y += t.vy;
        t.vy += 0.24;
        if (t.y > canvas.height + 50) {
          targets.splice(i, 1);
          continue;
        }
        ctx.font = '32px system-ui';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.globalAlpha = t.hit ? 0.25 : 1;
        ctx.fillText(t.hit ? '💥' : t.icon, t.x, t.y);
        ctx.globalAlpha = 1;
      }

      if (trail.length > 1) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 4;
        ctx.beginPath();
        trail.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.stroke();
      }

      if (sliced >= 10) {
        clearInterval(spawner);
        cancelAnimationFrame(rafId);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        return awardDoccees(reward, name);
      }

      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);

    activeGameCleanup = () => {
      clearInterval(spawner);
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }

  // 8. Tile Match (50 shuffled levels; 9x9 finale = 300 DOCCEE)
  function startTileMatch(overlay, reward, name) {
    let level = loadJson(getUserKey('tile_max_level'), 1);
    const icons = ['🐉', '⚡', '🔥', '🌊', '🛡️', '💎', '🌙', '☀️', '🍀', '🎯', '🚀', '🧩'];

    function buildLevel(lvl) {
      const size = lvl === 50 ? 9 : Math.min(6, 3 + Math.floor((lvl - 1) / 12));
      const total = size * size;
      const pairs = Math.floor(total / 2);
      const pool = [];
      for (let i = 0; i < pairs; i++) {
        const ic = icons[i % icons.length];
        pool.push(ic, ic);
      }
      if (total % 2 === 1) pool.push('👑');
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      return { size, grid: pool, cleared: new Set(), picked: null };
    }

    let state = buildLevel(level);

    const render = () => {
      const cellPx = state.size >= 9 ? 40 : 58;
      overlay.innerHTML = overlayShell(
        `🀄 ${name}`,
        `Level ${level} / 50 · ${state.size}×${state.size} shuffled grid · Level 50 = 300 DOCCEE`,
        `
          <div style="display:grid;grid-template-columns:repeat(${state.size},${cellPx}px);gap:5px;">
            ${state.grid.map((ic, i) => {
              const done = state.cleared.has(i);
              const sel = state.picked === i;
              return `<button type="button" data-idx="${i}" style="width:${cellPx}px;height:${cellPx}px;font-size:${state.size >= 9 ? 18 : 24}px;background:${done ? '#0f172a' : sel ? '#2563eb' : '#1e293b'};opacity:${done ? 0.2 : 1};border:1px solid #475569;border-radius:8px;cursor:pointer;">${ic}</button>`;
            }).join('')}
          </div>
        `
      );
      bindOverlayClose();

      overlay.querySelectorAll('[data-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.idx);
          if (state.cleared.has(i)) return;
          if (state.picked === null) {
            state.picked = i;
            return render();
          }
          if (state.picked !== i && state.grid[state.picked] === state.grid[i]) {
            state.cleared.add(state.picked);
            state.cleared.add(i);
            const needed = state.grid.length % 2 === 1 ? state.grid.length - 1 : state.grid.length;
            if (state.cleared.size >= needed) {
              if (level >= 50) {
                saveJson(getUserKey('tile_max_level'), 50);
                return awardDoccees(300, `${name} Level 50 Finale`);
              }
              level++;
              saveJson(getUserKey('tile_max_level'), Math.max(level, loadJson(getUserKey('tile_max_level'), 1)));
              state = buildLevel(level);
              return render();
            }
          }
          state.picked = null;
          render();
        });
      });
    };

    render();
  }

  // 9. Stack Jump (Space / tap, left/right blocks, accurate landing hitbox)
  function startStackJump(overlay, reward, name) {
    overlay.innerHTML = overlayShell(
      `🪜 ${name}`,
      'Press Space or tap Jump · Blocks enter from left or right · Stack 7',
      `
        <div id="sjCount" style="font-size:15px;color:#fde047;">Stacked: 0 / 7</div>
        <canvas id="sjCanvas" width="380" height="360" style="background:#020617;border:1px solid #334155;border-radius:12px;"></canvas>
        <button type="button" id="sjJumpBtn" style="background:#2563eb;color:#fff;padding:12px 24px;border-radius:10px;font-weight:700;cursor:pointer;">Jump (Space)</button>
      `
    );
    bindOverlayClose();

    const canvas = document.getElementById('sjCanvas');
    const ctx = canvas.getContext('2d');
    let stacked = 0;
    let fromLeft = Math.random() < 0.5;
    let block = { x: fromLeft ? -90 : canvas.width, y: 270, w: 96, h: 20, vx: fromLeft ? 4.2 : -4.2 };
    let player = { x: 165, y: 234, vy: 0, jumping: false };

    // Keep only the last 3 landed blocks visible beneath the player
    const MAX_STACKS = 3;
    const STACK_GAP = 24;
    const BASE_STACK_Y = 274;
    let landedStacks = [];

    function triggerJump() {
      if (!player.jumping) {
        player.jumping = true;
        player.vy = -12.5; // faster takeoff
        playClickSound(600, 0.04);
      }
    }

    document.getElementById('sjJumpBtn')?.addEventListener('click', triggerJump);
    activeKeyHandler = (e) => {
      if (e.code === 'Space') { e.preventDefault(); triggerJump(); }
    };
    window.addEventListener('keydown', activeKeyHandler);

    const loop = setInterval(() => {
      block.x += block.vx;
      if (block.x > canvas.width + 40 || block.x + block.w < -40) {
        fromLeft = !fromLeft;
        block.x = fromLeft ? -block.w : canvas.width;
        block.vx = fromLeft ? 4.2 : -4.2;
      }

      if (player.jumping) {
        player.y += player.vy;
        player.vy += 1.25; // snappy gravity (~0.45s total air time)
        const feet = player.y + 36;
        if (feet >= block.y && feet <= block.y + block.h + 12 && player.x + 34 >= block.x - 10 && player.x <= block.x + block.w + 10) {
          stacked++;
          document.getElementById('sjCount').textContent = `Stacked: ${stacked} / 7`;

          // Save where the player landed, shift older stacks down, and drop past 3
          landedStacks.unshift({ x: block.x, y: BASE_STACK_Y, w: block.w, h: block.h, alpha: 1 });
          landedStacks = landedStacks.slice(0, MAX_STACKS);

          player.jumping = false;
          player.vy = 0;
          player.y = 234;
          if (stacked >= 7) {
            clearInterval(loop);
            return awardDoccees(reward, name);
          }
          fromLeft = Math.random() < 0.5;
          block.x = fromLeft ? -block.w : canvas.width;
          block.vx = fromLeft ? 4.4 : -4.4;
        } else if (player.y > canvas.height) {
          stacked = 0;
          landedStacks = [];
          document.getElementById('sjCount').textContent = 'Stacked: 0 / 7 (Fell)';
          player.jumping = false;
          player.vy = 0;
          player.y = 234;
        }
      }

      // Smoothly drop older landed stacks down below the player
      for (let i = 0; i < landedStacks.length; i++) {
        const targetY = BASE_STACK_Y + i * STACK_GAP;
        landedStacks[i].y += (targetY - landedStacks[i].y) * 0.35;
        if (i === MAX_STACKS - 1 && landedStacks[i].y > BASE_STACK_Y + STACK_GAP * 1.6) {
          landedStacks[i].alpha = Math.max(0, landedStacks[i].alpha - 0.12);
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw up to 3 landed blocks below the player
      landedStacks.forEach((s, idx) => {
        ctx.save();
        ctx.globalAlpha = s.alpha * (1 - idx * 0.18);
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(s.x, s.y, s.w, s.h);
        ctx.restore();
      });

      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(block.x, block.y, block.w, block.h);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(player.x, player.y, 36, 36);
    }, 22);

    activeGameCleanup = () => clearInterval(loop);
  }
  // 10. Pulse Tiles (Expanded 3x3 or 4x4 grid)
  function startPulseTiles(overlay, reward, name) {
    let size = 3, hits = 0, lit = 0;
    const beat = setInterval(() => {
      lit = Math.floor(Math.random() * size * size);
      render();
    }, 780);
    activeGameCleanup = () => clearInterval(beat);

    const render = () => {
      const total = size * size;
      overlay.innerHTML = overlayShell(
        `🎹 ${name}`,
        `Hits: ${hits} / 10 · Grid: ${size}×${size}`,
        `
          <div style="display:flex;gap:8px;">
            <button type="button" id="pt3">3×3 Grid</button>
            <button type="button" id="pt4">4×4 Grid</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(${size},74px);gap:8px;">
            ${Array.from({ length: total }, (_, i) => `
              <button type="button" data-pt="${i}" style="height:74px;background:${i === lit ? '#c084fc' : '#1e293b'};border:1px solid #475569;border-radius:10px;cursor:pointer;"></button>
            `).join('')}
          </div>
        `
      );
      bindOverlayClose();

      document.getElementById('pt3')?.addEventListener('click', () => { size = 3; lit = 0; render(); });
      document.getElementById('pt4')?.addEventListener('click', () => { size = 4; lit = 0; render(); });

      overlay.querySelectorAll('[data-pt]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (Number(btn.dataset.pt) === lit) {
            hits++;
            playClickSound(700, 0.04);
            if (hits >= 10) {
              clearInterval(beat);
              return awardDoccees(reward, name);
            }
            lit = (lit + 1) % (size * size);
            render();
          }
        });
      });
    };

    render();
  }

  window.initGamingHubUI = initGamingHubUI;
  window.launchDocsXGame = launchDocsXGame;
})();
